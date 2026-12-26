"use strict";

/* Testes da lógica principal — Node puro, sem dependências.
 * Rodar: npm test   (ou: node --test "tests/*.test.js") */

const test = require("node:test");
const assert = require("node:assert/strict");
const Logic = require("../logic.js");

function freshState() {
  return Logic.seedState();
}

function taskInReview(state, agentId = "mr7") {
  const created = Logic.createTask(state, { title: "Entrega de teste", agentId, column: "doing" });
  assert.equal(created.ok, true);
  const moved = Logic.moveTask(state, created.task.id, 1);
  assert.equal(moved.ok, true);
  assert.equal(created.task.column, "review");
  const approval = state.approvals.find((item) => item.taskId === created.task.id);
  assert.ok(approval, "mover para Revisão gera item na fila");
  return { task: created.task, approval };
}

test("seed tem 8 agentes, fila inicial e registro de revisões vazio", () => {
  const state = freshState();
  assert.equal(state.agents.length, 8);
  assert.equal(state.approvals.length, 1);
  assert.deepEqual(state.reviews, []);
});

test("não permite criar tarefa direto em Feito", () => {
  const state = freshState();
  const result = Logic.createTask(state, { title: "Atalho", agentId: "mr7", column: "done" });
  assert.equal(result.ok, false);
  assert.equal(state.tasks.some((task) => task.title === "Atalho"), false);
});

test("não permite atribuir tarefa direto em Feito", () => {
  const state = freshState();
  const agent = Logic.agentById(state, "mr7");
  const result = Logic.assignTaskToAgent(state, agent, "Atalho", "done");
  assert.equal(result.ok, false);
});

test("quadro não move de Revisão para Feito sem aprovação", () => {
  const state = freshState();
  const { task } = taskInReview(state);
  const result = Logic.moveTask(state, task.id, 1);
  assert.equal(result.ok, false);
  assert.equal(task.column, "review");
});

test("aprovar registra PASS com executor, revisor, data e observações, e move para Feito", () => {
  const state = freshState();
  const { task, approval } = taskInReview(state, "mr7");
  const result = Logic.decideApproval(state, approval.id, true, {
    reviewer: "Luna",
    notes: "Rodou e foi testado.",
    now: "2026-12-26T03:00:00.000Z"
  });
  assert.equal(result.ok, true);
  assert.equal(task.column, "done");
  assert.equal(state.approvals.some((item) => item.id === approval.id), false);
  assert.equal(state.reviews.length, 1);
  const review = state.reviews[0];
  assert.equal(review.verdict, "PASS");
  assert.equal(review.executorName, "Mr.7");
  assert.equal(review.reviewer, "Luna");
  assert.equal(review.decidedAt, "2026-12-26T03:00:00.000Z");
  assert.equal(review.notes, "Rodou e foi testado.");
  assert.equal(review.taskId, task.id);
});

test("rejeitar registra NEEDS_WORK e devolve a tarefa para Fazendo", () => {
  const state = freshState();
  const { task, approval } = taskInReview(state, "luna");
  const result = Logic.decideApproval(state, approval.id, false, {
    reviewer: "Willamy",
    notes: "Falta o registro de revisão."
  });
  assert.equal(result.ok, true);
  assert.equal(task.column, "doing");
  assert.equal(state.reviews[0].verdict, "NEEDS_WORK");
  assert.equal(state.reviews[0].executorName, "Luna");
  assert.equal(state.reviews[0].reviewer, "Willamy");
});

test("quem executa não aprova a própria entrega", () => {
  const state = freshState();
  const { task, approval } = taskInReview(state, "luna");
  const result = Logic.decideApproval(state, approval.id, true, { reviewer: "Luna" });
  assert.equal(result.ok, false);
  assert.equal(task.column, "review");
  assert.equal(state.reviews.length, 0);
  assert.equal(state.approvals.some((item) => item.id === approval.id), true);
});

test("aprovação sem tarefa vinculada também gera registro", () => {
  const state = freshState();
  const approval = state.approvals[0];
  const result = Logic.decideApproval(state, approval.id, true, { reviewer: "Willamy" });
  assert.equal(result.ok, true);
  assert.equal(state.reviews.length, 1);
  assert.equal(state.reviews[0].taskId, null);
  assert.equal(state.reviews[0].verdict, "PASS");
});

test("sanitizeState devolve para Revisão tarefa em Feito sem PASS registrado", () => {
  const state = freshState();
  state.tasks.push({ id: "task-atalho", title: "Feita sem revisão", agentId: "mr7", column: "done" });
  Logic.sanitizeState(state);
  const task = state.tasks.find((item) => item.id === "task-atalho");
  assert.equal(task.column, "review");
  assert.ok(state.approvals.some((item) => item.taskId === "task-atalho"));
});

test("sanitizeState mantém em Feito tarefa com PASS registrado", () => {
  const state = freshState();
  const { task, approval } = taskInReview(state);
  Logic.decideApproval(state, approval.id, true, { reviewer: "Luna" });
  Logic.sanitizeState(state);
  assert.equal(task.column, "done");
});

test("enviar para revisão via atribuição gera item na fila", () => {
  const state = freshState();
  const agent = Logic.agentById(state, "roteirista");
  const result = Logic.assignTaskToAgent(state, agent, "Roteiro do primeiro vídeo", "review");
  assert.equal(result.ok, true);
  assert.equal(agent.status, "aguardando");
  assert.ok(state.approvals.some((item) => item.taskId === result.task.id));
});

test("voltar de Revisão remove o item da fila", () => {
  const state = freshState();
  const { task } = taskInReview(state);
  const result = Logic.moveTask(state, task.id, -1);
  assert.equal(result.ok, true);
  assert.equal(task.column, "doing");
  assert.equal(state.approvals.some((item) => item.taskId === task.id), false);
});

test("métricas: lucro e progresso do Marco 1", () => {
  const { profit, percent } = Logic.computeMetrics({ goal: 10000, saved: 2500, revenue: 3000, costs: 500 });
  assert.equal(profit, 2500);
  assert.equal(percent, 25);
  assert.equal(Logic.computeMetrics({ goal: 0, saved: 10, revenue: 0, costs: 0 }).percent, 0);
});

test("seletor de status não deixa agente sem tarefa aguardando aprovação", () => {
  const state = freshState();
  const agent = Logic.agentById(state, "pesquisador");
  assert.equal(agent.task, "");
  const result = Logic.setAgentStatus(state, agent, "aguardando");
  assert.equal(result.ok, false);
  assert.equal(agent.status, "ocioso");
  assert.equal(state.approvals.some((item) => item.agentId === "pesquisador"), false);
});

test("agente com tarefa pode aguardar aprovação e entra na fila de revisão", () => {
  const state = freshState();
  const agent = Logic.agentById(state, "roteirista");
  Logic.assignTaskToAgent(state, agent, "Roteiro do primeiro vídeo", "doing");
  const result = Logic.setAgentStatus(state, agent, "aguardando");
  assert.equal(result.ok, true);
  assert.equal(agent.status, "aguardando");
  assert.equal(result.task.column, "review");
  assert.ok(state.approvals.some((item) => item.taskId === result.task.id));
});

test("sanitizeState corrige agente aguardando aprovação sem tarefa associada", () => {
  const state = freshState();
  const agent = Logic.agentById(state, "comercial");
  agent.status = "aguardando";
  agent.task = "";
  Logic.sanitizeState(state);
  assert.equal(agent.status, "ocioso");
});

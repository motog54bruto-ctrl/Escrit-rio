"use strict";

/* IIFE: evita colisão de nomes no escopo global dos scripts clássicos do navegador. */
(function () {

/*
 * Lógica pura do Escritório Virtual MR.7.
 * Sem DOM e sem dependências: roda no navegador (window.MR7Logic)
 * e nos testes automatizados em Node (module.exports).
 *
 * Regras de revisão (condições da Luna):
 * - Quem executa não aprova a própria entrega.
 * - "Feito" só é alcançado por aprovação registrada (veredito PASS).
 * - Rejeição gera registro NEEDS_WORK e devolve a tarefa para Fazendo.
 */

const COLUMNS = [
  { id: "todo", label: "A fazer" },
  { id: "doing", label: "Fazendo" },
  { id: "review", label: "Revisão" },
  { id: "done", label: "Feito" }
];

const VERDICTS = { PASS: "PASS", NEEDS_WORK: "NEEDS_WORK" };

function uid(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function seedState() {
  return {
    version: 2,
    selectedAgentId: "mr7",
    agents: [
      { id: "mr7", name: "Mr.7", role: "Dev principal e arquiteto", emoji: "🧠", color: "linear-gradient(135deg,#7c5cff,#00d4a6)", room: "comando", home: { x: 18, y: 20 }, status: "trabalhando", task: "Projetar a estrutura do escritório virtual", paused: false, wanderX: 0, wanderY: 0 },
      { id: "luna", name: "Luna", role: "Braço direito · operações e revisão", emoji: "🌙", color: "linear-gradient(135deg,#4da3ff,#7c5cff)", room: "comando", home: { x: 36, y: 20 }, status: "trabalhando", task: "Organizar prioridades e critérios de revisão", paused: false, wanderX: 0, wanderY: 0 },
      { id: "pesquisador", name: "Pesquisador", role: "Tendências, produtos e concorrência", emoji: "🔎", color: "linear-gradient(135deg,#4da3ff,#00b8d9)", room: "pesquisa", home: { x: 66, y: 20 }, status: "ocioso", task: "", paused: false, wanderX: 0, wanderY: 0 },
      { id: "analista", name: "Analista", role: "Métricas, testes e decisões", emoji: "📊", color: "linear-gradient(135deg,#00d4a6,#4da3ff)", room: "pesquisa", home: { x: 84, y: 20 }, status: "ocioso", task: "", paused: false, wanderX: 0, wanderY: 0 },
      { id: "roteirista", name: "Roteirista", role: "Ganchos, roteiros e legendas", emoji: "✍️", color: "linear-gradient(135deg,#ff5470,#ffb020)", room: "conteudo", home: { x: 14, y: 54 }, status: "ocioso", task: "", paused: false, wanderX: 0, wanderY: 0 },
      { id: "produtor", name: "Produtor", role: "Vídeos, imagens, capas e edição", emoji: "🎬", color: "linear-gradient(135deg,#ffb020,#ff5470)", room: "conteudo", home: { x: 27, y: 54 }, status: "ocioso", task: "", paused: false, wanderX: 0, wanderY: 0 },
      { id: "distribuidor", name: "Distribuidor", role: "YouTube, Instagram e Facebook", emoji: "📣", color: "linear-gradient(135deg,#7c5cff,#ff5470)", room: "conteudo", home: { x: 40, y: 54 }, status: "ocioso", task: "", paused: false, wanderX: 0, wanderY: 0 },
      { id: "comercial", name: "Comercial", role: "Afiliados, marketplaces e ofertas", emoji: "💼", color: "linear-gradient(135deg,#00d4a6,#7bd747)", room: "comercial", home: { x: 75, y: 54 }, status: "ocioso", task: "", paused: false, wanderX: 0, wanderY: 0 }
    ],
    tasks: [
      { id: "task-estrutura", title: "Criar a estrutura do escritório virtual 2D", agentId: "mr7", column: "doing" },
      { id: "task-criterios", title: "Definir critérios de aprovação e revisão", agentId: "luna", column: "doing" },
      { id: "task-nicho", title: "Escolher o primeiro nicho do negócio", agentId: "pesquisador", column: "todo" },
      { id: "task-canais", title: "Planejar YouTube, Instagram, Facebook e marketplace", agentId: "distribuidor", column: "todo" }
    ],
    approvals: [
      { id: "approval-estrutura", title: "Aprovar a estrutura inicial do escritório", detail: "Mr.7 e Luna no comando; agentes especializados por área; aprovação do dono antes de publicar ou gastar.", agentId: "mr7", taskId: null }
    ],
    reviews: [],
    metrics: { goal: 10000, saved: 0, revenue: 0, costs: 0 }
  };
}

function agentById(state, id) {
  return state.agents.find((agent) => agent.id === id) || state.agents[0];
}

function ensureApprovalForTask(state, task) {
  if (state.approvals.some((item) => item.taskId === task.id)) return null;
  const agent = agentById(state, task.agentId);
  const approval = {
    id: uid("approval"),
    title: task.title,
    detail: `${agent.name} enviou para revisão. Aprovar registra PASS e move para Feito; rejeitar registra NEEDS_WORK e devolve para Fazendo.`,
    agentId: task.agentId,
    taskId: task.id
  };
  state.approvals.unshift(approval);
  return approval;
}

function syncAgentWithTask(state, task) {
  const agent = agentById(state, task.agentId);
  if (task.column === "doing") {
    agent.task = task.title;
    if (!agent.paused) agent.status = "trabalhando";
  } else if (task.column === "review") {
    agent.task = task.title;
    if (!agent.paused) agent.status = "aguardando";
    ensureApprovalForTask(state, task);
  } else if (task.column === "done" && agent.task === task.title) {
    agent.task = "";
    if (!agent.paused) agent.status = "ocioso";
  }
  return agent;
}

function createTask(state, { title, agentId, column = "todo" } = {}) {
  const cleanTitle = String(title || "").trim();
  if (!cleanTitle) return { ok: false, error: "Título vazio." };
  if (!COLUMNS.some((col) => col.id === column)) return { ok: false, error: "Coluna inválida." };
  if (column === "done") {
    return { ok: false, error: "Tarefa não pode nascer em Feito: Feito só via aprovação registrada (PASS)." };
  }
  const task = { id: uid("task"), title: cleanTitle, agentId, column };
  state.tasks.unshift(task);
  syncAgentWithTask(state, task);
  return { ok: true, task };
}

function moveTask(state, taskId, direction) {
  const task = state.tasks.find((item) => item.id === taskId);
  if (!task) return { ok: false, error: "Tarefa não encontrada." };
  const currentIndex = COLUMNS.findIndex((column) => column.id === task.column);
  const nextIndex = Math.min(COLUMNS.length - 1, Math.max(0, currentIndex + direction));
  const nextColumn = COLUMNS[nextIndex].id;

  if (nextColumn === "done" && task.column !== "done") {
    return { ok: false, error: "Feito só via aprovação registrada na fila de revisão (PASS).", task };
  }
  if (nextIndex === currentIndex) return { ok: false, error: "Sem movimento possível.", task };

  task.column = nextColumn;
  if (task.column !== "review") {
    state.approvals = state.approvals.filter((item) => item.taskId !== task.id);
  }
  syncAgentWithTask(state, task);
  return { ok: true, task };
}

function assignTaskToAgent(state, agent, title, column = "doing") {
  const cleanTitle = String(title || "").trim();
  if (!cleanTitle) return { ok: false, error: "Título vazio." };
  if (column === "done") {
    return { ok: false, error: "Feito só via aprovação registrada (PASS)." };
  }
  let task = state.tasks.find(
    (item) => item.agentId === agent.id && item.title.toLowerCase() === cleanTitle.toLowerCase() && item.column !== "done"
  );
  if (!task) {
    task = { id: uid("task"), title: cleanTitle, agentId: agent.id, column };
    state.tasks.unshift(task);
  } else {
    task.column = column;
  }
  agent.task = cleanTitle;
  agent.paused = false;
  agent.status = column === "review" ? "aguardando" : "trabalhando";
  if (column === "review") ensureApprovalForTask(state, task);
  return { ok: true, task };
}

const AGENT_STATUSES = ["ocioso", "trabalhando", "aguardando", "bloqueado"];

function agentHasAssociatedTask(state, agent) {
  if (String(agent.task || "").trim()) return true;
  if (state.tasks.some((task) => task.agentId === agent.id && task.column === "review")) return true;
  return state.approvals.some((item) => item.agentId === agent.id);
}

/*
 * "Aguardando aprovação" sem tarefa associada é um estado órfão:
 * o agente ficaria na sala de Revisão sem nada na fila. O seletor de
 * status não pode criar esse estado (observação da Luna no PASS da v3).
 */
function setAgentStatus(state, agent, status) {
  if (!AGENT_STATUSES.includes(status)) return { ok: false, error: "Status inválido." };
  if (status === "aguardando" && !agentHasAssociatedTask(state, agent)) {
    return {
      ok: false,
      error: "Agente sem tarefa não pode ficar aguardando aprovação: atribua uma tarefa e envie para revisão."
    };
  }
  if (status === "aguardando" && String(agent.task || "").trim()) {
    return assignTaskToAgent(state, agent, agent.task, "review");
  }
  agent.status = status;
  return { ok: true, agent };
}

function deleteTask(state, taskId) {
  const task = state.tasks.find((item) => item.id === taskId);
  if (!task) return { ok: false, error: "Tarefa não encontrada." };
  state.tasks = state.tasks.filter((item) => item.id !== taskId);
  state.approvals = state.approvals.filter((item) => item.taskId !== taskId);
  const agent = agentById(state, task.agentId);
  if (agent.task === task.title) {
    agent.task = "";
    if (!agent.paused) agent.status = "ocioso";
  }
  return { ok: true, task };
}

function decideApproval(state, approvalId, approved, options = {}) {
  const item = state.approvals.find((approval) => approval.id === approvalId);
  if (!item) return { ok: false, error: "Item de aprovação não encontrado." };

  const executor = agentById(state, item.agentId);
  const reviewer = String(options.reviewer || "Willamy").trim();
  if (!reviewer) return { ok: false, error: "Informe o revisor." };
  if (reviewer.toLowerCase() === executor.name.toLowerCase()) {
    return { ok: false, error: "Quem executa não aprova a própria entrega: escolha outro revisor." };
  }

  state.approvals = state.approvals.filter((approval) => approval.id !== approvalId);
  if (!Array.isArray(state.reviews)) state.reviews = [];

  const task = item.taskId ? state.tasks.find((entry) => entry.id === item.taskId) : null;
  const review = {
    id: uid("review"),
    taskId: item.taskId || null,
    title: item.title,
    executorId: executor.id,
    executorName: executor.name,
    reviewer,
    verdict: approved ? VERDICTS.PASS : VERDICTS.NEEDS_WORK,
    decidedAt: options.now || new Date().toISOString(),
    notes: String(options.notes || "").trim()
  };
  state.reviews.unshift(review);

  if (task) {
    task.column = approved ? "done" : "doing";
    syncAgentWithTask(state, task);
  } else if (approved) {
    if (executor.task === item.title) executor.task = "";
    if (!executor.paused) executor.status = "ocioso";
  } else {
    executor.task = item.title;
    if (!executor.paused) executor.status = "trabalhando";
  }

  return { ok: true, review, task };
}

/*
 * Invariante: nenhuma tarefa fica em Feito sem um registro PASS.
 * Estados antigos (v1) ou adulterados são corrigidos devolvendo a
 * tarefa para Revisão, com item na fila de aprovação.
 */
function sanitizeState(state) {
  if (!Array.isArray(state.reviews)) state.reviews = [];
  if (!Array.isArray(state.approvals)) state.approvals = [];
  const passedTaskIds = new Set(
    state.reviews.filter((review) => review.verdict === VERDICTS.PASS && review.taskId).map((review) => review.taskId)
  );
  state.tasks.forEach((task) => {
    if (task.column === "done" && !passedTaskIds.has(task.id)) {
      task.column = "review";
      syncAgentWithTask(state, task);
    }
    if (task.column === "review") ensureApprovalForTask(state, task);
  });
  state.agents.forEach((agent) => {
    if (agent.status === "aguardando" && !agentHasAssociatedTask(state, agent)) {
      agent.status = "ocioso";
    }
  });
  return state;
}

function computeMetrics(metrics) {
  const goal = Number(metrics.goal || 0);
  const saved = Number(metrics.saved || 0);
  const profit = Number(metrics.revenue || 0) - Number(metrics.costs || 0);
  const percent = goal > 0 ? Math.min(100, Math.max(0, (saved / goal) * 100)) : 0;
  return { profit, percent };
}

const MR7Logic = {
  COLUMNS,
  VERDICTS,
  uid,
  seedState,
  agentById,
  ensureApprovalForTask,
  syncAgentWithTask,
  createTask,
  moveTask,
  assignTaskToAgent,
  AGENT_STATUSES,
  agentHasAssociatedTask,
  setAgentStatus,
  deleteTask,
  decideApproval,
  sanitizeState,
  computeMetrics
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = MR7Logic;
}
if (typeof window !== "undefined") {
  window.MR7Logic = MR7Logic;
}
})();

"use strict";

const STORAGE_KEY = "mr7-virtual-office-v1";

const STATUS = {
  ocioso: { label: "Ocioso", color: "#9aa7c7" },
  trabalhando: { label: "Trabalhando", color: "#00d4a6" },
  aguardando: { label: "Aguardando aprovação", color: "#ffb020" },
  bloqueado: { label: "Bloqueado", color: "#ff5470" }
};

const ROOMS = {
  comando: "Comando",
  pesquisa: "Pesquisa",
  conteudo: "Conteúdo",
  comercial: "Comercial",
  revisao: "Revisão"
};

const Logic = window.MR7Logic;
const COLUMNS = Logic.COLUMNS;
const seedState = Logic.seedState;

let state = loadState();

const els = {
  agentsLayer: document.getElementById("agentsLayer"),
  agentStrip: document.getElementById("agentStrip"),
  agentName: document.getElementById("agentName"),
  agentRole: document.getElementById("agentRole"),
  agentStatusBadge: document.getElementById("agentStatusBadge"),
  agentAvatar: document.getElementById("agentAvatar"),
  agentCurrentTask: document.getElementById("agentCurrentTask"),
  agentRoom: document.getElementById("agentRoom"),
  statusSelect: document.getElementById("statusSelect"),
  taskInput: document.getElementById("taskInput"),
  assignTaskButton: document.getElementById("assignTaskButton"),
  pauseButton: document.getElementById("pauseButton"),
  sendReviewButton: document.getElementById("sendReviewButton"),
  approvalList: document.getElementById("approvalList"),
  approvalCount: document.getElementById("approvalCount"),
  reviewerSelect: document.getElementById("reviewerSelect"),
  reviewNotes: document.getElementById("reviewNotes"),
  approvalError: document.getElementById("approvalError"),
  reviewList: document.getElementById("reviewList"),
  reviewCount: document.getElementById("reviewCount"),
  board: document.getElementById("board"),
  newTaskForm: document.getElementById("newTaskForm"),
  newTaskTitle: document.getElementById("newTaskTitle"),
  newTaskAgent: document.getElementById("newTaskAgent"),
  newTaskColumn: document.getElementById("newTaskColumn"),
  metricGoal: document.getElementById("metricGoal"),
  metricSaved: document.getElementById("metricSaved"),
  metricRevenue: document.getElementById("metricRevenue"),
  metricCosts: document.getElementById("metricCosts"),
  metricProfit: document.getElementById("metricProfit"),
  progressBar: document.getElementById("progressBar"),
  progressPercent: document.getElementById("progressPercent"),
  goalChipValue: document.getElementById("goalChipValue"),
  resetButton: document.getElementById("resetButton")
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.agents) || !Array.isArray(parsed.tasks)) return seedState();
    const merged = { ...seedState(), ...parsed, reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [], metrics: { ...seedState().metrics, ...(parsed.metrics || {}) } };
    return Logic.sanitizeState(merged);
  } catch (error) {
    console.warn("Não foi possível carregar o estado salvo. Usando a demo inicial.", error);
    return seedState();
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

const uid = Logic.uid;

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function money(value) {
  return Number(value || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function agentById(id) {
  return state.agents.find((agent) => agent.id === id) || state.agents[0];
}

function selectedAgent() {
  return agentById(state.selectedAgentId);
}

function targetPosition(agent, index) {
  if (agent.status === "aguardando") {
    return { x: 16 + (index % 6) * 13.5, y: index % 2 === 0 ? 82 : 91 };
  }
  if (agent.status === "ocioso") {
    return {
      x: Math.min(94, Math.max(6, agent.home.x + (agent.wanderX || 0))),
      y: Math.min(94, Math.max(8, agent.home.y + 7 + (agent.wanderY || 0)))
    };
  }
  return agent.home;
}

function currentRoomLabel(agent) {
  if (agent.status === "aguardando") return ROOMS.revisao;
  return ROOMS[agent.room] || agent.room;
}

function renderAgents() {
  els.agentsLayer.innerHTML = state.agents.map((agent, index) => {
    const pos = targetPosition(agent, index);
    const status = STATUS[agent.status] || STATUS.ocioso;
    const bubble = agent.paused ? "Pausado" : (agent.task || status.label);
    return `
      <button class="agent ${agent.id === state.selectedAgentId ? "selected" : ""} ${agent.paused ? "paused" : ""}"
        type="button" data-agent-id="${escapeHtml(agent.id)}"
        style="left:${pos.x}%;top:${pos.y}%"
        aria-label="Selecionar ${escapeHtml(agent.name)}, ${escapeHtml(status.label)}">
        <span class="bubble">${escapeHtml(bubble)}</span>
        <span class="avatar" style="background:${escapeHtml(agent.color)}">${escapeHtml(agent.emoji)}
          <span class="status-dot" style="background:${status.color}"></span>
        </span>
        <span class="name-tag">${escapeHtml(agent.name)}</span>
      </button>`;
  }).join("");

  els.agentStrip.innerHTML = state.agents.map((agent) => {
    const status = STATUS[agent.status] || STATUS.ocioso;
    return `<button class="agent-chip ${agent.id === state.selectedAgentId ? "selected" : ""}" type="button" data-agent-id="${escapeHtml(agent.id)}">
      <span aria-hidden="true">${escapeHtml(agent.emoji)}</span>${escapeHtml(agent.name)}
      <i class="dot" style="background:${status.color}"></i>
    </button>`;
  }).join("");

  document.querySelectorAll("[data-agent-id]").forEach((button) => {
    button.addEventListener("click", () => {
      state.selectedAgentId = button.dataset.agentId;
      saveState();
      render();
    });
  });
}

function renderAgentPanel() {
  const agent = selectedAgent();
  const status = STATUS[agent.status] || STATUS.ocioso;
  els.agentName.textContent = agent.name;
  els.agentRole.textContent = agent.role;
  els.agentStatusBadge.textContent = agent.paused ? "Pausado" : status.label;
  els.agentAvatar.textContent = agent.emoji;
  els.agentAvatar.style.background = agent.color;
  els.agentCurrentTask.textContent = agent.task || "Nenhuma tarefa";
  els.agentRoom.textContent = `Local atual: ${currentRoomLabel(agent)}`;
  els.statusSelect.value = agent.status;
  els.pauseButton.textContent = agent.paused ? "Retomar" : "Pausar";
}

function renderApprovals() {
  els.approvalCount.textContent = String(state.approvals.length);
  if (!state.approvals.length) {
    els.approvalList.innerHTML = `<div class="empty">Nenhum item aguardando. Quando um agente enviar algo para revisão, ele aparece aqui.</div>`;
    return;
  }
  els.approvalList.innerHTML = state.approvals.map((item) => {
    const agent = agentById(item.agentId);
    return `<article class="approval-item">
      <strong>${escapeHtml(item.title)}</strong>
      <p>${escapeHtml(agent.name)} · ${escapeHtml(item.detail || "Aguardando decisão do dono.")}</p>
      <div class="button-row">
        <button class="btn btn-success btn-small" type="button" data-approve="${escapeHtml(item.id)}">Aprovar (PASS)</button>
        <button class="btn btn-danger btn-small" type="button" data-reject="${escapeHtml(item.id)}">Rejeitar (NEEDS_WORK)</button>
      </div>
    </article>`;
  }).join("");

  els.approvalList.querySelectorAll("[data-approve]").forEach((button) => {
    button.addEventListener("click", () => decideApproval(button.dataset.approve, true));
  });
  els.approvalList.querySelectorAll("[data-reject]").forEach((button) => {
    button.addEventListener("click", () => decideApproval(button.dataset.reject, false));
  });
}

function formatDateTime(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return String(iso || "");
  return date.toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
}

function renderReviews() {
  const reviews = Array.isArray(state.reviews) ? state.reviews : [];
  els.reviewCount.textContent = String(reviews.length);
  if (!reviews.length) {
    els.reviewList.innerHTML = `<div class="empty">Nenhuma revisão registrada ainda. Aprovar ou rejeitar na fila gera o registro aqui.</div>`;
    return;
  }
  els.reviewList.innerHTML = reviews.map((review) => `
    <article class="review-item">
      <div class="review-head">
        <strong>${escapeHtml(review.title)}</strong>
        <span class="verdict ${review.verdict === "PASS" ? "verdict-pass" : "verdict-needs"}">${escapeHtml(review.verdict)}</span>
      </div>
      <p>Executor: ${escapeHtml(review.executorName)} · Revisor: ${escapeHtml(review.reviewer)}</p>
      <p>${escapeHtml(formatDateTime(review.decidedAt))}${review.notes ? ` · ${escapeHtml(review.notes)}` : ""}</p>
    </article>`).join("");
}

function renderBoard() {
  els.newTaskAgent.innerHTML = state.agents.map((agent) =>
    `<option value="${escapeHtml(agent.id)}">${escapeHtml(agent.emoji)} ${escapeHtml(agent.name)}</option>`
  ).join("");
  els.newTaskAgent.value = state.selectedAgentId;

  els.board.innerHTML = COLUMNS.map((column, columnIndex) => {
    const tasks = state.tasks.filter((task) => task.column === column.id);
    const cards = tasks.map((task) => {
      const agent = agentById(task.agentId);
      return `<article class="task-card">
        <strong>${escapeHtml(task.title)}</strong>
        <p class="task-meta">${escapeHtml(agent.emoji)} ${escapeHtml(agent.name)} · ${escapeHtml(agent.role)}</p>
        <div class="task-actions">
          ${columnIndex > 0 ? `<button class="btn btn-small" type="button" data-move-task="${escapeHtml(task.id)}" data-direction="-1">← Voltar</button>` : ""}
          ${column.id === "review" ? `<span class="task-hint">Feito só via aprovação (PASS)</span>` : columnIndex < COLUMNS.length - 1 ? `<button class="btn btn-small" type="button" data-move-task="${escapeHtml(task.id)}" data-direction="1">Avançar →</button>` : ""}
          <button class="btn btn-small" type="button" data-select-agent="${escapeHtml(agent.id)}">Ver agente</button>
          <button class="btn btn-danger btn-small" type="button" data-delete-task="${escapeHtml(task.id)}">Excluir</button>
        </div>
      </article>`;
    }).join("");

    return `<section class="column" aria-label="Coluna ${escapeHtml(column.label)}">
      <h3>${escapeHtml(column.label)} <span>${tasks.length}</span></h3>
      <div class="task-list">${cards || `<div class="empty">Sem tarefas</div>`}</div>
    </section>`;
  }).join("");

  els.board.querySelectorAll("[data-move-task]").forEach((button) => {
    button.addEventListener("click", () => moveTask(button.dataset.moveTask, Number(button.dataset.direction)));
  });
  els.board.querySelectorAll("[data-select-agent]").forEach((button) => {
    button.addEventListener("click", () => {
      state.selectedAgentId = button.dataset.selectAgent;
      saveState();
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });
  els.board.querySelectorAll("[data-delete-task]").forEach((button) => {
    button.addEventListener("click", () => deleteTask(button.dataset.deleteTask));
  });
}

function renderMetrics() {
  const { goal, saved, revenue, costs } = state.metrics;
  const { profit, percent } = Logic.computeMetrics(state.metrics);

  if (document.activeElement !== els.metricGoal) els.metricGoal.value = goal;
  if (document.activeElement !== els.metricSaved) els.metricSaved.value = saved;
  if (document.activeElement !== els.metricRevenue) els.metricRevenue.value = revenue;
  if (document.activeElement !== els.metricCosts) els.metricCosts.value = costs;

  els.metricProfit.textContent = money(profit);
  els.metricProfit.style.color = profit < 0 ? "#ffb3c0" : "";
  els.progressBar.style.width = `${percent}%`;
  els.progressPercent.textContent = `${percent.toFixed(percent % 1 ? 1 : 0)}%`;
  els.goalChipValue.textContent = `${money(saved)} de ${money(goal)}`;
}

function render() {
  renderAgents();
  renderAgentPanel();
  renderApprovals();
  renderReviews();
  renderBoard();
  renderMetrics();
}

function ensureApprovalForTask(task) { return Logic.ensureApprovalForTask(state, task); }
function syncAgentWithTask(task) { return Logic.syncAgentWithTask(state, task); }

function moveTask(taskId, direction) {
  const result = Logic.moveTask(state, taskId, direction);
  if (!result.ok) { showApprovalError(result.error); return; }
  state.selectedAgentId = result.task.agentId;
  saveState();
  render();
}

function deleteTask(taskId) {
  const result = Logic.deleteTask(state, taskId);
  if (!result.ok) return;
  saveState();
  render();
}

function showApprovalError(message) {
  if (!els.approvalError) return;
  els.approvalError.textContent = message || "";
  els.approvalError.hidden = !message;
}

function decideApproval(approvalId, approved) {
  const result = Logic.decideApproval(state, approvalId, approved, {
    reviewer: els.reviewerSelect.value,
    notes: els.reviewNotes.value
  });
  if (!result.ok) { showApprovalError(result.error); return; }
  showApprovalError("");
  els.reviewNotes.value = "";
  state.selectedAgentId = result.review.executorId;
  saveState();
  render();
}

function assignTaskToAgent(agent, title, column = "doing") {
  const result = Logic.assignTaskToAgent(state, agent, title, column);
  if (!result.ok) { showApprovalError(result.error); return null; }
  return result.task;
}

els.statusSelect.addEventListener("change", () => {
  const agent = selectedAgent();
  const result = Logic.setAgentStatus(state, agent, els.statusSelect.value);
  if (!result.ok) {
    showApprovalError(result.error);
    els.taskInput.placeholder = "Atribua uma tarefa antes de aguardar aprovação";
    els.taskInput.focus();
    render();
    return;
  }
  showApprovalError("");
  saveState();
  render();
});

els.assignTaskButton.addEventListener("click", () => {
  const agent = selectedAgent();
  const task = assignTaskToAgent(agent, els.taskInput.value, "doing");
  if (!task) {
    els.taskInput.focus();
    return;
  }
  els.taskInput.value = "";
  saveState();
  render();
});

els.taskInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") els.assignTaskButton.click();
});

els.pauseButton.addEventListener("click", () => {
  const agent = selectedAgent();
  agent.paused = !agent.paused;
  saveState();
  render();
});

els.sendReviewButton.addEventListener("click", () => {
  const agent = selectedAgent();
  const title = els.taskInput.value.trim() || agent.task;
  if (!title) {
    els.taskInput.focus();
    els.taskInput.placeholder = "Escreva a tarefa para enviar à revisão";
    return;
  }
  assignTaskToAgent(agent, title, "review");
  els.taskInput.value = "";
  saveState();
  render();
});

els.newTaskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = els.newTaskTitle.value.trim();
  if (!title) return;
  const agent = agentById(els.newTaskAgent.value);
  const column = els.newTaskColumn.value;
  const result = Logic.createTask(state, { title, agentId: agent.id, column });
  if (!result.ok) { showApprovalError(result.error); return; }
  state.selectedAgentId = agent.id;
  els.newTaskTitle.value = "";
  saveState();
  render();
});

[
  [els.metricGoal, "goal"],
  [els.metricSaved, "saved"],
  [els.metricRevenue, "revenue"],
  [els.metricCosts, "costs"]
].forEach(([input, key]) => {
  input.addEventListener("input", () => {
    state.metrics[key] = Number(input.value || 0);
    saveState();
    renderMetrics();
  });
});

els.resetButton.addEventListener("click", () => {
  const confirmed = window.confirm("Restaurar a demo inicial? Isso apaga tarefas, aprovações, registros de revisão e métricas salvas neste navegador.");
  if (!confirmed) return;
  state = seedState();
  saveState();
  render();
});

// Movimento ambiente: agentes ociosos circulam um pouco pela própria área.
window.setInterval(() => {
  let changed = false;
  state.agents.forEach((agent) => {
    if (agent.paused || agent.status !== "ocioso") return;
    agent.wanderX = Math.round((Math.random() * 6 - 3) * 10) / 10;
    agent.wanderY = Math.round((Math.random() * 4 - 2) * 10) / 10;
    changed = true;
  });
  if (changed) {
    saveState();
    renderAgents();
  }
}, 4500);

// Persiste o estado já saneado (ex.: Feito sem PASS volta para Revisão).
saveState();
render();

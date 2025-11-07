// index.js
// API base
const API = "http://localhost:3000";

// caches locais
let chamadosCache = [];
let responsaveisCache = [];
let categoriasCache = [];

/*
  Carrega dados iniciais: categorias e responsáveis, depois carrega chamados.
*/
function carregarDadosIniciais() {
  fetch(API + "/categorias")
    .then((r) => r.json())
    .then((data) => {
      categoriasCache = data || [];
      preencherFiltroCategorias();
      return fetch(API + "/responsaveis");
    })
    .then((r) => r.json())
    .then((data) => {
      responsaveisCache = data || [];
      return carregarChamados();
    })
    .catch((err) => {
      console.error(err);
      Swal.fire({
        icon: "error",
        title: "Erro",
        text: "Não foi possível carregar dados iniciais.",
      });
    });
}

/*
  Preenche o select de filtro de categorias com as categorias do servidor.
*/
function preencherFiltroCategorias() {
  const sel = document.getElementById("filtroCategoria");
  sel.innerHTML = '<option value="Todos">Todos as Categorias</option>';
  categoriasCache.forEach((cat) => {
    const opt = document.createElement("option");
    opt.value = cat.id;
    opt.textContent = cat.categoria;
    sel.appendChild(opt);
  });
}

/*
  Carrega todos os chamados do servidor e guarda no cache local.
*/
function carregarChamados() {
  fetch(API + "/chamados")
    .then((r) => r.json())
    .then((data) => {
      chamadosCache = data || [];
      renderizarTabela(chamadosCache);
    })
    .catch((err) => {
      console.error(err);
      Swal.fire({
        icon: "error",
        title: "Erro",
        text: "Falha ao carregar chamados.",
      });
    });
}

/*
  Formata uma data ISO para dd/mm/yyyy HH:MM
*/
function formatarDataHora(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  return `${dd}/${mm}/${yyyy} ${hh}:${min}`;
}

/*
  Retorna o nome da categoria pelo id.
*/
function nomeCategoria(id) {
  const c = categoriasCache.find((x) => x.id === id);
  return c ? c.categoria : "—";
}

/*
  Retorna o nome do responsável pelo id.
*/
function nomeResponsavel(id) {
  const r = responsaveisCache.find((x) => x.id === id);
  return r ? r.nome : "—";
}

/*
  Renderiza a tabela de chamados a partir de um array de chamados.
*/
function renderizarTabela(arr) {
  const tbody = document.getElementById("corpoTabelaChamados");
  tbody.innerHTML = "";
  if (!arr || arr.length === 0) {
    tbody.innerHTML =
      '<tr><td colspan="7" class="text-center text-muted">Nenhum chamado encontrado.</td></tr>';
    return;
  }
  arr.forEach((cham) => {
    const encerr = cham.dataEnceramento
      ? formatarDataHora(cham.dataEnceramento)
      : "";
    tbody.innerHTML += `
      <tr>
        <td>${escapeHtml(cham.titulo)}</td>
        <td>${escapeHtml(nomeCategoria(cham.categoria))}</td>
        <td>${escapeHtml(nomeResponsavel(cham.responsavelId))}</td>
        <td>${formatarDataHora(cham.dataAbertura)}</td>
        <td>${cham.status}</td>
        <td>${encerr}</td>
        <td>
          ${botoesStatusHTML(cham)}
        </td>
      </tr>
    `;
  });
}

/*
  Gera HTML dos botões de ação (mudar status) conforme as regras de transição.
*/
function botoesStatusHTML(cham) {
  const s = cham.status;
  // se Resolvido ou Cancelado -> sem botões
  if (s === "Resolvido") {
    return `
    <div class="d-flex align-items-center justify-content-end gap-2 flex-wrap">
      <i class="bi bi-check-circle-fill text-success fs-3" title="Chamado finalizado"></i>
      <button class="btn btn-warning btn-outline-dark fw-semibold px-3 py-2" onclick="verDetalhes('${cham.id}')">Detalhes</button>
    </div>
  `;
  }

  // Chamado Cancelado → mostra botão "Backlog" desabilitado
  if (s === "Cancelado") {
    return `
    <div class="d-flex align-items-center justify-content-end gap-2 flex-wrap">
      <button class="btn btn-secondary fw-semibold px-3 py-2" disabled>Backlog</button>
      <i class="bi bi-x-circle-fill text-danger fs-3" title="Chamado cancelado"></i>
      <button class="btn btn-warning btn-outline-dark fw-semibold px-3 py-2" onclick="verDetalhes('${cham.id}')">Detalhes</button>
    </div>
  `;
  }

  // Backlog -> Em andamento ou Cancelado
  if (s === "Backlog") {
    return `
    <div class="d-flex align-items-center justify-content-end gap-2 flex-wrap">
      <button class="btn btn-primary fw-semibold px-3 py-2" onclick="mudarStatus('${cham.id}','Em andamento')">Em andamento</button>
      <button class="btn btn-danger fw-semibold px-3 py-2" onclick="mudarStatus('${cham.id}','Cancelado')">Cancelar</button>
      <button class="btn btn-warning btn-outline-dark fw-semibold px-3 py-2" onclick="verDetalhes('${cham.id}')">Detalhes</button>
    </div>
  `;
  }

  // Em andamento -> Backlog, Resolvido ou Cancelado
  if (s === "Em andamento") {
    return `
    <div class="d-flex align-items-center justify-content-end gap-2 flex-wrap">
      <button class="btn btn-secondary fw-semibold px-3 py-2" onclick="mudarStatus('${cham.id}','Backlog')">Backlog</button>
      <button class="btn btn-success fw-semibold px-3 py-2" onclick="mudarStatus('${cham.id}','Resolvido')">Resolver</button>
      <button class="btn btn-danger fw-semibold px-3 py-2" onclick="mudarStatus('${cham.id}','Cancelado')">Cancelar</button>
      <button class="btn btn-warning btn-outline-dark fw-semibold px-3 py-2" onclick="verDetalhes('${cham.id}')">Detalhes</button>
    </div>
  `;
  }

  return "";
}

/*
  Faz escape de texto simples para evitar injeção mínima em templates.
*/
function escapeHtml(text) {
  if (text === null || text === undefined) return "";
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/*
  Aplica filtros (status, categoria e busca por título) e re-renderiza a tabela.
*/
function aplicarFiltros() {
  const status = document.getElementById("filtroStatus").value;
  const categoria = document.getElementById("filtroCategoria").value;
  const busca = document
    .getElementById("buscarTitulo")
    .value.trim()
    .toLowerCase();

  let resultado = chamadosCache.slice();
  if (status !== "Todos")
    resultado = resultado.filter((c) => c.status === status);
  if (categoria !== "Todos")
    resultado = resultado.filter((c) => c.categoria === categoria);
  if (busca)
    resultado = resultado.filter((c) =>
      (c.titulo || "").toLowerCase().includes(busca)
    );
  renderizarTabela(resultado);
}

/*
  Altera o status do chamado, aplicando regras adicionais:
  - se mudar para Resolvido, preenche dataEnceramento com data/hora atual.
  - salva via PATCH no json-server e recarrega a lista.
*/
function mudarStatus(id, novoStatus) {
  const cham = chamadosCache.find((x) => x.id === id);
  if (!cham) return;
  // regras: se já Resolvido ou Cancelado, não altera
  if (cham.status === "Resolvido" || cham.status === "Cancelado") {
    return Swal.fire({
      icon: "warning",
      text: "Chamado já finalizado, não é possível alterar.",
    });
  }

  // confirmar ação
  Swal.fire({
    title: `Confirmar alteração para "${novoStatus}"?`,
    icon: "question",
    showCancelButton: true,
  }).then((res) => {
    if (!res.isConfirmed) return;
    const payload = { status: novoStatus };
    if (novoStatus === "Resolvido") {
      payload.dataEnceramento = new Date().toISOString();
    }
    fetch(API + "/chamados/" + id, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then((r) => r.json())
      .then(() => {
        Swal.fire({ icon: "success", text: "Status atualizado." });
        carregarChamados();
      })
      .catch((err) => {
        console.error(err);
        Swal.fire({ icon: "error", text: "Erro ao atualizar status." });
      });
  });
}

/*
  Inicializa eventos dos filtros e carrega dados.
*/
document.addEventListener("DOMContentLoaded", function () {
  document
    .getElementById("filtroStatus")
    .addEventListener("change", aplicarFiltros);
  document
    .getElementById("filtroCategoria")
    .addEventListener("change", aplicarFiltros);
  document
    .getElementById("buscarTitulo")
    .addEventListener("input", aplicarFiltros);

  carregarDadosIniciais();
});

// expor função para onclick gerado dinamicamente
window.mudarStatus = mudarStatus;

/*
  Abre a página de detalhes do chamado, passando o ID na URL.
*/
function verDetalhes(id) {
  window.location.href = "detalhesChamado.html?id=" + encodeURIComponent(id);
}

window.verDetalhes = verDetalhes;

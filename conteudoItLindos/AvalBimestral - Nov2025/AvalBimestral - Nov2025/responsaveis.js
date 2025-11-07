// responsaveis.js
const API = "http://localhost:3000";
let responsaveis = [];
let categorias = [];
let editRespId = null;

/*
  Inicializa a página: carrega categorias e responsáveis, liga botões.
*/
function inicializarResponsaveis() {
  document
    .getElementById("btnNovoResp")
    .addEventListener("click", abrirFormNovo);
  document
    .getElementById("btnSalvarResp")
    .addEventListener("click", salvarResponsavel);
  document
    .getElementById("btnCancelarResp")
    .addEventListener("click", fecharForm);

  fetch(API + "/categorias")
    .then((r) => r.json())
    .then((d) => {
      categorias = d || [];
      preencherSelectCategorias();
      carregarResponsaveis();
    })
    .catch((err) => {
      console.error(err);
      categorias = [];
      preencherSelectCategorias();
      carregarResponsaveis();
    });
}

/*
  Carrega responsáveis do servidor e renderiza a tabela.
*/
function carregarResponsaveis() {
  fetch(API + "/responsaveis")
    .then((r) => r.json())
    .then((data) => {
      responsaveis = data || [];
      renderizarTabela();
    })
    .catch((err) => {
      console.error(err);
      responsaveis = [];
      renderizarTabela();
    });
}

/*
  Preenche select de categorias no formulário.
*/
function preencherSelectCategorias() {
  const sel = document.getElementById("selectCatResp");
  sel.innerHTML = '<option value="">Selecione categoria...</option>';
  categorias.forEach((c) => {
    const o = document.createElement("option");
    o.value = c.id;
    o.textContent = c.categoria;
    sel.appendChild(o);
  });
}

/*
  Renderiza a tabela de responsáveis.
*/
function renderizarTabela() {
  const tbody = document.getElementById("corpoResponsaveis");
  tbody.innerHTML = "";
  if (!responsaveis.length) {
    tbody.innerHTML =
      '<tr><td colspan="4" class="text-center text-muted">Nenhum responsável.</td></tr>';
    return;
  }
  responsaveis.forEach((r) => {
    const cat = categorias.find((c) => c.id === r.categoriaId);
    tbody.innerHTML += `
      <tr>
        <td>${r.nome}</td>
        <td>${r.email}</td>
        <td>${cat ? cat.categoria : "—"}</td>
        <td>
          <button class="btn btn-sm btn-outline-primary me-1" onclick="editarResponsavel('${
            r.id
          }')">Editar</button>
          <button class="btn btn-sm btn-danger" onclick="excluirResponsavel('${
            r.id
          }')">Excluir</button>
        </td>
      </tr>
    `;
  });
}

/*
  Abre o formulário para criar um novo responsável.
*/
function abrirFormNovo() {
  editRespId = null;
  document.getElementById("tituloFormResp").innerText = "Novo Responsável";
  document.getElementById("campoNomeResp").value = "";
  document.getElementById("campoEmailResp").value = "";
  document.getElementById("selectCatResp").value = "";
  document.getElementById("formResponsavel").style.display = "block";
}

/*
  Fecha o formulário de responsável.
*/
function fecharForm() {
  document.getElementById("formResponsavel").style.display = "none";
  editRespId = null;
}

/*
  Valida e salva (POST ou PATCH) o responsável.
*/
function salvarResponsavel() {
  const nome =
    document.getElementById("campoNomeResp").value &&
    document.getElementById("campoNomeResp").value.trim();
  const email =
    document.getElementById("campoEmailResp").value &&
    document.getElementById("campoEmailResp").value.trim();
  const categoriaId = document.getElementById("selectCatResp").value;

  if (!nome || !email || !categoriaId) {
    Swal.fire({ icon: "warning", text: "Todos os campos são obrigatórios." });
    return;
  }
  if (!validarEmail(email)) {
    Swal.fire({ icon: "warning", text: "E-mail inválido." });
    return;
  }

  const payload = { nome: nome, email: email, categoriaId: categoriaId };

  if (editRespId) {
    fetch(API + "/responsaveis/" + editRespId, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then((r) => r.json())
      .then(() => {
        Swal.fire({ icon: "success", text: "Responsável atualizado." });
        fecharForm();
        carregarResponsaveis();
      })
      .catch((err) => {
        console.error(err);
        Swal.fire({ icon: "error", text: "Erro ao atualizar." });
      });
  } else {
    payload.id = gerarId("resp");
    fetch(API + "/responsaveis", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then((r) => r.json())
      .then(() => {
        Swal.fire({ icon: "success", text: "Responsável criado." });
        fecharForm();
        carregarResponsaveis();
      })
      .catch((err) => {
        console.error(err);
        Swal.fire({ icon: "error", text: "Erro ao criar." });
      });
  }
}

/*
  Valida o formato simples de e-mail.
*/
function validarEmail(email) {
  if (!email) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/*
  Edita um responsável: preenche o formulário com os dados.
*/
function editarResponsavel(id) {
  const r = responsaveis.find((x) => x.id === id);
  if (!r) return;
  editRespId = id;
  document.getElementById("tituloFormResp").innerText = "Editar Responsável";
  document.getElementById("campoNomeResp").value = r.nome || "";
  document.getElementById("campoEmailResp").value = r.email || "";
  document.getElementById("selectCatResp").value = r.categoriaId || "";
  document.getElementById("formResponsavel").style.display = "block";
}

/*
  Exclui um responsável (após confirmação),
  MAS impede exclusão se houver chamados "Backlog" ou "Em andamento" vinculados a ele.
*/
function excluirResponsavel(id) {
  // Primeiro, buscamos os chamados para verificar vínculos ativos
  fetch(API + "/chamados")
    .then((r) => r.json())
    .then((chamados) => {
      const vinculados = chamados.filter(
        (c) =>
          c.responsavelId === id &&
          (c.status === "Backlog" || c.status === "Em andamento")
      );

      // Se houver chamados vinculados ativos, bloqueia exclusão
      if (vinculados.length > 0) {
        const qtd = vinculados.length;
        Swal.fire({
          icon: "warning",
          title: "Exclusão bloqueada",
          html: `Este responsável possui <b>${qtd}</b> chamado(s) com status <b>Backlog</b> ou <b>Em andamento</b>.<br>Conclua ou cancele os chamados antes de excluí-lo.`,
        });
        return;
      }

      // Se não houver vínculos ativos, permite exclusão com confirmação
      Swal.fire({
        title: "Excluir responsável?",
        text: "Essa ação removerá o responsável permanentemente.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Sim, excluir",
        cancelButtonText: "Cancelar",
      }).then((res) => {
        if (!res.isConfirmed) return;

        fetch(API + "/responsaveis/" + id, { method: "DELETE" })
          .then((r) => r.json())
          .then(() => {
            Swal.fire({
              icon: "success",
              text: "Responsável excluído com sucesso.",
            });
            carregarResponsaveis();
          })
          .catch((err) => {
            console.error(err);
            Swal.fire({ icon: "error", text: "Erro ao excluir responsável." });
          });
      });
    })
    .catch((err) => {
      console.error(err);
      Swal.fire({
        icon: "error",
        text: "Erro ao verificar vínculos do responsável.",
      });
    });
}

/*
  Gera um id simples com prefixo.
*/
function gerarId(prefix) {
  return (prefix || "id") + Date.now().toString(36);
}

// inicialização
document.addEventListener("DOMContentLoaded", inicializarResponsaveis);

// expor funções usadas por onclick inline
window.editarResponsavel = editarResponsavel;
window.excluirResponsavel = excluirResponsavel;

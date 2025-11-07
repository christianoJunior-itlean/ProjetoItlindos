// categorias.js
const API = "http://localhost:3000";
let categorias = [];
let responsaveis = [];
let editCatId = null;

/*
  Inicializa: carrega categorias e responsáveis (para validação de exclusão).
*/
function inicializarCategorias() {
  document
    .getElementById("btnNovaCat")
    .addEventListener("click", abrirFormNovo);
  document
    .getElementById("btnSalvarCat")
    .addEventListener("click", salvarCategoria);
  document
    .getElementById("btnCancelarCat")
    .addEventListener("click", fecharForm);

  carregarCategorias();
  fetch(API + "/responsaveis")
    .then((r) => r.json())
    .then((d) => (responsaveis = d || []))
    .catch(() => (responsaveis = []));
}

/*
  Carrega categorias do servidor e renderiza.
*/
function carregarCategorias() {
  fetch(API + "/categorias")
    .then((r) => r.json())
    .then((data) => {
      categorias = data || [];
      renderizarTabela();
    })
    .catch((err) => {
      console.error(err);
      categorias = [];
      renderizarTabela();
    });
}

/*
  Renderiza tabela de categorias.
*/
function renderizarTabela() {
  const tbody = document.getElementById("corpoCategorias");
  tbody.innerHTML = "";
  if (!categorias.length) {
    tbody.innerHTML =
      '<tr><td colspan="2" class="text-center text-muted">Nenhuma categoria.</td></tr>';
    return;
  }
  categorias.forEach((c) => {
    tbody.innerHTML += `
      <tr>
        <td>${c.categoria}</td>
        <td>
          <button class="btn btn-sm btn-outline-primary me-1" onclick="editarCategoria('${c.id}')">Editar</button>
          <button class="btn btn-sm btn-danger" onclick="excluirCategoria('${c.id}')">Excluir</button>
        </td>
      </tr>
    `;
  });
}

/*
  Abre formulário para nova categoria.
*/
function abrirFormNovo() {
  editCatId = null;
  document.getElementById("tituloFormCat").innerText = "Nova Categoria";
  document.getElementById("campoNomeCat").value = "";
  document.getElementById("formCategoria").style.display = "block";
}

/*
  Fecha o formulário de categoria.
*/
function fecharForm() {
  document.getElementById("formCategoria").style.display = "none";
  editCatId = null;
}

/*
  Valida e salva categoria (POST ou PATCH).
*/
function salvarCategoria() {
  const nome =
    document.getElementById("campoNomeCat").value &&
    document.getElementById("campoNomeCat").value.trim();
  if (!nome || nome.length < 3) {
    Swal.fire({
      icon: "warning",
      text: "Nome obrigatório e com pelo menos 3 caracteres.",
    });
    return;
  }
  const payload = { categoria: nome };
  if (editCatId) {
    fetch(API + "/categorias/" + editCatId, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then((r) => r.json())
      .then(() => {
        Swal.fire({ icon: "success", text: "Categoria atualizada." });
        fecharForm();
        carregarCategorias();
      })
      .catch((err) => {
        console.error(err);
        Swal.fire({ icon: "error", text: "Erro ao atualizar." });
      });
  } else {
    payload.id = gerarId("cat");
    fetch(API + "/categorias", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then((r) => r.json())
      .then(() => {
        Swal.fire({ icon: "success", text: "Categoria criada." });
        fecharForm();
        carregarCategorias();
      })
      .catch((err) => {
        console.error(err);
        Swal.fire({ icon: "error", text: "Erro ao criar." });
      });
  }
}

/*
  Edita categoria: carrega dados no formulário.
*/
function editarCategoria(id) {
  const c = categorias.find((x) => x.id === id);
  if (!c) return;
  editCatId = id;
  document.getElementById("tituloFormCat").innerText = "Editar Categoria";
  document.getElementById("campoNomeCat").value = c.categoria || "";
  document.getElementById("formCategoria").style.display = "block";
}

/*
  Exclui categoria, mas impede exclusão se houver responsáveis vinculados.
*/
function excluirCategoria(id) {
  const vinculados = responsaveis.filter((r) => r.categoriaId === id);
  if (vinculados.length > 0) {
    return Swal.fire({
      icon: "warning",
      text: "Não é possível excluir categoria com responsáveis vinculados.",
    });
  }
  Swal.fire({
    title: "Excluir categoria?",
    icon: "warning",
    showCancelButton: true,
  }).then((res) => {
    if (!res.isConfirmed) return;
    fetch(API + "/categorias/" + id, { method: "DELETE" })
      .then((r) => r.json())
      .then(() => {
        Swal.fire({ icon: "success", text: "Categoria excluída." });
        carregarCategorias();
      })
      .catch((err) => {
        console.error(err);
        Swal.fire({ icon: "error", text: "Erro ao excluir." });
      });
  });
}

/*
  Gera id simples com prefixo.
*/
function gerarId(prefix) {
  return (prefix || "id") + Date.now().toString(36);
}

// inicializar
document.addEventListener("DOMContentLoaded", inicializarCategorias);

// expor funções usadas por onclick inline
window.editarCategoria = editarCategoria;
window.excluirCategoria = excluirCategoria;

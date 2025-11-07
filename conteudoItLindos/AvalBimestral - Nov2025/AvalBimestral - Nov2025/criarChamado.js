// criarChamado.js
const API = "http://localhost:3000";
let categorias = [];
let responsaveis = [];

/*
  Carrega categorias e responsáveis, popula selects. Também seta listener para filtrar responsáveis por categoria.
*/
function inicializarForm() {
  fetch(API + "/categorias")
    .then((r) => r.json())
    .then((data) => {
      categorias = data || [];
      const sel = document.getElementById("campoCategoria");
      sel.innerHTML = '<option value="">Selecione uma categoria...</option>';
      categorias.forEach((c) => {
        const o = document.createElement("option");
        o.value = c.id;
        o.textContent = c.categoria;
        sel.appendChild(o);
      });
      // carregar responsáveis depois
      return fetch(API + "/responsaveis");
    })
    .then((r) => r.json())
    .then((data) => {
      responsaveis = data || [];
      preencherResponsaveis(); // preencher inicialmente (sem filtro)
    })
    .catch((err) => {
      console.error(err);
      Swal.fire({ icon: "error", text: "Erro ao carregar dados." });
    });

  document
    .getElementById("campoCategoria")
    .addEventListener("change", preencherResponsaveis);
  document
    .getElementById("btnSalvarChamado")
    .addEventListener("click", salvarChamado);
}

/*
  Preenche select de responsáveis filtrando pelo id da categoria selecionada.
*/
function preencherResponsaveis() {
  const sel = document.getElementById("campoResponsavel");
  const catSel = document.getElementById("campoCategoria").value;
  sel.innerHTML = '<option value="">Selecione um responsável...</option>';
  const lista = catSel
    ? responsaveis.filter((r) => r.categoriaId === catSel)
    : responsaveis;
  lista.forEach((r) => {
    const o = document.createElement("option");
    o.value = r.id;
    o.textContent = r.nome + " — " + r.email;
    sel.appendChild(o);
  });
}

/*
  Valida os campos do formulário:
  - título e descrição com pelo menos 3 caracteres
  - categoria e responsável devem estar selecionados
  - retorna objeto {ok: boolean, mensagem: string}
*/
function validarFormulario(titulo, descricao, categoriaId, responsavelId) {
  if (!titulo || titulo.trim().length < 3)
    return { ok: false, mensagem: "Título deve ter ao menos 3 caracteres." };
  if (!descricao || descricao.trim().length < 3)
    return { ok: false, mensagem: "Descrição deve ter ao menos 3 caracteres." };
  if (!categoriaId) return { ok: false, mensagem: "Selecione uma categoria." };
  if (!responsavelId)
    return { ok: false, mensagem: "Selecione um responsável." };
  return { ok: true };
}

/*
  Salva nova chamada: cria objeto com status "Backlog" e dataAbertura atual, faz POST.
*/
function salvarChamado() {
  const titulo = document.getElementById("campoTitulo").value;
  const descricao = document.getElementById("campoDescricao").value;
  const categoriaId = document.getElementById("campoCategoria").value;
  const responsavelId = document.getElementById("campoResponsavel").value;

  const v = validarFormulario(titulo, descricao, categoriaId, responsavelId);
  if (!v.ok) {
    Swal.fire({ icon: "warning", text: v.mensagem });
    return;
  }

  const novo = {
    id: gerarId(),
    titulo: titulo.trim(),
    descricao: descricao.trim(),
    categoria: categoriaId,
    responsavelId: responsavelId,
    dataAbertura: new Date().toISOString(),
    dataEnceramento: "",
    status: "Backlog",
  };

  fetch(API + "/chamados", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(novo),
  })
    .then((r) => r.json())
    .then(() => {
      Swal.fire({ icon: "success", text: "Chamado criado com sucesso." }).then(
        () => (window.location.href = "index.html")
      );
    })
    .catch((err) => {
      console.error(err);
      Swal.fire({ icon: "error", text: "Erro ao criar chamado." });
    });
}

/*
  Gera ID simples baseado em timestamp.
*/
function gerarId() {
  return "ch" + Date.now().toString(36);
}

document.addEventListener("DOMContentLoaded", inicializarForm);

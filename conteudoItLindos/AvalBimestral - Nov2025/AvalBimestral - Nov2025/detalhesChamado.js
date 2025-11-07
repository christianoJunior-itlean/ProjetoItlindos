// detalhesChamado.js
const API = "http://localhost:3000";
let chamado = null;

/*
  Função: lê o ID do chamado a partir da URL (via URLSearchParams)
*/
function obterIdChamado() {
  const params = new URLSearchParams(window.location.search);
  return params.get("id");
}

/*
  Função: formata data ISO para dd/mm/yyyy HH:mm
*/
function formatarDataHora(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (isNaN(d)) return iso;
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, "0");
  const mi = String(d.getMinutes()).padStart(2, "0");
  return `${dd}/${mm}/${yyyy} ${hh}:${mi}`;
}

/*
  Carrega o chamado e os dados relacionados (categoria e responsável)
*/
function carregarChamado() {
  const id = obterIdChamado();
  if (!id) {
    Swal.fire({ icon: "error", text: "Chamado não identificado." }).then(
      () => (window.location.href = "index.html")
    );
    return;
  }

  // Busca o chamado
  fetch(API + "/chamados/" + id)
    .then((r) => r.json())
    .then((dataChamado) => {
      if (!dataChamado || !dataChamado.id) {
        Swal.fire({ icon: "error", text: "Chamado não encontrado." });
        return;
      }
      chamado = dataChamado;
      // Carrega também categoria e responsável
      Promise.all([
        fetch(API + "/categorias/" + chamado.categoria).then((r) => r.json()),
        fetch(API + "/responsaveis/" + chamado.responsavelId).then((r) =>
          r.json()
        ),
      ]).then(([cat, resp]) => {
        preencherDados(chamado, cat, resp);
      });
    })
    .catch((err) => {
      console.error(err);
      Swal.fire({ icon: "error", text: "Erro ao carregar dados do chamado." });
    });
}

/*
  Preenche os campos da página com os dados do chamado.
*/
function preencherDados(ch, categoria, resp) {
  document.getElementById("detTitulo").innerText = ch.titulo || "—";
  document.getElementById("detDescricao").innerText = ch.descricao || "—";
  document.getElementById("detCategoria").innerText =
    categoria?.categoria || "—";
  document.getElementById("detResponsavel").innerText = resp?.nome || "—";
  document.getElementById("detEmailResp").innerText = resp?.email || "—";
  document.getElementById("detDataAbertura").innerText = formatarDataHora(
    ch.dataAbertura
  );
  document.getElementById("detStatus").innerHTML = formatarStatus(ch.status);
  document.getElementById("detDataEncerramento").innerText = formatarDataHora(
    ch.dataEnceramento
  );
}

/*
  Gera HTML colorido para o status atual
*/
function formatarStatus(status) {
  let cor = "secondary";
  if (status === "Backlog") cor = "warning";
  if (status === "Em andamento") cor = "primary";
  if (status === "Resolvido") cor = "success";
  if (status === "Cancelado") cor = "danger";
  return `<span class="badge bg-${cor} px-3 py-2 fs-6">${status}</span>`;
}

document.addEventListener("DOMContentLoaded", carregarChamado);

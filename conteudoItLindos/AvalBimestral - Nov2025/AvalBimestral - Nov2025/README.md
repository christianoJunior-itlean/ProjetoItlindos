# It Lindos Bimestral - Ferramenta de Chamados

Aplicação de gerenciamento de chamados desenvolvida em **JavaScript puro**, com:

- UI usando **Bootstrap 5**
- Diálogos e validações usando **SweetAlert2**
- Backend falso com **JSON Server**
- Navegação entre páginas usando **URLSearchParams** (quando aplicável)
- Inputs e selects com fundo vermelho claro e texto preto (estilo inline, sem CSS externo)
- Sem `async/await` (apenas `fetch().then()`)

## Requisitos para rodar

1. Instalar json-server (se ainda não tiver):

```bash
npm install -g json-server
```

2. Rodar no localhost, basta abrir o cmd na pasta onde se encontra o Chamados.json
   e dar o comando: npx json-server Chamados.json

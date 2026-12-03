const selectJogador = document.getElementById("select-jogador");
const formJogador = document.getElementById("form-jogador");
const nomeJogador = document.getElementById("nome-jogador");
const emailJogador = document.getElementById("email-jogador");
const mensagemJogador = document.getElementById("mensagem-jogador");
const btnEditar = document.getElementById("btn-editar-jogador");
const btnExcluir = document.getElementById("btn-excluir-jogador");
const btnRanking = document.getElementById("btn-atualizar-ranking");
const btnExportar = document.getElementById("btn-exportar-json");
let jogadores = [];
let jogadorAtual = null;
let ocupado = false;
let jogadoresBloqueados = false;

function bloquearJogadores(bloquear = jogadoresBloqueados) {
    jogadoresBloqueados = bloquear;
    const desabilitado = ocupado || jogadoresBloqueados;
    selectJogador.disabled = desabilitado;
    for (const controle of formJogador.elements) {
        controle.disabled = desabilitado;
    }
    btnEditar.disabled = desabilitado || !jogadorAtual;
    btnExcluir.disabled = desabilitado || !jogadorAtual;
    btnExportar.disabled = desabilitado || !jogadorAtual;
    btnRanking.disabled = desabilitado;
}

function adicionarLinha(corpo, valores) {
    const linha = document.createElement("tr");
    for (const valor of valores) {
        const celula = document.createElement("td");
        celula.textContent = valor;
        linha.append(celula);
    }
    corpo.append(linha);
}

async function carregarHistorico() {
    const corpo = document.getElementById("historico-partidas");
    const mensagem = document.getElementById("mensagem-historico");
    corpo.replaceChildren();
    mensagem.textContent = "Selecione um jogador para consultar o histórico.";
    if (!jogadorAtual) return;
    mensagem.textContent = "Carregando histórico...";
    try {
        const partidas = await requisicao(`/jogadores/${jogadorAtual.id}/partidas`);
        for (const partida of partidas) {
            adicionarLinha(corpo, [new Date(partida.dataHora).toLocaleString("pt-BR"),
                partida.pontos, partida.erros, `${partida.tempoTotal.toFixed(2)} s`,
                `${partida.precisao.toFixed(1)}%`]);
        }
        mensagem.textContent = partidas.length ? "" : "Nenhuma partida registrada para este jogador.";
    } catch (erro) {
        mensagem.textContent = erro.message;
    }
}

async function carregarRanking() {
    const corpo = document.getElementById("ranking-partidas");
    const mensagem = document.getElementById("mensagem-ranking");
    corpo.replaceChildren();
    mensagem.textContent = "Carregando ranking...";
    try {
        const partidas = await requisicao("/ranking");
        for (let i = 0; i < partidas.length; i++) {
            const partida = partidas[i];
            adicionarLinha(corpo, [i + 1, partida.jogadorNome, partida.pontos,
                partida.erros, `${partida.tempoTotal.toFixed(2)} s`, `${partida.precisao.toFixed(1)}%`]);
        }
        mensagem.textContent = partidas.length ? "" : "Nenhuma partida registrada no ranking.";
    } catch (erro) {
        mensagem.textContent = erro.message;
    }
}

async function selecionarJogador() {
    jogadorAtual = null;
    for (const jogador of jogadores) {
        if (jogador.id === Number(selectJogador.value)) jogadorAtual = jogador;
    }
    nomeJogador.value = jogadorAtual ? jogadorAtual.nome : "";
    emailJogador.value = jogadorAtual ? jogadorAtual.email : "";
    await carregarHistorico();
}

async function carregarJogadores(id = "") {
    jogadores = await requisicao("/jogadores");
    selectJogador.replaceChildren(new Option("Selecione um jogador", ""));
    for (const jogador of jogadores) {
        selectJogador.append(new Option(jogador.nome, jogador.id));
    }
    selectJogador.value = String(id);
    await selecionarJogador();
    await carregarRanking();
}

async function alterarJogadores(acao) {
    if (ocupado || jogadoresBloqueados) return;
    if ((acao === "editar" || acao === "excluir") && !jogadorAtual) return;
    if (acao === "excluir") {
        if (!confirm(`Excluir ${jogadorAtual.nome} e todas as suas partidas?`)) return;
    } else if (acao !== "carregar" && !formJogador.reportValidity()) {
        return;
    }
    ocupado = true;
    bloquearJogadores();
    mensagemJogador.textContent = "Aguarde...";
    try {
        let id = "";
        if (acao === "excluir") {
            await requisicao(`/jogadores/${jogadorAtual.id}`, "DELETE");
        } else if (acao !== "carregar") {
            let endpoint = "/jogadores";
            let metodo = "POST";
            if (acao === "editar") {
                endpoint += `/${jogadorAtual.id}`;
                metodo = "PUT";
            }
            const jogador = await requisicao(endpoint, metodo, {
                nome: nomeJogador.value.trim(), email: emailJogador.value.trim()
            });
            id = jogador.id;
        }
        await carregarJogadores(id);
        mensagemJogador.textContent = "Operação concluída com sucesso.";
    } catch (erro) {
        mensagemJogador.textContent = erro.message;
    } finally {
        ocupado = false;
        bloquearJogadores();
    }
}

formJogador.addEventListener("submit", function (evento) {
    evento.preventDefault();
    alterarJogadores("cadastrar");
});
btnEditar.addEventListener("click", () => alterarJogadores("editar"));
btnExcluir.addEventListener("click", () => alterarJogadores("excluir"));
document.getElementById("btn-limpar-jogador").addEventListener("click", function () {
    selectJogador.value = "";
    selectJogador.dispatchEvent(new Event("change"));
});
selectJogador.addEventListener("change", async function () {
    if (ocupado || jogadoresBloqueados) return;
    ocupado = true;
    bloquearJogadores();
    await selecionarJogador();
    ocupado = false;
    bloquearJogadores();
});
btnRanking.addEventListener("click", async function () {
    if (ocupado || jogadoresBloqueados) return;
    ocupado = true;
    bloquearJogadores();
    await carregarRanking();
    ocupado = false;
    bloquearJogadores();
});
btnExportar.addEventListener("click", function () {
    if (jogadorAtual && !ocupado && !jogadoresBloqueados) {
        window.location.href = `/api/jogadores/${jogadorAtual.id}/partidas/exportar`;
    }
});
alterarJogadores("carregar");

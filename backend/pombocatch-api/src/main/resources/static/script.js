const alvo = document.getElementById("alvo");
const caixa = document.getElementById("caixa");
const placar = document.getElementById("placar");
const placarErros = document.getElementById("placar-erros");
const tempoTela = document.getElementById("tempo-tela");
const resultado = document.getElementById("resultado");
const mensagemPartida = document.getElementById("mensagem-partida");
let pontos = 0;
let erros = 0;
let rodando = false;
let salvando = false;
let jogadorPartida = null;
let errouRodada = false;
let inicio = 0;
let tempo = 0;
let movimento;
let cronometro;
placar.textContent = "Pontos: 0 / 10";

function moverPombo(porTempo = false) {
    if (porTempo && !errouRodada) {
        erros++;
        placarErros.textContent = `Erros: ${erros}`;
    }
    errouRodada = false;
    alvo.style.left = `${Math.random() * Math.max(0, caixa.clientWidth - alvo.offsetWidth)}px`;
    alvo.style.top = `${Math.random() * Math.max(0, caixa.clientHeight - alvo.offsetHeight)}px`;
    clearInterval(movimento);
    movimento = setInterval(() => moverPombo(true), 1000);
}

function iniciar() {
    if (ocupado || salvando || rodando) return;
    if (!jogadorAtual) {
        mensagemPartida.textContent = "Selecione um jogador antes de iniciar.";
        selectJogador.focus();
        return;
    }
    if (pontos === 10) resetar();
    jogadorPartida = jogadorAtual.id;
    bloquearJogadores(true);
    mensagemPartida.textContent = "";
    inicio = Date.now();
    rodando = true;
    caixa.style.display = "block";
    alvo.style.display = "block";
    resultado.style.display = "none";
    moverPombo();
    cronometro = setInterval(function () {
        tempoTela.textContent = `Tempo: ${((tempo + Date.now() - inicio) / 1000).toFixed(1)}s`;
    }, 100);
}

function pausar() {
    if (rodando) tempo += Date.now() - inicio;
    rodando = false;
    clearInterval(movimento);
    clearInterval(cronometro);
    alvo.style.display = "none";
    tempoTela.textContent = `Tempo: ${(tempo / 1000).toFixed(1)}s`;
}

function resetar() {
    if (salvando) return;
    pausar();
    pontos = 0;
    erros = 0;
    tempo = 0;
    jogadorPartida = null;
    bloquearJogadores(false);
    placar.textContent = "Pontos: 0 / 10";
    placarErros.textContent = "Erros: 0";
    tempoTela.textContent = "Tempo: 0.0s";
    mensagemPartida.textContent = "";
    resultado.style.display = "none";
    caixa.style.display = "block";
}

async function finalizarJogo() {
    // pausar antes do envio impede registrar a mesma conclusão de novo
    if (!rodando || pontos !== 10) return;
    pausar();
    salvando = true;
    caixa.style.display = "none";
    resultado.style.display = "block";
    document.getElementById("res-tempo").textContent = `Tempo Total: ${(tempo / 1000).toFixed(2)}s`;
    document.getElementById("res-erros").textContent = `Total de Erros: ${erros}`;
    const precisao = document.getElementById("res-precisao");
    precisao.textContent = "Precisão: aguardando o servidor...";
    mensagemPartida.textContent = "Salvando resultado...";
    try {
        const partida = await requisicao(`/jogadores/${jogadorPartida}/partidas`, "POST", {
            pontos, erros, tempoTotal: tempo / 1000
        });
        precisao.textContent = `Precisão: ${partida.precisao.toFixed(1)}%`;
        mensagemPartida.textContent = "Resultado salvo com sucesso.";
        await carregarHistorico();
        await carregarRanking();
    } catch (erro) {
        precisao.textContent = "Precisão: indisponível";
        mensagemPartida.textContent = `Não foi possível confirmar o salvamento: ${erro.message}`;
    } finally {
        salvando = false;
        bloquearJogadores(false);
    }
}

alvo.addEventListener("click", function (evento) {
    evento.stopPropagation();
    if (!rodando) return;
    pontos++;
    placar.textContent = `Pontos: ${pontos} / 10`;
    if (pontos === 10) finalizarJogo();
    else moverPombo();
});
caixa.addEventListener("click", function () {
    if (!rodando || errouRodada) return;
    erros++;
    errouRodada = true;
    placarErros.textContent = `Erros: ${erros}`;
});
document.getElementById("btn-start").addEventListener("click", iniciar);
document.getElementById("btn-pause").addEventListener("click", pausar);
document.getElementById("btn-reset").addEventListener("click", resetar);
document.addEventListener("keydown", function (evento) {
    if (evento.repeat || evento.target.closest("input, textarea, select, button, a, [role='button'], [contenteditable]")) return;
    if (evento.code === "Space") {
        evento.preventDefault();
        if (rodando) pausar();
        else iniciar();
    }
    if (evento.key.toLowerCase() === "r") resetar();
});
alvo.addEventListener("keydown", function (evento) {
    if (evento.code === "Space" || evento.code === "Enter") {
        evento.preventDefault();
        alvo.click();
    }
});

const CONFIGURACAO_API = {
    url: "https://pt.wikipedia.org/w/api.php",
    limite: 12,
    filtro: 'deepcategory:Aves hastemplate:"Info/Taxonomia"'
};
const estadoBusca = { carregando: false, resultados: [] };
const formularioAves = document.getElementById("form-pesquisa-aves");
const campoPesquisaAves = document.getElementById("campo-pesquisa-aves");
const botaoPesquisarAves = document.getElementById("btn-pesquisar-aves");
const mensagemBusca = document.getElementById("mensagem-busca");
const listaAves = document.getElementById("lista-aves");

class Ave {
    constructor(pagina) {
        this.titulo = pagina.title;
        this.descricao = pagina.extract || "Descrição indisponível.";
        this.imagem = pagina.thumbnail;
    }

    criarCartao() {
        const cartao = document.createElement("article");
        cartao.className = "cartao-ave";
        if (this.imagem) {
            const imagem = document.createElement("img");
            imagem.src = this.imagem.source;
            imagem.alt = this.titulo;
            imagem.loading = "lazy";
            imagem.addEventListener("error", () => imagem.remove());
            cartao.append(imagem);
        }
        const conteudo = document.createElement("div");
        conteudo.className = "conteudo-cartao-ave";
        const titulo = document.createElement("h3");
        titulo.textContent = this.titulo;
        const descricao = document.createElement("p");
        descricao.textContent = this.descricao;
        const link = document.createElement("a");
        link.href = `https://pt.wikipedia.org/wiki/${encodeURIComponent(this.titulo)}`;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "Ler artigo na Wikipédia";
        conteudo.append(titulo, descricao, link);
        cartao.append(conteudo);
        return cartao;
    }
}

async function pesquisarAves(termo) {
    if (estadoBusca.carregando) return;
    estadoBusca.carregando = true;
    estadoBusca.resultados = [];
    botaoPesquisarAves.disabled = true;
    listaAves.replaceChildren();
    mensagemBusca.textContent = "Pesquisando aves...";
    try {
        // título + taxonomia evitam menções soltas; imagens e resumos vêm na mesma consulta
        const parametros = new URLSearchParams({
            action: "query", format: "json", formatversion: "2", origin: "*",
            generator: "search", gsrnamespace: "0",
            gsrsearch: `intitle:"${termo.replace(/["\\]/g, " ")}" ${CONFIGURACAO_API.filtro}`,
            gsrlimit: CONFIGURACAO_API.limite, prop: "pageimages|extracts",
            piprop: "thumbnail", pithumbsize: "800", exintro: "1",
            explaintext: "1", exsentences: "2", exlimit: "max"
        });
        const resposta = await fetch(`${CONFIGURACAO_API.url}?${parametros}`);
        if (!resposta.ok) throw new Error("Falha ao consultar a Wikipédia.");
        const dados = await resposta.json();
        if (dados.error) throw new Error("A Wikipédia não conseguiu executar a busca.");
        if (dados.query) {
            const paginas = dados.query.pages;
            paginas.sort((a, b) => a.index - b.index);
            for (const pagina of paginas) {
                const ave = new Ave(pagina);
                estadoBusca.resultados.push(ave);
                listaAves.append(ave.criarCartao());
            }
        }
        mensagemBusca.textContent = estadoBusca.resultados.length
            ? `${estadoBusca.resultados.length} resultado(s) sobre aves.`
            : "Nenhuma ave encontrada. Tente outro nome.";
    } catch (erro) {
        mensagemBusca.textContent = "Não foi possível consultar a Wikipédia. Verifique a conexão e tente novamente.";
    } finally {
        estadoBusca.carregando = false;
        botaoPesquisarAves.disabled = false;
    }
}

formularioAves.addEventListener("submit", function (evento) {
    evento.preventDefault();
    const termo = campoPesquisaAves.value.trim();
    if (termo) pesquisarAves(termo);
    else mensagemBusca.textContent = "Digite o nome de uma ave.";
});

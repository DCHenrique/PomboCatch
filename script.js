const metaPontos = 10;

const alvo = document.getElementById("alvo");
const caixa = document.getElementById("caixa");
const placar = document.getElementById("placar");
const placarErros = document.getElementById("placar-erros");
const tempoTela = document.getElementById("tempo-tela");
const divResultado = document.getElementById("resultado");

const resTempo = document.getElementById("res-tempo");
const resErros = document.getElementById("res-erros");
const resPrecisao = document.getElementById("res-precisao");

let pontos = 0;
let erros = 0;
let tempoMovimento;
let tempoCronometro;
let jogoRodando = false;
let jaErrouNessaRodada = false;
let horaInicio = 0;

placar.innerText = `Pontos: 0 / ${metaPontos}`;

function moverBolinha(foiPorTempo) {
    if (foiPorTempo === true && jaErrouNessaRodada === false) {
        erros++;
        placarErros.innerText = `Erros: ${erros}`;
        brilharCaixa();
    }

    jaErrouNessaRodada = false;

    const x = Math.floor(Math.random() * 250);
    const y = Math.floor(Math.random() * 250);

    alvo.style.left = `${x}px`;
    alvo.style.top = `${y}px`;
}

function brilharCaixa() {
    caixa.style.boxShadow = "0px 0px 15px rgba(255, 0, 0, 0.5)";

    setTimeout(function () {
        caixa.style.boxShadow = "none";
    }, 200);
}

function atualizarCronometro() {
    const tempoAtual = (Date.now() - horaInicio) / 1000;
    tempoTela.innerText = `Tempo: ${tempoAtual.toFixed(1)}s`;
}

function finalizarJogo() {
    pausar();
    caixa.style.display = "none";
    divResultado.style.display = "block";

    const tempoTotal = (Date.now() - horaInicio) / 1000;
    const totalCliques = pontos + erros;
    let precisao = 0;

    if (totalCliques > 0) {
        precisao = (pontos / totalCliques) * 100;
    }

    resTempo.innerText = `Tempo Total: ${tempoTotal.toFixed(2)}s`;
    resErros.innerText = `Total de Erros: ${erros}`;
    resPrecisao.innerText = `Precisão: ${precisao.toFixed(1)}%`;
}

function iniciar() {
    if (pontos >= metaPontos) {
        resetar();
    }

    if (!jogoRodando) {
        jogoRodando = true;

        if (pontos === 0 && erros === 0) {
            horaInicio = Date.now();
        } else {
            horaInicio =
                Date.now() -
                parseFloat(
                    tempoTela.innerText.replace("Tempo: ", "").replace("s", "")
                ) * 1000;
        }

        alvo.style.display = "block";
        caixa.style.display = "block";
        divResultado.style.display = "none";

        moverBolinha(false);

        tempoMovimento = setInterval(function () {
            moverBolinha(true);
        }, 1000);

        tempoCronometro = setInterval(atualizarCronometro, 100);
    }
}

function pausar() {
    jogoRodando = false;
    clearInterval(tempoMovimento);
    clearInterval(tempoCronometro);
    alvo.style.display = "none";
}

function resetar() {
    pausar();
    pontos = 0;
    erros = 0;

    placar.innerText = `Pontos: 0 / ${metaPontos}`;
    placarErros.innerText = "Erros: 0";
    tempoTela.innerText = "Tempo: 0.0s";

    caixa.style.boxShadow = "none";
    caixa.style.display = "block";
    divResultado.style.display = "none";
}

alvo.addEventListener("click", function (event) {
    event.stopPropagation();

    if (jogoRodando) {
        pontos++;
        placar.innerText = `Pontos: ${pontos} / ${metaPontos}`;

        if (pontos >= metaPontos) {
            finalizarJogo();
            return;
        }

        clearInterval(tempoMovimento);
        moverBolinha(false);

        tempoMovimento = setInterval(function () {
            moverBolinha(true);
        }, 1000);
    }
});

caixa.addEventListener("click", function () {
    if (jogoRodando && jaErrouNessaRodada === false) {
        erros++;
        placarErros.innerText = `Erros: ${erros}`;
        brilharCaixa();
        jaErrouNessaRodada = true;
    }
});

document.getElementById("btn-start").addEventListener("click", iniciar);
document.getElementById("btn-pause").addEventListener("click", pausar);
document.getElementById("btn-reset").addEventListener("click", resetar);

document.addEventListener("keydown", function (event) {
    // evita ativar os atalhos ao usar campos e controles
    const elementoAtivo = event.target;
    const estaEmElementoInterativo = elementoAtivo instanceof HTMLElement && (
        elementoAtivo.matches(
            "input, textarea, select, button, a, [role='button'], [contenteditable='true']"
        ) || elementoAtivo.isContentEditable
    );

    if (estaEmElementoInterativo || event.repeat) {
        return;
    }

    if (event.code === "Space") {
        event.preventDefault();

        if (jogoRodando) {
            pausar();
        } else {
            iniciar();
        }
    }

    if (event.key === "r" || event.key === "R") {
        resetar();
    }
});

alvo.addEventListener("keydown", function (event) {
    if (event.code === "Space" || event.code === "Enter") {
        event.preventDefault();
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

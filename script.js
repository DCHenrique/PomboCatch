// =========================================================
// PARTE 1 — JOGO POMBOCATCH (código original)
// =========================================================

const metaPontos = 10;

let alvo = document.getElementById("alvo");
let caixa = document.getElementById("caixa");
let placar = document.getElementById("placar");
let placarErros = document.getElementById("placar-erros");
let tempoTela = document.getElementById("tempo-tela");
let divResultado = document.getElementById("resultado");

let resTempo = document.getElementById("res-tempo");
let resErros = document.getElementById("res-erros");
let resPrecisao = document.getElementById("res-precisao");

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

    let x = Math.floor(Math.random() * 250);
    let y = Math.floor(Math.random() * 250);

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
    let tempoAtual = (Date.now() - horaInicio) / 1000;
    tempoTela.innerText = `Tempo: ${tempoAtual.toFixed(1)}s`;
}

function finalizarJogo() {
    pausar();
    caixa.style.display = "none";
    divResultado.style.display = "block";

    let tempoTotal = (Date.now() - horaInicio) / 1000;
    let totalCliques = pontos + erros;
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
    // Não captura atalhos enquanto o usuário estiver digitando ou usando controles.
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

// Permite acertar o pombo também pelo teclado quando ele estiver focado.
alvo.addEventListener("keydown", function (event) {
    if (event.code === "Space" || event.code === "Enter") {
        event.preventDefault();
        alvo.click();
    }
});


// =========================================================
// PARTE 2 — PESQUISA DE AVES COM A API DA WIKIPÉDIA
// Esta parte foi adicionada para o trabalho de DFE3.
// =========================================================

// OBJETO LITERAL 1: reúne as configurações das APIs utilizadas.
const CONFIGURACAO_API = {
    urlPesquisa: "https://pt.wikipedia.org/w/rest.php/v1/search/page",
    urlDetalhes: "https://pt.wikipedia.org/w/api.php",
    limiteResultados: 12,
    tamanhoMiniatura: 800,
    filtroCategoria: "deepcategory:Aves"
};

// OBJETO LITERAL 2: guarda o estado atual da pesquisa.
const estadoBusca = {
    carregando: false,
    termoAtual: "",
    resultados: [],
    erro: null
};

// Referências aos elementos HTML da seção de pesquisa.
const formularioAves = document.getElementById("form-pesquisa-aves");
const campoPesquisaAves = document.getElementById("campo-pesquisa-aves");
const botaoPesquisarAves = document.getElementById("btn-pesquisar-aves");
const mensagemBusca = document.getElementById("mensagem-busca");
const listaAves = document.getElementById("lista-aves");

// CLASSE: representa uma ave retornada pela API.
class Ave {
    constructor(dados, dadosComplementares = {}) {
        this.id = dados.id;
        this.titulo = dados.title;
        this.chave = dados.key;
        this.descricao = dadosComplementares.extract ||
            "Não há uma descrição disponível para este artigo.";

        // Usa a imagem ampliada da Action API, em vez da miniatura de 60 px da busca.
        this.imagem = dadosComplementares.thumbnail
            ? dadosComplementares.thumbnail.source
            : null;
    }

    // Método da classe: cria o endereço do artigo correspondente na Wikipédia.
    obterLinkWikipedia() {
        return `https://pt.wikipedia.org/wiki/${encodeURIComponent(this.chave)}`;
    }

    // Método da classe: cria o cartão HTML que representa esta ave.
    criarCartao() {
        const cartao = document.createElement("article");
        cartao.classList.add("cartao-ave");

        if (this.imagem) {
            const imagem = document.createElement("img");
            imagem.src = this.imagem;
            imagem.alt = `Imagem de ${this.titulo}`;
            imagem.loading = "lazy";
            imagem.decoding = "async";

            // Se a imagem não carregar, removemos somente a imagem quebrada.
            imagem.addEventListener("error", function () {
                imagem.remove();
            }, { once: true });

            cartao.append(imagem);
        }

        const conteudo = document.createElement("div");
        conteudo.classList.add("conteudo-cartao-ave");

        const titulo = document.createElement("h3");
        titulo.textContent = this.titulo;

        const descricao = document.createElement("p");
        descricao.textContent = this.descricao;

        const link = document.createElement("a");
        link.href = this.obterLinkWikipedia();
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "Ler artigo na Wikipédia";

        conteudo.append(titulo, descricao, link);
        cartao.append(conteudo);

        return cartao;
    }
}

// Atualiza a mensagem de carregamento, sucesso, erro ou ausência de resultados.
function mostrarMensagemBusca(texto, tipo = "") {
    mensagemBusca.textContent = texto;
    mensagemBusca.className = "mensagem-busca";

    if (tipo) {
        mensagemBusca.classList.add(tipo);
    }
}

// Consulta a Action API para obter imagens maiores e um resumo simples dos artigos.
// A busca principal continua sendo feita pela Wikimedia REST API.
async function buscarDadosComplementares(paginas) {
    if (paginas.length === 0) {
        return {};
    }

    const parametros = new URLSearchParams({
        action: "query",
        format: "json",
        origin: "*",
        pageids: paginas.map(function (pagina) {
            return pagina.id;
        }).join("|"),
        prop: "pageimages|extracts",
        piprop: "thumbnail",
        pithumbsize: String(CONFIGURACAO_API.tamanhoMiniatura),
        exintro: "1",
        explaintext: "1",
        exsentences: "2"
    });

    const url = `${CONFIGURACAO_API.urlDetalhes}?${parametros.toString()}`;
    const resposta = await fetch(url);

    if (!resposta.ok) {
        throw new Error(`Não foi possível obter as imagens em alta resolução (HTTP ${resposta.status}).`);
    }

    const dados = await resposta.json();

    console.log("SEGUNDA API - DADOS COMPLEMENTARES");
    console.log(dados);
    console.log(dados.query.pages);

    return dados.query && dados.query.pages ? dados.query.pages : {};


}

// A busca por categoria ainda pode encontrar artigos que apenas mencionam aves.
// Este filtro remove casos claramente não relacionados, como filmes, personagens e mitologia.
function resultadoPareceSerSobreAve(pagina, dadosComplementares) {
    const texto = [
        pagina.title,
        pagina.description || "",
        dadosComplementares.extract || ""
    ].join(" ").toLocaleLowerCase("pt-BR");

    const assuntosNaoRelacionados = /\b(desambigua[cç][ãa]o|divindade|mitologia|filme|personagem|ator|atriz|cantor|cantora|[áa]lbum|banda|can[cç][ãa]o|romance|livro|jogo eletr[oô]nico|cidade|munic[ií]pio|empresa|marca)\b/i;

    return !assuntosNaoRelacionados.test(texto);
}

// FUNÇÃO ASSÍNCRONA: consulta a API e utiliza os dados recebidos na página.
async function pesquisarAves(termo) {
    estadoBusca.carregando = true;
    estadoBusca.termoAtual = termo;
    estadoBusca.resultados = [];
    estadoBusca.erro = null;

    botaoPesquisarAves.disabled = true;
    listaAves.replaceChildren();
    mostrarMensagemBusca(`Pesquisando aves relacionadas a "${termo}"...`, "carregando");

    try {
        // A busca fica restrita à categoria Aves e suas subcategorias.
        const parametros = new URLSearchParams({
            q: `${termo} ${CONFIGURACAO_API.filtroCategoria}`,
            limit: String(CONFIGURACAO_API.limiteResultados)
        });

        const url = `${CONFIGURACAO_API.urlPesquisa}?${parametros.toString()}`;
        const resposta = await fetch(url);

        // fetch não lança erro automaticamente para respostas HTTP 404 ou 500.
        if (!resposta.ok) {
            throw new Error(`A API respondeu com o status HTTP ${resposta.status}.`);
        }

        const dados = await resposta.json();

        console.log("PRIMEIRA API - PESQUISA");
        console.log(dados);
        console.log(dados.pages);

        if (!Array.isArray(dados.pages)) {
            throw new Error("A resposta da API veio em um formato inesperado.");
        }

        if (dados.pages.length === 0) {
            mostrarMensagemBusca(
                `Nenhum artigo de ave encontrado para "${termo}". Tente outro nome.`,
                "sem-resultados"
            );
            return;
        }

        // Segunda consulta: obtém imagens de até 800 px para evitar miniaturas pixeladas.
        const dadosComplementares = await buscarDadosComplementares(dados.pages);

        // Remove artigos claramente fora do assunto e transforma os demais em objetos Ave.
        const paginasRelevantes = dados.pages.filter(function (pagina) {
            const complemento = dadosComplementares[String(pagina.id)] || {};
            return resultadoPareceSerSobreAve(pagina, complemento);
        });

        estadoBusca.resultados = paginasRelevantes.map(function (pagina) {
            const complemento = dadosComplementares[String(pagina.id)] || {};
            return new Ave(pagina, complemento);
        });

        if (estadoBusca.resultados.length === 0) {
            mostrarMensagemBusca(
                `Não encontramos artigos sobre aves para "${termo}". Tente o nome de uma espécie, como pombo ou arara.`,
                "sem-resultados"
            );
            return;
        }

        // Cria os cartões dinamicamente e os adiciona ao DOM.
        const cartoes = estadoBusca.resultados.map(function (ave) {
            return ave.criarCartao();
        });

        listaAves.append(...cartoes);

        const quantidade = estadoBusca.resultados.length;
        mostrarMensagemBusca(
            `${quantidade} resultado(s) relacionado(s) a aves para "${termo}".`,
            "sucesso"
        );
    } catch (erro) {
        console.error("Erro ao pesquisar aves:", erro);
        estadoBusca.erro = erro.message;
        mostrarMensagemBusca(
            "Não foi possível consultar a Wikipédia. Verifique sua conexão e tente novamente.",
            "erro"
        );
    } finally {
        estadoBusca.carregando = false;
        botaoPesquisarAves.disabled = false;
    }
}

// EVENTO: quando o formulário é enviado, iniciamos a pesquisa.
formularioAves.addEventListener("submit", async function (event) {
    event.preventDefault();

    const termo = campoPesquisaAves.value.trim();

    if (termo.length === 0) {
        mostrarMensagemBusca("Digite o nome de uma ave antes de pesquisar.", "erro");
        campoPesquisaAves.focus();
        return;
    }

    await pesquisarAves(termo);
});

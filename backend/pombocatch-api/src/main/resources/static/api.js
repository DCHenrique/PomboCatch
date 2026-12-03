async function requisicao(endpoint, metodo = "GET", dados = null) {
    const opcoes = { method: metodo };
    if (dados !== null) {
        opcoes.headers = { "Content-Type": "application/json" };
        opcoes.body = JSON.stringify(dados);
    }
    let resposta;
    try {
        resposta = await fetch("/api" + endpoint, opcoes);
    } catch (erro) {
        throw new Error("Não foi possível conectar ao servidor.");
    }
    if (!resposta.ok) {
        const erro = await resposta.json().catch(() => ({}));
        throw new Error(erro.detail || "Não foi possível concluir a operação.");
    }
    if (resposta.status === 204) return null;
    return resposta.json();
}

# PomboCatch — Jogo de Reflexos

**Integrante:** Henrique Dannenberg Cardoso

## Objetivo

O PomboCatch é uma aplicação web que reúne um jogo de reflexos e uma seção complementar para pesquisar aves. No jogo, o usuário tenta clicar no pombo antes que ele mude de posição. Na seção "Conheça as aves", é possível pesquisar termos como pombo, arara e sabiá e visualizar artigos encontrados na Wikipédia.

## API utilizada

**API:** Wikimedia API — Wikipédia em português.

**Documentação:**
- Wikimedia REST API: https://www.mediawiki.org/wiki/API:REST_API/Reference
- MediaWiki Action API: https://www.mediawiki.org/wiki/API:Query

**Endpoint de pesquisa:**

```text
https://pt.wikipedia.org/w/rest.php/v1/search/page?q=pombo%20deepcategory%3AAves&limit=12
```

A pesquisa utiliza `deepcategory:Aves` para restringir os resultados à categoria de aves e suas subcategorias. A aplicação também consulta a Action API do MediaWiki para obter miniaturas maiores (até 800 pixels) e um pequeno resumo dos artigos. Isso evita ampliar as miniaturas pequenas entregues pelo endpoint de pesquisa.

## Como executar

1. Baixe ou clone o projeto, mantendo `index.html`, `style.css`, `script.js` e `alvo.png` na mesma pasta.
2. Abra a pasta no Visual Studio Code.
3. Execute `index.html` com a extensão Live Server. Também é possível iniciar um servidor local executando `python -m http.server 8000` no terminal, dentro da pasta, e acessar `http://localhost:8000`.
4. Para testar a consulta, digite o nome de uma ave na seção "Conheça as aves" e clique em **Pesquisar**.

A pesquisa depende de conexão com a internet. O jogo original funciona independentemente da consulta à Wikipédia. O filtro reduz resultados fora do tema, embora artigos que mencionem aves ainda possam aparecer em alguns casos; por isso, a aplicação também remove resultados claramente associados a filmes, personagens, mitologia e outros assuntos não relacionados.

## Onde estão os requisitos da disciplina

| Requisito | Localização | Como foi aplicado |
|---|---|---|
| HTML semântico | `index.html`, linhas 11–77 | Uso de `header`, `main`, `section`, `form` e `footer`. |
| Objetos literais | `script.js`, linhas 204–219 | `CONFIGURACAO_API` guarda configurações; `estadoBusca` guarda o estado da pesquisa. |
| Classe e método | `script.js`, linhas 229–289 | A classe `Ave` representa cada resultado e possui os métodos `obterLinkWikipedia()` e `criarCartao()`. |
| Manipulação do DOM | `script.js`, linhas 221–226 e 249–287 | Seleção de elementos, criação de `article`, `h3`, `p`, `img` e `a`, inserção com `append()` e remoção com `remove()`. |
| Eventos | `script.js`, linhas 435–448 | O evento `submit` captura o envio do formulário. O jogo também possui eventos de clique e teclado na primeira parte do arquivo. |
| API pública e `fetch()` | `script.js`, linhas 303–332 e 349–433 | A primeira consulta pesquisa artigos de aves; a segunda obtém imagens maiores e resumos. Os dados são transformados em objetos `Ave`. |
| Assincronismo | `script.js`, funções `buscarDadosComplementares()` e `pesquisarAves()` | Uso de `async` e `await` nas consultas e na leitura das respostas JSON. |
| Tratamento de erros e feedback | `script.js`, linhas 349–433 | Exibição de carregamento, verificação de respostas HTTP, `try/catch/finally`, mensagem de erro e mensagem de ausência de resultados. |
| Filtro de resultados | `script.js`, linhas 334–346 e 360–395 | Restringe a pesquisa à categoria de aves e remove resultados claramente relacionados a assuntos não pertinentes. |
| Imagens em melhor resolução | `script.js`, linhas 301–332 | Consulta a Action API com `pithumbsize=800` para buscar miniaturas maiores. |
| Atalhos de teclado | `script.js`, linhas 162–196 | Os atalhos Espaço e R não são executados enquanto o foco estiver em campos ou controles interativos. |
| CSS responsivo | `style.css`, regra `@media (max-width: 560px)` | Ajustes para telas menores. |
| Separação de arquivos | Pasta do projeto | HTML, CSS e JavaScript ficam em arquivos separados. |

## Observações

- Os resultados são artigos da Wikipédia relacionados ao termo pesquisado; a busca não garante que todos os resultados sejam espécies de aves.
- Nem todos os artigos possuem imagem ou descrição. Quando não há descrição, a aplicação mostra uma mensagem alternativa; quando a imagem não carrega, ela é removida do cartão.
- O link de cada cartão abre o artigo correspondente na Wikipédia.

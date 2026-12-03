# PomboCatch

**Integrante:** Henrique Dannenberg Cardoso — TSI / IFSUL — DFE3 e DB2

## Objetivo e tecnologias

Jogo de reflexos em que o jogador precisa acertar o pombo 10 vezes. O projeto também permite pesquisar aves na Wikipédia e guardar resultados em MariaDB.

Tecnologias: HTML, CSS, JavaScript, Java 21, Spring Boot, Spring Data JPA e MariaDB. Sem frameworks no front-end e sem dependências adicionais para o debloat.

## Executar

1. Inicie o MariaDB. Se o banco ainda não existir, execute:
   ```sql
   CREATE DATABASE IF NOT EXISTS pombocatch CHARACTER SET utf8mb4;
   ```
2. Abra `backend/pombocatch-api/pom.xml` no IntelliJ, selecione o **JDK 21** e aguarde as dependências Maven.
3. Na configuração de execução de `PombocatchApiApplication`, informe as variáveis de ambiente conforme o computador:

   | Variável | Padrão |
   |---|---|
   | `DB_URL` | `jdbc:mysql://localhost:3306/pombocatch` |
   | `DB_USERNAME` | `root` |
   | `DB_PASSWORD` | senha vazia |

   O driver MySQL existente foi mantido para conectar ao MariaDB atual. Não coloque senhas pessoais nos arquivos do projeto.
4. Execute `PombocatchApiApplication` e abra **http://localhost:8080**. Se houver uma execução anterior usando a porta, encerre-a antes de iniciar a nova.

O Spring Boot serve o front-end de `src/main/resources/static/` e a API na mesma origem. Não precisa de outro servidor. O Hibernate mantém `ddl-auto=update`; não há recriação automática do banco. Para executar pelo terminal do back-end: `.\mvnw.cmd spring-boot:run` no Windows ou `./mvnw spring-boot:run` no Linux/macOS. A primeira execução do Maven precisa de internet.

A raiz mantém `index.html`, `style.css`, `script.js` e `alvo.png` da versão **independente de DFE3**, publicada no GitHub Pages. Ela não depende do Java nem do banco. A versão integrada fica somente em `static/`.

## Funcionalidades e organização

- Cadastro, listagem, edição, seleção e exclusão de jogadores
- Partida com pontos, erros, cronômetro, pausa e reinício; Espaço inicia/pausa e R reinicia, respeitando o foco em campos e controles
- Salvamento automático ao atingir 10 pontos; partidas incompletas não são salvas e cada conclusão faz uma única tentativa de envio
- Histórico do jogador, ranking da melhor partida de cada jogador e download do histórico em `partidas.json`
- Pesquisa em português com imagens, descrições e links para a Wikipédia

São **7 arquivos Java principais**: aplicação, 2 controllers, 2 entidades e 2 repositories. Os controllers validam os dados e acessam os repositories diretamente. Pequenos records dentro dos controllers delimitam os campos recebidos e os resultados das partidas.

No front-end integrado, `api.js` contém somente `requisicao`, `jogadores.js` cuida do cadastro e das tabelas e `script.js` contém o jogo e a pesquisa de aves. Os controles de jogadores e atualização manual das tabelas são bloqueados durante operações e partidas, inclusive na pausa; isso evita trocas de jogador e consultas sobrepostas sem contadores de requisições.

### Entidades e regras

`Jogador` possui nome, e-mail e data de cadastro. `Partida` possui data, pontos, erros, tempo e precisão. O relacionamento é **1 jogador para N partidas**, com chave estrangeira em `partidas`. `CascadeType.REMOVE` exclui as partidas junto com o jogador, dentro de uma transação. O banco existente e seus nomes de tabelas e campos foram preservados.

O back-end exige nome e e-mail, limita seus tamanhos e recusa e-mails duplicados. Só aceita partidas com exatamente 10 pontos, erros não negativos e tempo finito maior que zero. Calcula `pontos * 100.0 / (pontos + erros)`. IDs, datas, relacionamentos e precisão não são copiados da requisição. A coleção de partidas do jogador não é serializada; o resultado das partidas é montado durante a transação, mantendo `open-in-view=false`.

O ranking ordena por maior precisão, menor tempo e ID da partida como desempate final. Um conjunto de IDs permite incluir somente a primeira (melhor) partida de cada jogador. Erros de validação usam HTTP 400, e-mail duplicado 409 e jogador inexistente 404; a interface lê `detail` da resposta nativa do Spring, sem stack traces ou detalhes do banco.

### Endpoints

| Método | Caminho após `/api` | Uso |
|---|---|---|
| GET / POST | `/jogadores` | listar / cadastrar |
| PUT / DELETE | `/jogadores/{id}` | editar / excluir com partidas |
| GET / POST | `/jogadores/{id}/partidas` | histórico / registrar conclusão |
| GET | `/ranking` | melhor partida de cada jogador |
| GET | `/jogadores/{id}/partidas/exportar` | baixar JSON |

### API pública

A pesquisa usa a **MediaWiki Action API da Wikipédia em português**, pública e gratuita: `https://pt.wikipedia.org/w/api.php`. Uma consulta com `generator=search` e `prop=pageimages|extracts` busca resultados, imagens e resumos. A busca combina `intitle:"termo"`, `deepcategory:Aves` e `hastemplate:"Info/Taxonomia"` no espaço principal: exige correspondência no título (incluindo redirecionamentos indexados), categoria de aves e infocaixa taxonômica. `Info/Taxonomia` também é usada por outros seres vivos, por isso é combinada com a categoria. São exibidos até 12 resultados, sem completar a lista com uma busca mais ampla. A consulta depende de internet.

Documentação: [busca](https://www.mediawiki.org/wiki/API:Search), [geradores](https://www.mediawiki.org/wiki/API:Query#Generators), [imagens](https://www.mediawiki.org/wiki/Extension:PageImages), [resumos](https://www.mediawiki.org/wiki/Extension:TextExtracts).

## Localização dos requisitos

Os caminhos abaixo são relativos a `backend/pombocatch-api/`, salvo a versão independente na raiz.

| Disciplina | Requisito | Implementação |
|---|---|---|
| DFE3 | HTML semântico | `static/index.html`: `header`, `main`, `section`, formulários, tabelas e `footer` |
| DFE3 | CSS organizado e responsivo | `static/style.css`: grid dos cartões, tabela com rolagem e `@media` |
| DFE3 | dois objetos literais efetivos | `static/script.js`: `CONFIGURACAO_API` configura a requisição; `estadoBusca` controla carregamento e guarda as aves |
| DFE3 | classe e método utilizado | `static/script.js`: `Ave` e `criarCartao`, chamados em `pesquisarAves` |
| DFE3 | selecionar e alterar DOM | `static/script.js`: referências aos elementos e atualização de placar e mensagens |
| DFE3 | criar e remover DOM | `Ave.criarCartao`, `listaAves.replaceChildren` e remoção de imagens que falham |
| DFE3 | eventos funcionais | `static/script.js`: cliques, teclado e envio de `formularioAves`; `static/jogadores.js`: formulários e botões |
| DFE3 | API pública com fetch, async/await e try/catch | `static/script.js`: `pesquisarAves` |
| DFE3 | carregamento, erro e ausência de resultados | `pesquisarAves`, `carregarHistorico` e `carregarRanking` |
| DFE3 | HTML, CSS e JS separados | `src/main/resources/static/`; a raiz também mantém a entrega independente |
| DFE3 | documentação | este README: objetivo, integrante, API, execução e localização dos requisitos |
| DB2 | entidades e relacionamento 1:N | `entity/Jogador.java` e `entity/Partida.java` |
| DB2 | persistência real em MariaDB / JPA | `repository/`, anotações das entidades e `application.properties` |
| DB2 | CRUD e validação de jogadores | `controller/JogadorController.java`: `listar`, `cadastrar`, `atualizar`, `excluir` e `salvar` |
| DB2 | e-mail único | `JogadorController.salvar`, `JogadorRepository.findByEmail` e coluna `unique` |
| DB2 | exclusão em cascata e transação | `Jogador.partidas`, `CascadeType.REMOVE` e `@Transactional` nos controllers |
| DB2 | seleção e bloqueio de jogador | `static/jogadores.js`: `selecionarJogador` e `bloquearJogadores`; `script.js`: `iniciar` |
| DB2 | partida concluída, erros e tempo válidos | `controller/PartidaController.java`: `registrar` |
| DB2 | precisão calculada no servidor | `PartidaController.registrar` |
| DB2 | salvamento automático sem duplicar conclusão | `static/script.js`: `finalizarJogo` pausa antes do envio e bloqueia início/reinício enquanto salva |
| DB2 | não salvar interrupções e descontar pausa | `static/script.js`: `pausar` acumula tempo; `resetar` limpa a partida sem POST |
| DB2 | histórico por jogador | `PartidaController.historico`, consulta derivada e `jogadores.js`: `carregarHistorico` |
| DB2 | ranking e desempates | `PartidaController.ranking`, `PartidaRepository.findAllByOrderByPrecisaoDescTempoTotalAscIdAsc` |
| DB2 | exportação JSON | `PartidaController.exportar` e botão `btn-exportar-json` em `jogadores.js` |

Na tabela, `static/` abrevia `src/main/resources/static/` e os pacotes Java ficam em `src/main/java/br/edu/ifsul/pombocatch/`. A raiz preserva os mesmos objetos e classe da pesquisa de DFE3 em seu `script.js`. Não foi encontrado enunciado oficial de DB2 adicional nos arquivos fornecidos.

## Validação e limites

Foram executados testes de HTTP e navegador real com um banco MariaDB separado, `pombocatch_debloat_teste_20261129`, para preservar os registros do banco principal. Foram conferidos CRUD, cascade, validações, proteção de campos do servidor, salvamento, histórico, ranking com desempates, exportação, controles do jogo e busca real na Wikipédia. Cada execução de teste deve usar seu próprio banco isolado; não use o banco da apresentação para testes de escrita.

A interface impede envios repetidos da mesma conclusão na página, mas não há repetição automática nem garantia de idempotência entre clientes. Se a conexão cair durante o envio, confira o histórico antes de concluir se houve salvamento. Isso mantém o projeto local simples. Antes da apresentação, confira visualmente o layout no monitor/celular e o download pelo navegador utilizado no laboratório.

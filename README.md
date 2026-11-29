# PomboCatch

**Henrique Dannenberg Cardoso — TSI / IFSUL — DFE3 e DB2**

Jogo de reflexos em HTML, CSS e JavaScript, integrado a Java 21, Spring Boot, Spring Data JPA e MariaDB. Inclui CRUD de jogadores, relacionamento 1:N com partidas, salvamento aos 10 pontos, histórico, ranking, exportação JSON e pesquisa de aves na Wikipédia.

## Executar no laboratório

1. Tenha **JDK 21**, IntelliJ IDEA e **MariaDB**. Inicie o MariaDB e crie o banco uma única vez, se ainda não existir:
   ```sql
   CREATE DATABASE IF NOT EXISTS pombocatch CHARACTER SET utf8mb4;
   ```
2. Abra `backend/pombocatch-api/pom.xml` como projeto Maven no IntelliJ e configure o SDK como Java 21. Aguarde o Maven carregar as dependências (precisa de internet na primeira execução).
3. Na configuração de execução de `PombocatchApiApplication`, em **Environment variables**, informe `DB_USERNAME` e `DB_PASSWORD` conforme o computador. Os padrões são usuário `root` e senha vazia. Para outro host, porta ou banco, informe também `DB_URL` (ex.: `jdbc:mysql://localhost:3306/pombocatch`). O driver MySQL existente foi mantido para a instalação atual do MariaDB. Não salve senhas no repositório.
4. Execute `PombocatchApiApplication` e acesse **http://localhost:8080**. O Hibernate mantém `ddl-auto=update`, criando/atualizando as tabelas sem configuração de recriação do banco.

Não é necessário Live Server, Python ou Apache. Como alternativa ao IntelliJ, na pasta do back-end use `.\mvnw.cmd spring-boot:run` (Windows) ou `./mvnw spring-boot:run` (Linux/macOS).

## Organização e versão DFE3

- `backend/pombocatch-api/src/main/resources/static/`: única versão integrada do front-end, servida pelo Spring Boot. `api.js` utiliza `/api`, na mesma origem, sem CORS adicional.
- `backend/pombocatch-api/src/main/java/`: controllers, DTOs, services, repositories, entidades e tratamento de erros.
- `backend/pombocatch-api/src/main/resources/application.properties`: conexão configurável por `DB_URL`, `DB_USERNAME` e `DB_PASSWORD`.
- `index.html`, `style.css`, `script.js` e `alvo.png` na raiz: **entrega original e independente de DFE3**, mantida para o GitHub Pages, com a lógica original preservada e comentários simplificados. São mantidos somente para essa publicação; alterações da versão integrada devem ser feitas em `static/`. GitHub Pages não executa Java nem MariaDB.

## Uso e regras

Cadastre e selecione um jogador antes de iniciar. Aos 10 pontos, o jogo envia pontos, erros e tempo em segundos; a precisão é calculada no back-end. Pausas não contam no tempo e reinícios antes da conclusão não registram partidas. Cada conclusão faz uma única tentativa de envio. Os controles de jogadores ficam bloqueados durante a partida (inclusive pausa) e o salvamento. Espaço inicia/pausa e R reinicia, respeitando o foco em campos e controles.

O histórico acompanha a seleção e o salvamento. O ranking mostra a melhor partida de cada jogador, ordenada por precisão decrescente, tempo crescente e ID da partida como desempate final; atualiza após salvamento e alterações de cadastro, ou pelo botão de atualização. **Exportar histórico JSON** baixa `partidas.json` do jogador selecionado. Ao excluir um jogador, todas as suas partidas também são excluídas na mesma transação, usando o cascade do JPA.

A pesquisa de aves utiliza a Wikimedia REST API e a Action API, com filtro de categoria, imagens e resumo dos artigos. Essa consulta depende de internet; os recursos locais dependem apenas do Spring Boot e do MariaDB.

| Recurso | Endpoint |
|---|---|
| CRUD de jogadores | `/api/jogadores` e `/api/jogadores/{id}` |
| Registrar/consultar partidas | `/api/jogadores/{id}/partidas` |
| Ranking | `/api/ranking` |
| Exportar JSON | `/api/jogadores/{id}/partidas/exportar` |

## Verificação antes da apresentação

- Com dados de teste, conferir cadastro, edição, seleção e exclusão de jogadores com e sem partidas; confirmar a exclusão das partidas relacionadas e a atualização da lista, do histórico e do ranking.
- Concluir uma partida e conferir registro único, precisão, tempo, histórico e ranking com dados reais.
- Pausar, retomar e reiniciar usando botões e atalhos; conferir bloqueios e ausência de registro de partidas incompletas.
- Exportar históricos de jogadores distintos, incluindo um sem partidas, e abrir o JSON baixado.
- Conferir ranking com empates, mensagens com servidor indisponível, layout em tela pequena e pesquisa de aves.

## Requisitos acadêmicos

HTML semântico, CSS responsivo, eventos, DOM, objetos literais (`api`, configurações e estado de busca), classe `Ave`, métodos, `fetch`, `async/await` e tratamento de erros estão no front-end. Entidades `Jogador` e `Partida`, relacionamento 1:N, persistência JPA e regras de negócio estão no back-end.

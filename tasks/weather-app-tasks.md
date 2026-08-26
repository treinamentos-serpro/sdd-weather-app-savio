# Backlog de Tarefas: Weather App

Tarefas derivadas de `plans/weather-app-plan.md`, divididas por camada e
ordenadas por dependência. Cada tarefa deve ser implementada e validada
isoladamente.

## Entrega 1 — Fundações de domínio

### T-01 — Definir tipos de cidade e unidade
- **Tipo:** Data
- **Descrição:** Criar os tipos internos `City` e `Unit` usados na busca e na seleção.
- **Critérios de aceite:** `City` contém identificador, nome, país, região opcional, coordenadas e timezone opcional; `Unit` aceita apenas `celsius` ou `fahrenheit`; os tipos compilam em strict.
- **Dependências:** —
- **Arquivos prováveis:** `src/types/city.ts`

### T-02 — Definir tipos de clima e previsão
- **Tipo:** Data
- **Descrição:** Criar `CurrentWeather`, `ForecastDay` e `WeatherData` com Celsius como unidade de domínio.
- **Critérios de aceite:** O modelo contém temperatura, horário, código, descrição e indicador de dia no clima atual; a previsão contém data, mínima, máxima, código e descrição; `WeatherData` agrega cidade, clima atual e dias.
- **Dependências:** T-01
- **Arquivos prováveis:** `src/types/weather.ts`

### T-03 — Definir tipos dos payloads externos e erros
- **Tipo:** Data
- **Descrição:** Descrever somente os campos consumidos dos payloads de geocoding e forecast e os erros internos do serviço.
- **Critérios de aceite:** Os tipos da API são distintos dos tipos de domínio; campos opcionais representam respostas parciais; os erros distinguem HTTP, rede, timeout e payload inválido por um discriminador verificável.
- **Dependências:** T-01, T-02
- **Arquivos prováveis:** `src/types/api.ts`

### T-04 — Implementar normalização e validação do input
- **Tipo:** Data
- **Descrição:** Criar funções puras para limpar espaços e validar o nome da cidade.
- **Critérios de aceite:** Vazio e apenas espaços retornam validação inválida; espaços duplicados são reduzidos a um; acentos são preservados; entradas não string retornam validação inválida sem lançar exceção.
- **Dependências:** T-01
- **Arquivos prováveis:** `src/lib/normalize.ts`

### T-05 — Implementar conversão de temperatura
- **Tipo:** Data
- **Descrição:** Criar a função pura que converte Celsius para Fahrenheit.
- **Critérios de aceite:** `0°C` resulta em `32°F`, `100°C` em `212°F` e `-40°C` em `-40°F`; Celsius continua sendo a fonte de verdade.
- **Dependências:** T-01, T-02
- **Arquivos prováveis:** `src/lib/temperature.ts`

### T-06 — Implementar formatação de temperatura
- **Tipo:** Data
- **Descrição:** Criar a função que arredonda e adiciona a unidade ao valor exibido.
- **Critérios de aceite:** O arredondamento usa o inteiro mais próximo; a saída contém exatamente o sufixo `°C` ou `°F`; valor `null`, `undefined` ou `NaN` retorna `—`.
- **Dependências:** T-05
- **Arquivos prováveis:** `src/lib/temperature.ts`

### T-07 — Implementar mapa de códigos meteorológicos
- **Tipo:** Data
- **Descrição:** Mapear códigos da Open-Meteo para descrição pt-BR e identificador de ícone.
- **Critérios de aceite:** Céu limpo, nublado, neblina, chuva, neve e tempestade têm mapeamento; código desconhecido retorna descrição e ícone de fallback.
- **Dependências:** T-02
- **Arquivos prováveis:** `src/lib/weatherCode.ts`

### T-08 — Implementar formatação e ordenação de datas
- **Tipo:** Data
- **Descrição:** Criar funções puras para ordenar a previsão e apresentar rótulos localizados.
- **Critérios de aceite:** Datas são ordenadas da menor para a maior; a data de referência retorna "Hoje" e a data seguinte retorna "Amanhã"; data inválida retorna `—` sem lançar exceção.
- **Dependências:** T-02
- **Arquivos prováveis:** `src/lib/date.ts`

## Entrega 2 — Acesso e normalização de dados

### T-09 — Criar cliente HTTP com timeout
- **Tipo:** Data
- **Descrição:** Encapsular `fetch`, checagem de status HTTP e cancelamento por timeout.
- **Critérios de aceite:** Respostas não-2xx geram erro com o status HTTP; `AbortController` cancela a requisição no limite configurado; falha de rede retorna erro `network` e cancelamento por limite retorna erro `timeout`.
- **Dependências:** T-03
- **Arquivos prováveis:** `src/services/weatherApi.ts`

### T-10 — Implementar mapeamento de resultados de geocoding
- **Tipo:** Data
- **Descrição:** Converter um resultado externo de geocoding em `City`.
- **Critérios de aceite:** Nome, país, região, coordenadas, timezone e identificador são mapeados; campos opcionais ausentes não causam exceção; a função não depende de React ou DOM.
- **Dependências:** T-01, T-03
- **Arquivos prováveis:** `src/services/geocoding.ts`

### T-11 — Implementar busca de cidades
- **Tipo:** Data
- **Descrição:** Usar o cliente HTTP para consultar o endpoint de geocoding com o nome normalizado.
- **Critérios de aceite:** A URL contém `count=5`, `language=pt` e `format=json`; zero resultados retornam `City[]` vazio; erros do cliente são propagados como erros internos.
- **Dependências:** T-04, T-09, T-10
- **Arquivos prováveis:** `src/services/geocoding.ts`

### T-12 — Implementar mapeamento do clima atual
- **Tipo:** Data
- **Descrição:** Converter a seção `current` do forecast para `CurrentWeather` em Celsius.
- **Critérios de aceite:** Temperatura, horário, código, descrição e indicador de dia são mapeados; temperatura ausente ou nula torna o payload inválido; descrição usa o mapa de códigos.
- **Dependências:** T-02, T-03, T-07
- **Arquivos prováveis:** `src/services/forecast.ts`

### T-13 — Implementar mapeamento da previsão diária
- **Tipo:** Data
- **Descrição:** Converter arrays `daily` para `ForecastDay[]` preservando o alinhamento por índice.
- **Critérios de aceite:** Data, mínima, máxima e código são mapeados em ordem; dias disponíveis são preservados quando houver menos de cinco; arrays desalinhados são tratados como payload inválido.
- **Dependências:** T-02, T-03, T-07, T-08
- **Arquivos prováveis:** `src/services/forecast.ts`

### T-14 — Implementar consulta de forecast
- **Tipo:** Data
- **Descrição:** Consultar forecast por latitude e longitude e compor `WeatherData`.
- **Critérios de aceite:** A requisição informa `current`, `daily`, `timezone=auto` e `forecast_days=5`; o resultado contém cidade, clima atual e previsão; falhas usam o cliente HTTP comum.
- **Dependências:** T-09, T-12, T-13
- **Arquivos prováveis:** `src/services/forecast.ts`

### T-15 — Validar completude do forecast
- **Tipo:** Data
- **Descrição:** Definir a regra que sinaliza dados essenciais ausentes e previsão com menos de cinco dias.
- **Critérios de aceite:** Payload sem temperatura atual, data diária ou temperaturas mínima/máxima é rejeitado; previsão com 1 a 4 dias mantém esses dias e expõe `isIncomplete = true`; payload inválido não chega aos componentes.
- **Dependências:** T-13, T-14
- **Arquivos prováveis:** `src/lib/normalize.ts`

## Entrega 3 — Orquestração de estado

### T-16 — Criar estado de busca por cidade
- **Tipo:** Data
- **Descrição:** Implementar hook para controlar termo, resultados, validação, loading, vazio e erro do geocoding.
- **Critérios de aceite:** Busca válida chama o serviço uma vez e define `loading`; input inválido não chama o serviço; zero resultados definem `empty`; falha define `error` e mensagem sem URL ou stack trace; uma segunda busca funciona sem recarregar a página.
- **Dependências:** T-04, T-11
- **Arquivos prováveis:** `src/hooks/useWeatherSearch.ts`

### T-17 — Criar estado do forecast selecionado
- **Tipo:** Data
- **Descrição:** Implementar hook para selecionar uma cidade e carregar seus dados meteorológicos.
- **Critérios de aceite:** Selecionar uma cidade chama o forecast e define `loading`; sucesso armazena `WeatherData` da cidade selecionada; erro mantém a cidade e seus parâmetros para retry; nova seleção substitui `selectedCity` e `weatherData`.
- **Dependências:** T-14, T-15
- **Arquivos prováveis:** `src/hooks/useWeatherForecast.ts`

### T-18 — Adicionar retry da última consulta
- **Tipo:** Data
- **Descrição:** Expor ações de retry para repetir a última busca ou forecast válido sem nova digitação.
- **Critérios de aceite:** Retry reutiliza exatamente os últimos parâmetros válidos; não chama serviço quando não há consulta válida; a nova operação define `loading`; sucesso define `success` e falha define `error`.
- **Dependências:** T-16, T-17
- **Arquivos prováveis:** `src/hooks/useWeatherSearch.ts`, `src/hooks/useWeatherForecast.ts`

### T-19 — Adicionar estado de unidade sem novo request
- **Tipo:** Data
- **Descrição:** Controlar a unidade ativa, iniciando em Celsius e derivando valores apenas na renderização.
- **Critérios de aceite:** O estado inicial é `celsius`; alternar para Fahrenheit e voltar produz os mesmos valores Celsius originais ao retornar; alternar unidade não incrementa a contagem de chamadas de geocoding ou forecast.
- **Dependências:** T-05, T-17
- **Arquivos prováveis:** `src/hooks/useWeatherForecast.ts`

## Entrega 4 — Componentes de apresentação

### T-20 — Construir o formulário de busca
- **Tipo:** UI
- **Descrição:** Criar formulário com campo, label, submissão e mensagem de validação.
- **Critérios de aceite:** O campo tem label associado; envio vazio é bloqueado e mantém foco; envio válido chama a ação uma vez; controles são operáveis por teclado.
- **Dependências:** T-04, T-16
- **Arquivos prováveis:** `src/components/SearchForm.tsx`

### T-21 — Construir a lista de cidades
- **Tipo:** UI
- **Descrição:** Exibir resultados de geocoding e permitir a seleção de uma cidade.
- **Critérios de aceite:** Nome, país e região distinguem cada resultado; cada item tem nome acessível; clique e teclado selecionam a cidade correta.
- **Dependências:** T-01, T-16
- **Arquivos prováveis:** `src/components/CityResults.tsx`

### T-22 — Construir o estado de loading
- **Tipo:** UI
- **Descrição:** Criar apresentação reutilizável para busca e carregamento do forecast.
- **Critérios de aceite:** O estado comunica que a operação está em andamento; possui semântica de status; não desloca conteúdo de forma incoerente em mobile.
- **Dependências:** T-16, T-17
- **Arquivos prováveis:** `src/components/LoadingState.tsx`

### T-23 — Construir os estados vazio e erro
- **Tipo:** UI
- **Descrição:** Criar apresentações separadas para cidade não encontrada e falha de consulta.
- **Critérios de aceite:** Empty informa que a cidade não foi encontrada; Error não expõe detalhes técnicos e oferece "Tentar novamente" quando houver retry; ambos permitem nova busca.
- **Dependências:** T-18
- **Arquivos prováveis:** `src/components/EmptyState.tsx`, `src/components/ErrorState.tsx`

### T-24 — Construir o resumo do clima atual
- **Tipo:** UI
- **Descrição:** Renderizar cidade, temperatura, condição e indicador visual do clima atual.
- **Critérios de aceite:** Cidade e temperatura ficam visíveis no bloco principal; descrição e ícone correspondem ao código; unidade acompanha o valor; ausência de dado mostra `—` ou mensagem clara.
- **Dependências:** T-06, T-07, T-12, T-19
- **Arquivos prováveis:** `src/components/WeatherSummary.tsx`

### T-25 — Construir o card de previsão
- **Tipo:** UI
- **Descrição:** Renderizar uma entrada diária com data, mínima, máxima, condição e ícone.
- **Critérios de aceite:** Todos os campos previstos aparecem; datas usam o formatador; temperaturas usam a unidade ativa; campos ausentes têm fallback sem quebrar o card.
- **Dependências:** T-06, T-07, T-08, T-13, T-19
- **Arquivos prováveis:** `src/components/ForecastCard.tsx`

### T-26 — Construir a lista de previsão
- **Tipo:** UI
- **Descrição:** Compor os cards em uma lista responsiva e indicar previsão incompleta.
- **Critérios de aceite:** Até cinco dias são renderizados em ordem; menos de cinco dias continuam visíveis; a incompletude é indicada explicitamente; o layout permanece legível em mobile.
- **Dependências:** T-15, T-25
- **Arquivos prováveis:** `src/components/ForecastList.tsx`

### T-27 — Construir o controle de unidade
- **Tipo:** UI
- **Descrição:** Criar controle acessível para alternar entre Celsius e Fahrenheit.
- **Critérios de aceite:** C e F têm nomes acessíveis; a opção ativa é identificável; o controle funciona por teclado e chama a ação de unidade sem fazer request.
- **Dependências:** T-19
- **Arquivos prováveis:** `src/components/UnitToggle.tsx`

### T-28 — Integrar componentes no App
- **Tipo:** UI
- **Descrição:** Compor os componentes no container raiz e conectar as ações dos hooks.
- **Critérios de aceite:** O fluxo completo funciona para busca, seleção, forecast, retry e unidade; cada estado renderiza a apresentação correta; a página funciona sem autenticação.
- **Dependências:** T-18, T-20, T-21, T-22, T-23, T-24, T-26, T-27
- **Arquivos prováveis:** `src/App.tsx`

### T-29 — Aplicar o layout e o tema responsivo
- **Tipo:** UI
- **Descrição:** Implementar o tema dark glassmorphism, hierarquia visual, grid e adaptações para mobile.
- **Critérios de aceite:** Busca, clima e previsão permanecem legíveis em desktop e mobile; controles têm dimensões estáveis; o tema é consistente; nenhum texto ou controle se sobrepõe.
- **Dependências:** T-28
- **Arquivos prováveis:** `src/index.css`, `tailwind.config.js`

## Entrega 5 — Testes automatizados

### T-30 — Testar conversão de unidade
- **Tipo:** Test
- **Descrição:** Testar exclusivamente a conversão e a formatação de temperaturas em Celsius e Fahrenheit.
- **Critérios de aceite:** Os testes verificam `0°C = 32°F`, `100°C = 212°F`, `-40°C = -40°F`, arredondamento ao inteiro mais próximo, sufixos `°C`/`°F` e fallback `—`; nenhum teste usa rede.
- **Dependências:** T-05, T-06
- **Arquivos prováveis:** `tests/unit/lib/temperature.test.ts`

### T-31 — Testar cliente HTTP e geocoding
- **Tipo:** Test
- **Descrição:** Testar o cliente HTTP e o service de geocoding com `fetch` mockado.
- **Critérios de aceite:** `fetch` é substituído por mock; sucesso, zero resultados, HTTP, rede e timeout são cobertos; parâmetros da URL são verificados; nenhum teste chama a API real.
- **Dependências:** T-09, T-10, T-11
- **Arquivos prováveis:** `tests/unit/services/geocoding.test.ts`, `tests/unit/services/weatherApi.test.ts`

### T-32 — Testar mapeamento e forecast
- **Tipo:** Test
- **Descrição:** Testar mapeamento de clima atual, previsão, resposta completa, parcial e inválida.
- **Critérios de aceite:** Dados são convertidos para modelos internos; cinco dias são aceitos; menos de cinco dias sinalizam incompletude; campos essenciais ausentes e erros são cobertos.
- **Dependências:** T-12, T-13, T-14, T-15
- **Arquivos prováveis:** `tests/unit/services/forecast.test.ts`

### T-33 — Testar hooks de orquestração
- **Tipo:** Test
- **Descrição:** Testar estados, seleção automática, seleção múltipla, retry e unidade com serviços mockados.
- **Critérios de aceite:** `idle`, `loading`, `success`, `error` e `empty` são cobertos; resultado único auto-seleciona; múltiplos aguardam seleção; retry funciona; unidade não dispara request.
- **Dependências:** T-16, T-17, T-18, T-19
- **Arquivos prováveis:** `tests/unit/hooks/useWeatherSearch.test.ts`, `tests/unit/hooks/useWeatherForecast.test.ts`

### T-34 — Testar componentes isolados
- **Tipo:** Test
- **Descrição:** Testar os componentes de loading, erro e vazio em isolamento.
- **Critérios de aceite:** `LoadingState` expõe status de carregamento; `EmptyState` exibe "cidade não encontrada"; `ErrorState` exibe mensagem sem detalhes técnicos e aciona retry; os três componentes têm testes de renderização e acessibilidade básica.
- **Dependências:** T-22, T-23
- **Arquivos prováveis:** `tests/unit/components/states.test.tsx`

### T-35 — Testar fluxo E2E principal com viewport mobile
- **Tipo:** Test
- **Descrição:** Cobrir o fluxo principal completo em desktop e viewport mobile usando `page.route`.
- **Critérios de aceite:** O teste cobre busca válida, resultado único, múltiplos resultados, seleção da cidade, clima atual e previsão; repete o fluxo em viewport mobile; os controles permanecem visíveis e operáveis; a API externa não é chamada.
- **Dependências:** T-28
- **Arquivos prováveis:** `tests/e2e/main-flow.spec.ts`

### T-36 — Testar fluxo E2E de unidade e resiliência
- **Tipo:** Test
- **Descrição:** Cobrir troca C/F, cidade inexistente, erro e retry com `page.route`.
- **Critérios de aceite:** Todas as temperaturas mudam de unidade; empty e error exibem mensagens amigáveis; retry repete a consulta; nenhuma falha expõe detalhes técnicos do provedor.
- **Dependências:** T-28, T-29
- **Arquivos prováveis:** `tests/e2e/weather-app.spec.ts`

## Entrega 6 — Hardening e entrega

### T-37 — Corrigir acessibilidade dos controles
- **Tipo:** UI
- **Descrição:** Revisar labels, roles, foco visível, ordem de tabulação e mensagens de status.
- **Critérios de aceite:** Busca, seleção, retry e unidade são operáveis por teclado; foco é visível; labels e status são anunciáveis; contraste dos controles atende ao mínimo AA definido.
- **Dependências:** T-29, T-34, T-36
- **Arquivos prováveis:** `src/components/SearchForm.tsx`, `src/components/UnitToggle.tsx`

### T-38 — Corrigir responsividade e estados incompletos
- **Tipo:** UI
- **Descrição:** Revisar dimensões, grid, textos e fallbacks para telas pequenas, loading, erro e previsão parcial.
- **Critérios de aceite:** Nenhum texto ou controle se sobrepõe; informações essenciais permanecem legíveis; previsão incompleta e dados indisponíveis têm indicação explícita; estados não quebram o layout mobile.
- **Dependências:** T-26, T-29, T-36
- **Arquivos prováveis:** `src/index.css`, `src/components/ForecastList.tsx`

### T-39 — Executar validações automatizadas de entrega
- **Tipo:** Infra
- **Descrição:** Executar lint, build, testes unitários e E2E com as configurações existentes.
- **Critérios de aceite:** `pnpm lint`, `pnpm build` e `pnpm test` passam; E2E passa com mocks; o app inicia sem autenticação.
- **Dependências:** T-30, T-31, T-32, T-33, T-34, T-35, T-36, T-37, T-38
- **Arquivos prováveis:** `package.json`, `playwright.config.ts`

### T-40 — Atualizar documentação de execução
- **Tipo:** Infra
- **Descrição:** Registrar no README os comandos de desenvolvimento, lint, build, testes unitários e E2E.
- **Critérios de aceite:** O README descreve os comandos que funcionam no projeto; informa como iniciar a aplicação; não documenta comandos inexistentes ou requisitos de autenticação.
- **Dependências:** T-39
- **Arquivos prováveis:** `README.md`

## Rastreabilidade dos requisitos funcionais

A tabela lista somente tarefas de implementação. As tarefas de teste
correspondentes aparecem na Entrega 5 e validam os comportamentos descritos.

| Requisito | Comportamento implementado | Tarefas de implementação | Status |
| --- | --- | --- | --- |
| FR-01 Busca manual por cidade | Validar, normalizar e enviar uma busca sem duplicação | T-04, T-11, T-16, T-20, T-28 | Coberto |
| FR-02 Apresentação de resultados | Mapear resultados, selecionar automaticamente um resultado e listar múltiplos | T-10, T-11, T-16, T-21, T-28 | Coberto |
| FR-03 Seleção da cidade | Selecionar cidade e carregar o forecast correspondente | T-16, T-17, T-21, T-28 | Coberto |
| FR-04 Exibição do clima atual | Mapear e renderizar temperatura, condição e cidade, com fallback | T-12, T-14, T-15, T-24, T-28 | Coberto |
| FR-05 Exibição da previsão diária | Mapear, ordenar e exibir cinco dias ou indicar previsão incompleta | T-08, T-13, T-14, T-15, T-25, T-26, T-28 | Coberto |
| FR-06 Alternância Celsius/Fahrenheit | Armazenar Celsius, converter na renderização e alternar a unidade | T-05, T-06, T-19, T-27, T-28 | Coberto |
| FR-07 Indicação da cidade e unidade | Exibir cidade selecionada e unidade ativa junto aos valores | T-19, T-24, T-27, T-28 | Coberto |
| FR-08 Cidade não encontrada | Representar busca vazia e permitir nova tentativa | T-11, T-16, T-23, T-28 | Coberto |
| FR-09 Estado de carregamento | Exibir loading durante geocoding e forecast | T-16, T-17, T-22, T-28 | Coberto |
| FR-10 Erro e retry | Classificar falhas, exibir mensagem amigável e repetir consulta | T-09, T-18, T-23, T-28 | Coberto |
| FR-11 Consulta sem autenticação | Disponibilizar o fluxo principal sem login ou cadastro | T-28 | Coberto |

### Requisitos funcionais sem tarefa correspondente

Nenhum. Todos os requisitos funcionais FR-01 a FR-11 possuem ao menos uma
tarefa de implementação e uma tarefa de teste associada no backlog.

## Rastreabilidade individual das tarefas

| Tarefa | Requisito ou critério da spec |
| --- | --- |
| T-01 | FR-02, FR-03 |
| T-02 | FR-04, FR-05 |
| T-03 | NFR-05, NFR-07 |
| T-04 | FR-01, EC-02, EC-03, EC-12, NFR-07 |
| T-05 | FR-06, AC-04 |
| T-06 | FR-06, FR-07 |
| T-07 | FR-04, FR-05 |
| T-08 | FR-05, EC-13 |
| T-09 | FR-10, EC-04, EC-05, EC-10 |
| T-10 | FR-02, FR-03, EC-09 |
| T-11 | FR-01, FR-02, FR-08, EC-01, EC-06 |
| T-12 | FR-04, EC-07 |
| T-13 | FR-05, EC-07, EC-13 |
| T-14 | FR-04, FR-05 |
| T-15 | FR-04, FR-05, EC-07, EC-13 |
| T-16 | FR-01, FR-02, FR-08, FR-09 |
| T-17 | FR-03, FR-04, FR-09 |
| T-18 | FR-10, EC-04, EC-05, EC-10 |
| T-19 | FR-06, FR-07, EC-11 |
| T-20 | FR-01, EC-02, AC-06 |
| T-21 | FR-02, FR-03, EC-09, AC-06 |
| T-22 | FR-09, AC-05 |
| T-23 | FR-08, FR-10, AC-05 |
| T-24 | FR-04, FR-07, EC-07 |
| T-25 | FR-05, FR-06, EC-07 |
| T-26 | FR-05, EC-13, NFR-03 |
| T-27 | FR-06, FR-07, AC-04, AC-06 |
| T-28 | AC-01, AC-02, AC-03, AC-05, FR-11 |
| T-29 | NFR-03, NFR-04, NFR-06 |
| T-30 | FR-06, AC-04 |
| T-31 | FR-01, FR-10, NFR-01, NFR-05, EC-04, EC-05, EC-06, EC-10 |
| T-32 | FR-04, FR-05, EC-07, EC-13 |
| T-33 | FR-01, FR-02, FR-03, FR-06, FR-08, FR-09, FR-10, EC-11 |
| T-34 | AC-05, AC-06, FR-09, FR-10 |
| T-35 | AC-01, AC-02, AC-03, AC-06, FR-02, FR-03, FR-04, FR-05, NFR-03 |
| T-36 | AC-04, AC-05, FR-06, FR-08, FR-10 |
| T-37 | AC-06, NFR-02, NFR-06 |
| T-38 | NFR-03, NFR-05, EC-07, EC-13 |
| T-39 | NFR-01, NFR-04, NFR-05, FR-11 |
| T-40 | NFR-06 |
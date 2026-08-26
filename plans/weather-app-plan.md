# Plano técnico: Weather App

## Architecture

A aplicação será uma SPA (Single Page Application) em React + Vite, estruturada em camadas com responsabilidades bem definidas:

- Presentation layer: componentes React responsáveis por renderização, eventos de usuário, acessibilidade e tema visual dark glassmorphism.
- Orchestration layer: hooks e estados locais que coordenam busca, carregamento, erro, cidade selecionada e unidade de temperatura.
- Data access layer: serviços que encapsulam chamadas HTTP para a Open-Meteo e normalizam a resposta externa para o modelo interno.
- Pure logic layer: funções imutáveis e testáveis para conversão de temperatura, mapeamento de códigos meteorológicos, parsing de datas, validação de entradas e sanitização mínima de dados.

Essa separação mantém o MVP simples, mas evita que regras de negócio e integrações fiquem espalhadas pela interface. A camada de apresentação apenas renderiza e dispara eventos. A camada de hooks orquestra o fluxo. A camada de serviços conhece a API externa. A camada de funções puras concentra regras de domínio e conversão, que são fáceis de testar sem depender de browser ou API.

Fluxo arquitetural principal:
1. o usuário informa o nome da cidade;
2. o hook dispara a busca e trata estados de loading e erro;
3. o serviço chama o geocoding da Open-Meteo;
4. a resposta é normalizada em modelos internos;
5. se houver exatamente um resultado, o sistema seleciona automaticamente essa cidade;
6. se houver múltiplos resultados, o usuário escolhe a cidade correta;
7. o hook dispara a consulta do forecast;
8. o serviço converte a resposta do provedor para o modelo de domínio;
9. a UI renderiza clima atual e previsão;
10. a unidade selecionada é aplicada por uma função pura antes da renderização.

Essa divisão reduz acoplamento e facilita manutenção: mudanças na API externa impactam apenas o service layer; mudanças na regra de conversão de temperatura impactam somente a camada de utilidades puras; componentes visuais ficam focados em apresentação e acessibilidade.

## Tech Stack

- React + TypeScript: base da aplicação e tipagem estática.
- Vite: desenvolvimento rápido e build eficiente.
- Tailwind CSS: estilo rápido, consistente, responsivo e em tema dark glassmorphism.
- Vitest + Testing Library: testes unitários e de interação.
- Playwright: testes E2E para fluxos críticos e mobile viewport.
- Open-Meteo: fonte de dados aberta e sem API key para geocoding e forecast.

Justificativa:
- o stack atende ao escopo de um MVP sem sobrecarregar a arquitetura;
- o React com TypeScript reduz regressões e melhora a manutenção;
- Vite e Tailwind aceleram desenvolvimento e padronização visual;
- Vitest e Playwright atendem ao modelo de testes esperado pelo projeto;
- Open-Meteo resolve o requisito de integração sem backend e sem custo de infraestrutura.

## Project Structure

A estrutura de pastas será organizada por camada e por responsabilidade, com foco em isolamento e testabilidade:

- src/
  - components/
    - SearchForm
    - CityResults
    - WeatherSummary
    - ForecastList
    - UnitToggle
    - ErrorState
    - LoadingState
  - hooks/
    - useWeatherSearch.ts
    - useWeatherForecast.ts
  - services/
    - weatherApi.ts
    - geocoding.ts
    - forecast.ts
  - lib/
    - temperature.ts
    - weatherCode.ts
    - date.ts
    - normalize.ts
  - types/
    - weather.ts
    - city.ts
    - api.ts
  - App.tsx
  - main.tsx

Racional da separação:
- components/ concentra apenas apresentação visual e interação superficial;
- hooks/ orquestra o fluxo de estados e ações do usuário;
- services/ sabe como conversar com a Open-Meteo e normalizar respostas externas;
- lib/ guarda funções puras, sem dependência de React, API ou DOM;
- types/ define o contrato do domínio e reduz risco de inconsistência entre camadas.

Isso facilita os testes porque:
- componentes podem ser testados com renderização e eventos do usuário;
- hooks podem ser testados em isolamento com cenários de carregamento e erro;
- services podem ser testados com mocks de rede e payloads reais da API;
- lib/ pode ser validada com testes unitários puros, sem dependência de browser ou ambiente assíncrono.

## Data Model

Os contratos principais serão definidos como interfaces TypeScript. Os modelos devem refletir o mínimo necessário para a UI e a integração com Open-Meteo.

```ts
export type Unit = 'celsius' | 'fahrenheit';

/**
 * Representa uma cidade retornada pelo geocoding da Open-Meteo.
 */
export interface City {
  id: string; // Identificador local da cidade para uso no app.
  name: string; // Nome da cidade, por exemplo: "São Paulo".
  country: string; // Nome do país, por exemplo: "Brasil".
  admin1?: string; // Estado, região ou província, quando disponível.
  latitude: number; // Latitude geográfica da cidade.
  longitude: number; // Longitude geográfica da cidade.
  timezone?: string; // Fuso horário da cidade, quando informado pela API.
}

/**
 * Representa o clima atual para uma cidade.
 */
export interface CurrentWeather {
  time: string; // Horário da observação no formato ISO/local da API.
  temperature: number; // Temperatura atual em °C no domínio interno.
  weatherCode: number; // Código meteorológico da Open-Meteo.
  weatherDescription: string; // Texto legível para UI, ex.: "Parcialmente nublado".
  isDay: number; // 1 para dia, 0 para noite, conforme Open-Meteo.
}

/**
 * Representa um dia da previsão diária.
 */
export interface ForecastDay {
  date: string; // Data no formato ISO (YYYY-MM-DD).
  temperatureMin: number; // Temperatura mínima do dia em °C no domínio interno.
  temperatureMax: number; // Temperatura máxima do dia em °C no domínio interno.
  weatherCode: number; // Código meteorológico do dia.
  weatherDescription: string; // Texto legível para UI.
}

/**
 * Agrega cidade, clima atual e previsão em um único payload de domínio.
 */
export interface WeatherData {
  city: City; // Cidade selecionada.
  currentWeather: CurrentWeather; // Clima atual.
  forecastDays: ForecastDay[]; // Previsão para os próximos 5 dias.
  unit: Unit; // Unidade ativa no momento da renderização.
}
```

Regras de contrato:
- `temperatureC` representa a temperatura em Celsius no domínio interno e deve ser a base de verdade para renderização;
- `ForecastDay[]` deve sempre ter 5 itens quando a API retorna dados completos;
- `weatherDescription` deve ser usado para renderizar texto amigável ao usuário;
- qualquer dado ausente deve ser tratado através do estado de erro ou fallback;
- os nomes de campos internos devem manter consistência entre `CurrentWeather`, `ForecastDay` e `WeatherData` para evitar ambiguidades.

## Data Flow

Fluxo de dados principal:

1. Digitação da cidade pelo usuário.
2. Validação do input no componente de busca.
3. Chamada de geocoding para recuperar cidades correspondentes.
4. Normalização da resposta da API em `CityResult[]`.
5. Exibição da lista ou seleção direta.
6. Chamada de forecast para a cidade selecionada.
7. Normalização da resposta em `CurrentWeather` e `DailyForecast[]`.
8. Atualização do estado de UI.
9. Conversão de temperatura conforme `TemperatureUnit` selecionado.
10. Renderização final no componente principal.

Pontos de decisão:
- a busca e o forecast fazem parte do mesmo fluxo de página, sem backend;
- os tipos internos devem ser independentes dos tipos da API externa;
- a conversão de unidade acontece no domínio da UI e não no payload externo.

```mermaid
flowchart TD
    A[Input de busca] --> B[SearchForm / componente de entrada]
    B --> C{Texto válido?}

    C -- sim --> D[Service de geocoding]
    C -- não --> E[Estado de erro: input inválido]
    E --> B

    D --> F{Resultados encontrados?}
    F -- sim --> G[Lista de cidades]
    F -- não --> H[Estado vazio: nenhuma cidade encontrada]
    H --> B

    G --> I[Seleção da cidade]
    I --> J[Service de forecast]
    J --> K{Resposta válida?}

    K -- sim --> L[Hook de estado]
    K -- erro de rede/timeout --> M[Estado de erro: falha na consulta]
    K -- resposta parcial/inválida --> N[Estado de erro: dados incompletos]

    M --> O[Componentes de UI: ErrorState + retry]
    N --> O

    L --> P[Estado success]
    P --> Q[Componentes de UI]
    Q --> R[WeatherSummary]
    Q --> S[ForecastList]
    Q --> T[UnitToggle]

    L --> U[Estado loading]
    U --> Q

    style A fill:#dbeafe,stroke:#2563eb,color:#111827
    style D fill:#dcfce7,stroke:#16a34a,color:#111827
    style J fill:#dcfce7,stroke:#16a34a,color:#111827
    style L fill:#fef3c7,stroke:#d97706,color:#111827
    style Q fill:#f3e8ff,stroke:#7c3aed,color:#111827
    style E fill:#fee2e2,stroke:#dc2626,color:#111827
    style H fill:#fee2e2,stroke:#dc2626,color:#111827
    style M fill:#fee2e2,stroke:#dc2626,color:#111827
    style N fill:#fee2e2,stroke:#dc2626,color:#111827
```

## External APIs

### Open-Meteo Geocoding
Endpoint principal:
- GET https://geocoding-api.open-meteo.com/v1/search

Parâmetros esperados:
- name: string
- count: 5
- language: pt
- format: json

Respostas esperadas:
- lista de cidades com nome, país, estado/região e coordenadas.

Objetivo:
- resolver a cidade informada pelo usuário e devolver resultados possíveis para seleção.

### Open-Meteo Forecast
Endpoint principal:
- GET https://api.open-meteo.com/v1/forecast

Parâmetros esperados:
- latitude
- longitude
- current: temperature_2m, weather_code
- daily: temperature_2m_min, temperature_2m_max, weather_code
- timezone: auto
- forecast_days: 5

Objetivo:
- retornar clima atual e previsão diária da cidade selecionada.

Tratamento necessário:
- erros de rede e timeout devem ser capturados no service layer;
- payloads incompletos devem ser validados antes da renderização;
- a camada de serviço deve traduzir a resposta do Open-Meteo para o modelo interno.

## State Management

A aplicação não exigirá uma biblioteca global de estado. A gestão será local e explícita, concentrada em um componente raiz e em hooks específicos dedicados ao fluxo de busca e previsão. A ideia é manter o estado do usuário e do dado em um único lugar de coordenação, sem espalhar lógica de carregamento e erro entre componentes.

Onde o estado vive:
- `App` ou um container principal: coordena a experiência geral e as transições entre telas de busca e resultado;
- `useWeatherSearch`: controla a busca por cidade, resultados da geocoding, validação de input e estados de entrada;
- `useWeatherForecast`: controla a seleção da cidade, carregamento do forecast, dados da previsão e unidade ativa;
- componentes de apresentação: recebem apenas props e não devem conhecer a regra de negócio nem a API.

Estados explícitos:
- `idle`: usuário ainda não realizou a busca ou a página acabou de carregar;
- `loading`: a busca ou previsão está em andamento;
- `success`: dados válidos já chegaram e podem ser renderizados;
- `error`: a operação falhou por algum motivo explícito (rede, validação, resposta inválida);
- `empty`: a busca foi executada, mas não há resultados para a consulta atual.

Estratégia de estado para o fluxo principal:
- `searchTerm`: texto digitado no formulário;
- `cities`: lista de cidades retornadas pela geocoding;
- `selectedCity`: cidade escolhida pelo usuário;
- `weatherData`: dados do clima em domínio interno, já validados;
- `temperatureUnit`: unidade ativa, `celsius` ou `fahrenheit`;
- `status`: um enum ou string representando `idle | loading | success | error | empty`;
- `errorMessage`: mensagem amigável para a UI;
- `lastQuery`: texto da última busca realizada, usado para retry e feedback.

Conversão Celsius/Fahrenheit:
- o dado interno será sempre armazenado em Celsius (`temperatureC`), que é a base de domínio para a aplicação;
- a unidade de exibição não será persistida no payload de API nem será recalculada em request;
- a conversão será derivada na renderização, em uma função pura da camada `lib`, por exemplo:
  - `toFahrenheit(celsius) = celsius * 9 / 5 + 32`
  - `toCelsius(fahrenheit) = (fahrenheit - 32) * 5 / 9`
- ao trocar a unidade, a UI apenas re-renderiza os valores usando a mesma fonte de verdade em Celsius;
- isso evita reconsultar a API e mantém a conversão como regra de apresentação, sem efeito colateral;
- a unidade ativa deve permanecer visível na UI e consistente com os valores renderizados.

Essa abordagem reduz complexidade: a aplicação trata o estado como uma máquina de estados simples, e a renderização depende apenas do estado atual e do valor base em Celsius.

## Error Handling

A estratégia de tratamento de erros será previsível, amigável e centralizada na camada de hooks e serviços, com a UI reagindo apenas ao estado de erro e à mensagem correspondente.

Tipos de falha cobertos:
- rede indisponível;
- falha HTTP da API;
- timeout na requisição;
- resposta parcial, vazia ou inválida;
- cidade não encontrada;
- input vazio ou inválido;
- erro de conversão ou de renderização de dados.

Tratamento por categoria:
- input vazio: bloquear a busca e mostrar mensagem inline no formulário;
- cidade não encontrada: manter `status = empty` e exibir "Nenhuma cidade encontrada para sua busca";
- erro de rede: mostrar mensagem amigável e permitir retry;
- timeout: exibir fallback de "A consulta demorou demais. Tente novamente";
- resposta parcial: validar campos essenciais antes da renderização e apresentar fallback para dados indisponíveis;
- resposta inválida: descartar payload e manter o estado em `error`, sem quebrar a interface.

Regras de UX e arquitetura:
- nenhum detalhe técnico da Open-Meteo deve aparecer na interface;
- messages como "Falha ao carregar clima" e "Tente novamente" são preferíveis a stack traces;
- os serviços devem capturar exceções, normalizar erro em um tipo interno e devolver uma estrutura consistente para a camada de UI;
- a camada de hooks decide qual estado exato deve ser exibido: `error`, `empty`, `loading`, ou `success`;
- o retry deve reaproveitar a última cidade válida ou a última busca executada, sem exigir nova entrada manual do usuário;
- a interface deve permanecer legível, estável e operável por teclado mesmo em estados de erro e vazio;
- a renderização de conteúdo externo deve ser evitada e qualquer dado de terceiros deve ser sanitizado antes de aparecer na tela.

Comportamento esperado na UI:
- `idle`: formulário pronto para nova busca;
- `loading`: mostrar spinner ou skeleton;
- `empty`: exibir lista vazia ou aviso sem erro crítico;
- `error`: painel de erro com ação de tentar novamente;
- `success`: renderizar dados completos e permitir mudança de unidade sem novo request.

## Testing Strategy

A estratégia de testes será dividida de acordo com a camada e com o tipo de comportamento a validar, mantendo foco em testes rápidos e confiáveis.

### Vitest: testes unitários e de componentes isolados
Cobrirá regras de negócio puras e integração leve com mocks de rede.

#### 1) Funções puras da camada `lib`
- conversão de Celsius para Fahrenheit e vice-versa;
- arredondamento de temperatura para exibição;
- validação de entrada vazia ou inválida;
- transformação de códigos meteorológicos em descrições amigáveis;
- ordenação de previsão por data;
- normalização de payloads da API em modelos internos.

Esses testes devem ser rápidos e determinísticos, sem depender de renderização ou navegador.

#### 2) Services com mock de `fetch`
- busca por cidade via geocoding com sucesso;
- busca por cidade sem resultados;
- erro HTTP 500 ou 404;
- timeout e simulação de falha de rede;
- payload incompleto ou campos ausentes;
- mapeamento correto dos dados da API para o domínio interno;
- caso em que o geocoding retorna exatamente um resultado, validando a auto-seleção.

A ideia é validar a camada de acesso a dados em isolamento, sem depender de uma API real durante a suíte automatizada.

#### 3) Componentes nos estados principais
- `loading`: mostrar spinner, skeleton ou estado de carregamento;
- `error`: exibir mensagem amigável e botão de retry;
- `empty`: mostrar vazio sem quebrar a interface;
- `success`: renderizar clima atual e previsão corretamente;
- mudança de unidade sem novo request: verificar que a conversão acontece na renderização;
- foco visível e suporte a teclado para campos e ações principais.

Esses testes priorizam comportamento visível e interações de usuário em um nível de componente, sem exigir a cadeia completa do navegador.

### Playwright: testes E2E e validação de responsividade
Cobrirá fluxos ponta a ponta em um ambiente mais próximo do usuário real.

#### Fluxos críticos
1. usuário pesquisa uma cidade válida;
2. sistema mostra resultados de geocoding;
3. quando houver apenas um resultado, o sistema seleciona automaticamente;
4. quando houver múltiplos resultados, o usuário escolhe a cidade correta;
5. clima atual e previsão são exibidos;
6. usuário alterna para Fahrenheit;
7. usuário realiza uma busca inválida;
8. sistema exibe erro amigável;
9. retry utilizando a última busca ou cidade válida.

#### Viewport mobile
- validar layout em mobile com largura reduzida;
- verificar que a busca e os cards de clima permanecem legíveis;
- garantir que botões, inputs e seleção de cidade continuem acessíveis;
- confirmar que os estados de erro e vazio não quebram o layout em telas pequenas;
- validar foco visível e navegação por teclado quando aplicável.

O Playwright será usado para validar comportamento real do usuário e regressões de interface em cenário crítico, enquanto o Vitest cobre regras e componentes de forma mais granular.

## Risks & Trade-offs

### Risco 1: dependência do provedor Open-Meteo
- Impacto: alto.
- Trade-off: integração simples e gratuita versus dependência externa em dados reais.
- Mitigação: isolamento em `services/` e normalização para um modelo interno próprio.

### Risco 2: ambiguidade em nomes de cidades
- Impacto: médio.
- Trade-off: auto-seleção imediata versus listagem de múltiplos resultados.
- Mitigação: sempre apresentar lista quando houver mais de uma opção plausível.

### Risco 3: dados incompletos da API
- Impacto: médio.
- Trade-off: mostrar o máximo possível versus bloquear a tela por qualquer campo ausente.
- Mitigação: validar campos obrigatórios antes de renderizar e usar fallback em caso de dados parciais.

### Risco 4: conversão de temperatura
- Impacto: médio.
- Trade-off: manter a lógica em vários pontos da UI versus centralizá-la em funções puras.
- Mitigação: converter na renderização usando utilitários puros e testar os casos de borda.

### Risco 5: responsividade mobile
- Impacto: médio.
- Trade-off: interface rica em desktop versus compactação excessiva em mobile.
- Mitigação: priorizar leitura, ações principais e layout adaptativo sem perder clareza.

### Risco 6: over-engineering
- Impacto: médio.
- Trade-off: abstrações mais genéricas versus simplicidade do MVP.
- Mitigação: manter estrutura clara e evitar bibliotecas de estado globais ou camadas extras sem necessidade.

### Alternativas consideradas
- usar uma biblioteca global de estado, como Redux/Zustand: descartada porque o app é pequeno e a coordenação local é suficiente;
- centralizar toda a lógica em componentes: descartada porque aumenta acoplamento e dificulta testes;
- fazer a conversão no service layer: descartada porque a unidade é uma concern de apresentação, não de acesso a dados;
- usar somente Playwright para tudo: descartada porque aumenta custo de execução e reduz a granularidade dos testes unitários;
- usar somente Vitest: descartada porque não valida fluxo real do usuário nem responsividade mobile;
- adotar arquitetura mais genérica baseada em entidades, repositórios e abstrações de estado: descartada porque excede o escopo do MVP e cria sobrecarga sem benefício imediato.

Conclusão: o plano prioriza uma arquitetura simples, com testes rápidos e focados nas regras de negócio em Vitest e validação real do usuário em Playwright. Essa combinação entrega boa cobertura sem inflar a complexidade do MVP. Mantém a separação de responsabilidades, o foco em acessibilidade e a compatibilidade com as instruções do projeto.

## Risks & Trade-offs

### Risco 1: dependência do provedor Open-Meteo
- Impacto: alta.
- Trade-off: facilidade de integração versus dependência externa.
- Mitigação: isolamento da API em um service layer e normalização interna.

### Risco 2: ambiguidade em nomes de cidades
- Impacto: médio.
- Trade-off: listagem de múltiplos resultados versus busca mais automática.
- Mitigação: sempre apresentar lista quando houver mais de uma opção.

### Risco 3: dados incompletos da API
- Impacto: médio.
- Trade-off: exibir o máximo possível versus bloquear a tela em caso de falha parcial.
- Mitigação: validação obrigatória dos campos essenciais antes da renderização.

### Risco 4: conversão de temperatura
- Impacto: médio.
- Trade-off: simplicidade na renderização versus conversão em vários pontos da UI.
- Mitigação: centralizar a conversão em utilitários puros e testar com casos de borda.

### Risco 5: responsividade mobile
- Impacto: médio.
- Trade-off: interface rica em desktop versus contraste com dispositivos pequenos.
- Mitigação: priorizar conteúdo principal e ajustar layout sem quebrar leitura.

### Risco 6: sobre-engineering
- Impacto: médio.
- Trade-off: soluções genéricas versus simplicidade necessária ao MVP.
- Mitigação: manter estado local simples e evitar abstrações sem benefício imediato.

Conclusão: o plano técnico prioriza simplicidade, clareza e velocidade de desenvolvimento, mantendo a arquitetura flexível o bastante para evolução futura sem abrir custo excessivo no MVP.

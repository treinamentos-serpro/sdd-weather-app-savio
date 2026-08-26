# Discovery: Aplicação de Previsão do Tempo

## Contexto

A empresa solicitou uma aplicação de previsão do tempo para permitir que usuários consultem as condições meteorológicas de diferentes cidades de forma simples e acessível.

A solução deverá apresentar o clima atual, uma previsão para os próximos cinco dias e permitir a alternância entre as unidades Celsius e Fahrenheit. Como parte do público utilizará dispositivos móveis, a aplicação deverá oferecer uma experiência responsiva.

## Requisitos Funcionais

- O usuário deve poder buscar uma cidade pelo nome.
- O sistema deve apresentar resultados relacionados à cidade pesquisada.
- O usuário deve poder selecionar uma cidade para consultar seus dados meteorológicos.
- O sistema deve exibir as condições climáticas atuais da cidade selecionada.
- O sistema deve exibir a temperatura atual.
- O sistema deve exibir informações relevantes do clima atual, como condição meteorológica, umidade e velocidade do vento, quando disponíveis.
- O sistema deve exibir a previsão do tempo para os próximos cinco dias.
- Cada dia da previsão deve apresentar, no mínimo, temperatura mínima, temperatura máxima e condição meteorológica.
- O usuário deve poder alternar entre Celsius e Fahrenheit.
- Os valores de temperatura exibidos devem ser atualizados após a troca de unidade.
- O sistema deve informar quando uma cidade não for encontrada.
- O sistema deve apresentar estados de carregamento durante a busca e a consulta dos dados.
- O sistema deve apresentar uma mensagem de erro quando não for possível obter os dados meteorológicos.
- Os dados meteorológicos exibidos devem indicar claramente a cidade e a unidade de temperatura utilizada.
- O usuário deve poder consultar a previsão do tempo sem realizar autenticação.

## Requisitos Não-Funcionais

- A interface deve ser responsiva para smartphones, tablets e desktops.
- A aplicação deve ser compatível com os principais navegadores modernos (Chrome, Firefox, Edge).
- A busca deve apresentar resposta em até 3 segundos em 95% das consultas.
- A interface deve ser clara, consistente e fácil de utilizar.
- Os textos e controles devem possuir contraste suficiente e suporte básico à acessibilidade.
- A aplicação deve permitir navegação por teclado nos controles principais.
- A solução deve tratar falhas de comunicação com o serviço de dados sem expor detalhes técnicos ao usuário.
- A arquitetura deve permitir a substituição ou evolução do serviço externo de dados meteorológicos.
- A aplicação deve atender, no mínimo, ao nível AA da WCAG 2.1.
- As requisições de busca e previsão devem possuir timeout configurado, evitando carregamento indefinido.
- Quando o serviço meteorológico estiver indisponível, a aplicação deve apresentar uma mensagem amigável e permitir nova tentativa.

## Riscos

| Risco | Probabilidade | Impacto | Estratégia de mitigação |
|---|---|---|---|
| Serviço externo de dados meteorológicos pode ficar indisponível ou apresentar instabilidade | Alta | Alto | Isolar a integração em um serviço próprio, definir timeouts e retry controlado, mostrar mensagem amigável ao usuário e manter a UI funcional mesmo quando a API falhar. |
| Busca por nome pode retornar cidades homônimas ou resultados ambíguos | Média | Médio | Exibir uma lista de resultados com contexto adicional (estado/país), permitir seleção explícita e validar a cidade antes de consultar o clima. |
| Serviço externo pode impor limites de requisições | Média | Médio | Implementar cache de respostas, reduzir chamadas redundantes, usar debounce na busca e monitorar uso para evitar saturação. |
| Dados meteorológicos podem estar desatualizados ou incompletos | Média | Médio | Validar campos obrigatórios antes da renderização, tratar ausência de dados com fallback visual e alertar o usuário quando a informação estiver incompleta. |
| Conversão entre Celsius e Fahrenheit pode apresentar inconsistências de arredondamento | Média | Médio | Centralizar a conversão em uma função pura, escrever testes unitários para casos de borda e manter a mesma regra de arredondamento em toda a UI. |
| Aplicação pode apresentar problemas de legibilidade ou usabilidade em telas pequenas | Alta | Médio | Adotar design responsivo, priorizar informação essencial em mobile, usar espaçamento adequado e validar em vários tamanhos de tela. |
| Diferenças entre navegadores podem afetar comportamento ou apresentação da interface | Média | Médio | Validar em navegadores modernos suportados, evitar APIs experimentais e garantir fallbacks simples para componentes mais sensíveis. |
| Ausência de localização automática pode exigir que o usuário informe o nome exato ou suficientemente próximo da cidade | Média | Médio | Melhorar experiência de busca com sugestões e busca aproximada; exibir instruções de pesquisa quando não houver resultado. |

## Perguntas em Aberto

- A aplicação deve utilizar localização automática do dispositivo?
- Quais informações, além da temperatura, devem aparecer no clima atual?
- A previsão de cinco dias deve considerar dias corridos ou períodos de 24 horas?
- O usuário poderá salvar cidades favoritas?
- A cidade selecionada deve ser mantida entre acessos?
- Qual serviço fornecerá os dados meteorológicos?
- Existe limite esperado de usuários ou de requisições?
- A aplicação deverá funcionar parcialmente sem conexão com a internet?
- Quais navegadores e versões precisam ser oficialmente suportados?
- Há requisitos de identidade visual, marca ou tema?
- A aplicação deverá oferecer suporte a outros idiomas?
- Qual nível de acessibilidade deverá ser atendido?
- Como devem ser tratados resultados de busca com múltiplas cidades de mesmo nome?

## Decisões

- Fonte de dados: Open-Meteo (sem API key).
  - Justificativa: o serviço oferece acesso gratuito, sem necessidade de chave, e já atende às necessidades de geolocalização e previsão meteorológica do MVP.
  - Resolve: "Qual serviço fornecerá os dados meteorológicos?"

- "5 dias" = hoje + 4 dias.
  - Justificativa: define explicitamente a janela de previsão para o MVP, alinhando a implementação com a expectativa do usuário e com a disponibilidade de dados do fornecedor.
  - Resolve: "A previsão de cinco dias deve considerar dias corridos ou períodos de 24 horas?"

- Unidade padrão: Celsius.
  - Justificativa: é a convenção mais comum para o público do Brasil e reduz a fricção inicial de uso para usuários que não estão acostumados a Fahrenheit.
  - Resolve: a necessidade de definir a unidade inicial da interface e a expectativa do usuário sobre a unidade padrão.

- Sem autenticação e sem persistência de servidor.
  - Justificativa: o escopo inicial é uma consulta simples de clima; evitar autenticação e armazenamento no servidor reduz complexidade, custo e tempo de desenvolvimento.
  - Resolve: "O usuário poderá salvar cidades favoritas?", "A cidade selecionada deve ser mantida entre acessos?" e "Não será necessário criar contas de usuário na primeira versão?"

- Idioma da UI: pt-BR.
  - Justificativa: o público-alvo e a documentação do projeto indicam uso inicial em português do Brasil, o que melhora clareza e acessibilidade para os usuários.
  - Resolve: "A aplicação deverá oferecer suporte a outros idiomas?" e reforça a hipótese de idioma inicial da interface.

## Personas

### 1) Maria, viajante de negócios
- Objetivo principal: verificar rapidamente as condições climáticas de uma cidade antes de uma reunião, voo ou deslocamento.
- Contexto de uso: principalmente mobile, em movimento e com uso rápido e repetido; também pode consultar no desktop em momentos de planejamento.
- Métrica de sucesso: encontrar a cidade e a previsão em menos de 10 segundos, entendendo as condições sem navegar por múltiplas telas.

### 2) João, estudante universitário
- Objetivo principal: planejar a rotina acadêmica e os deslocamentos com base na previsão dos próximos dias.
- Contexto de uso: mobile no dia a dia, com uso frequente; desktop ocasionalmente para comparar previsões e organizar a semana.
- Métrica de sucesso: consultar a previsão de cinco dias de forma simples e entender rapidamente se haverá chuva, calor ou frio para o período.

### 3) Ana, mãe e planejadora de família
- Objetivo principal: decidir se o clima será adequado para passeios, rotina da família e atividades ao ar livre.
- Contexto de uso: predominantemente mobile, em casa e durante o deslocamento; também pode usar o desktop para planejamento rápido.
- Métrica de sucesso: entender a previsão do dia e dos próximos dias com clareza e rapidez, sem precisar interpretar dados complexos.

## Requisitos refinados

### Funcionais

- O usuário deve informar manualmente o nome da cidade a ser consultada.
- O sistema deve buscar cidades com base no texto informado pelo usuário.
- Quando houver mais de um resultado possível, o sistema deve apresentar uma lista de cidades para o usuário selecionar.
- O sistema deve permitir que o usuário selecione uma cidade da lista de resultados para consultar o clima.
- O sistema deve exibir o clima atual da cidade selecionada, incluindo pelo menos temperatura e condição meteorológica.
- O sistema deve exibir a previsão do tempo por dia para os próximos cinco dias, considerando hoje + 4 dias.
- Cada dia da previsão deve apresentar, no mínimo, a data, a temperatura mínima, a temperatura máxima e a condição meteorológica.
- O usuário deve poder alternar entre Celsius e Fahrenheit.
- Os valores de temperatura exibidos devem ser atualizados imediatamente após a troca de unidade.
- O sistema deve indicar claramente a cidade consultada e a unidade de temperatura selecionada.
- O sistema deve informar quando a cidade não for encontrada.
- O sistema deve mostrar estados de carregamento durante a busca e a consulta dos dados.
- O sistema deve apresentar uma mensagem de erro amigável quando não conseguir obter os dados meteorológicos.
- O usuário deve poder consultar a previsão do tempo sem autenticação.

### Não-funcionais refinados

- A interface deve ser responsiva para smartphones, tablets e desktops.
- A aplicação deve funcionar nos principais navegadores modernos: Chrome, Firefox e Edge.
- A busca e a consulta de previsão devem responder em até 3 segundos em 95% das consultas, em condições normais de rede.
- A interface deve seguir os princípios de usabilidade e clareza visual.
- A aplicação deve atender ao nível AA da WCAG 2.1 para contraste, navegação e acessibilidade básica.
- Os controles principais devem permitir navegação por teclado.
- O sistema deve tratar falhas de comunicação com o provedor de dados sem expor detalhes técnicos ao usuário.
- As requisições a serviços externos devem possuir timeout configurado para evitar indisponibilidade prolongada.
- O idioma da interface deve ser pt-BR.

## Critérios de aceite

- Critério 1: busca manual
  - Dado que o usuário digitou o nome de uma cidade válida, quando confirmar a busca, o sistema deve listar os resultados correspondentes.

- Critério 2: múltiplos resultados
  - Dado que a busca retorna mais de uma cidade possível, quando o usuário confirmar a consulta, o sistema deve apresentar uma lista para escolha explícita.

- Critério 3: cidade não encontrada
  - Dado que a busca não retorna nenhuma cidade, o sistema deve exibir uma mensagem informando que a cidade não foi encontrada e permitir nova tentativa.

- Critério 4: clima atual
  - Dado que uma cidade foi selecionada, o sistema deve apresentar o clima atual com temperatura e condição meteorológica.

- Critério 5: previsão de cinco dias
  - Dado que uma cidade foi selecionada, o sistema deve exibir a previsão diária para os próximos cinco dias, incluindo data, temperatura mínima, temperatura máxima e condição meteorológica.

- Critério 6: mudança de unidade
  - Dado que o usuário alterou a unidade de temperatura de Celsius para Fahrenheit, todas as temperaturas exibidas devem ser recalculadas e atualizadas na interface.

- Critério 7: loading e erro
  - Dado que a busca ou a consulta de dados está em andamento, o sistema deve exibir estado de carregamento.
  - Dado que a API não responde ou falha, o sistema deve exibir uma mensagem amigável e permitir nova tentativa.

- Critério 8: acessibilidade mínima
  - Dado que o usuário navega com teclado, os controles principais devem estar acessíveis e com foco visível.
  - Dado que a interface é usada em diferentes tamanhos de tela, o layout deve manter legibilidade e organização sem quebrar a apresentação.

## Suposições

- A aplicação será inicialmente disponibilizada em português do Brasil.
- O acesso aos dados meteorológicos será realizado por meio de um serviço externo.
- Não será necessário criar contas de usuário na primeira versão.
- O usuário informará manualmente a cidade que deseja consultar.
- A previsão exibirá dados diários agregados para cinco dias futuros.
- Celsius será a unidade padrão inicial.
- Fahrenheit será disponibilizado como unidade alternativa.
- A aplicação dependerá de conexão com a internet para realizar novas consultas.
- O serviço externo fornecerá dados suficientes para o clima atual e a previsão de cinco dias.
- O escopo inicial contempla uma única cidade por consulta.
---
mode: agent
description: 'Gera testes unitários (Vitest + Testing Library) a partir dos critérios de aceite.'
---

# Prompt — Gerar Testes

Você é o **Test Agent**. Derive os testes dos critérios de aceite em
`specs/weather-app-spec.md` e do código em `src/`.

## Tarefa

1. **Unitários** (`tests/unit/`):
   - Conversão de unidade (Celsius ↔ Fahrenheit)
   - Services com `mock` de rede (sucesso e falha)
   - Componentes nos estados loading / erro / vazio / sucesso

## Regras

- Teste comportamento, não implementação.
- Use queries acessíveis (`getByRole`, `getByLabelText`).
- Nunca chame a API real.
- Cubra explicitamente os edge cases da spec.
- Rode `pnpm test` e garanta que passa.

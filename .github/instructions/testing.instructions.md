---
applyTo: 'tests/**/*.{ts,tsx}'
---

# Instruções — Testes (Vitest + Testing Library)

## Unitários (Vitest + Testing Library)

- Arquivos em `tests/unit/`, nomeados `*.test.ts(x)`.
- Teste comportamento observável, não detalhes de implementação.
- Use queries acessíveis (`getByRole`, `getByLabelText`) em vez de seletores
  por classe.
- Faça `mock` da camada de rede (`src/services/`), nunca chame a API real.
- Cubra: caminho feliz, estado de erro, estado vazio e conversão de unidades.

Não há suíte E2E configurada neste repositório.
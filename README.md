# LVCRETIVS — Terapêutica Epistêmica do Confundimento

Aplicação científica e monografia interativa em português brasileiro (`pt-BR`) regida pelo protocolo **TRUTHMODE OCKHAM EPISTÊMICO v3.0**, dedicada à análise crítica do confundimento causal na avaliação de políticas públicas e sociais a partir de *De rerum natura* (Lucrécio).

## Arquitetura e Garantias Epistêmicas

- **Offline-First e Determinística:** Toda a leitura monográfica, renderização matemática local (KaTeX), busca textual, gráficos SVG e os **11 laboratórios interativos (a–k)** operam exclusivamente no navegador, sem chamadas externas ou dependência de LLM.
- **API Gemini Desativada no Cliente:** Nenhuma chave de API é exposta ou requisitada no cliente estático.
- **Regime Fail-Closed (`PROCESSAMENTO_INCOMPLETO`):** Não há selo de certificação global automática; entradas inválidas, cobertura zero, efeito zero ou `MAD = 0` produzem bloqueio explícito (`Indefinido`).
- **Separação Genealógica Estrita:** Distinção contínua entre texto antigo observado `[O]`, reconstrução histórico-semântica `[H]`, comentário acadêmico `[C]` e formalização contemporânea `[A/T]`.
- **Proteção CSV:** Exportações e importações locais de CSV sanitizam células com risco de injeção de fórmulas (`=`, `+`, `-`, `@`, `\t`, `\r`).

## Comandos Locais

```bash
# Instalar dependências
npm install

# Executar testes unitários determinísticos (matemática, DAG, Gate OCKHAM e integridade do corpus)
npx tsx --test src/math/lvcretivsMath.test.ts src/math/causalDagAndGate.test.ts src/data/dataIntegrity.test.ts

# Verificar tipagem, build de produção e lint
npm run build
npm run lint
```

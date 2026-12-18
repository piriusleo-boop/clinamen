# LVCRETIVS — Terapêutica Epistêmica do Confundimento na Avaliação de Políticas Públicas e Sociais

Aplicação web científica e pedagógica (React + TypeScript + Vite + Tailwind CSS + KaTeX) construída sob o regime normativo **TRUTHMODE OCKHAM EPISTÊMICO v3.0**.

## Arquitetura, Fluxo de Dados e Limites Declarados

- **Execução Local Determinística (sem chave/chamada à API Gemini):** Toda a leitura monográfica, renderização matemática local (`katex` com `trust: false` e `maxExpand: 1000`), busca paginada e execução dos **11 laboratórios interativos (a–k)** operam de forma determinística no navegador.
- **Não é declarada “Offline-First”:** As fontes tipográficas externas (`Google Fonts`) são carregadas via rede com fallback local do sistema, e não há Service Worker nem cache offline verificado.
- **Isolamento do Corpus Privado:** Os 7 arquivos Markdown de referência ficam isolados em `private_corpus/` (fora de `public/` e excluídos de `dist/`). O script `scripts/buildCorpusArtifacts.ts` valida UTF-8, calcula bytes, linhas Markdown e hashes SHA-256 exatos, inventaria as **14.861 URLs externas distintas** (723 domínios, todas marcadas `NÃO_ACESSADA`) e gera o índice estrutural de 1.010 seções em `src/data/generatedCorpusManifest.ts` e `src/data/generatedCorpusIndex.ts` sem republicar a tradução espanhola protegida por direitos autorais.
- **Estado Operacional Global: `PROCESSAMENTO_INCOMPLETO`:** Nenhuma certificação global automática é exibida; `F06` e `F07` compartilham linhagem documental (`200/200` linhas longas amostradas em comum); nenhuma política pública real foi auditada em microdados primários; toda decisão clínica, pública, financeira ou jurídica exige **revisão humana independente**.

## Comandos Executáveis

```bash
# 1. Regenerar manifesto criptográfico e índice integral a partir de private_corpus/
npx --yes tsx scripts/buildCorpusArtifacts.ts

# 2. Executar suíte determinística de testes unitários, segurança e integridade
npx --yes tsx --test src/math/lvcretivsMath.test.ts src/math/causalDagAndGate.test.ts src/data/dataIntegrity.test.ts src/utils/exportAndSecurity.test.ts

# 3. Verificar tipos TypeScript e gerar compilação de produção
npm run lint
npm run build
```

## Principais Módulos

- `src/math/lvcretivsMath.ts`: Curva quadrática `C(τ)` e risco ponderado `R(τ)` com escalonamento numérico seguro contra overflow (pesos extremos `1e200` e pesos isolados zero), matriz de confusão (`FP/N` vs. `FPR`, `FN/N` vs. `FNR`), superfície de sensibilidade `C(τ, λ)`, abstenção seletiva, Simpson, contramodelos, MAD, canal discreto de Shannon, limites de ATT, E-value, ICER/NMB, série documental PICS e proteção CSV anti-fórmula.
- `src/math/causalDagAndGate.ts`: Avaliador de DAGs restrito aos 4 presets acíclicos fixos com relato de violações simultâneas, definição explícita de `CDE(m)`, controles inaplicáveis desabilitados (incluindo latente `U`), portão estruturado `TRUTHMODE OCKHAM v3.0` com `RAZOR_GATE` comparativo e busca paginada.
- `src/utils/exportAndSecurity.ts`: Exportação integral em JSON, Markdown e CSV (todos os capítulos com os 12 campos, formalizações, tabelas, 5 setores, 20 etapas, 6 Livros, 101 tópicos, Claim Ledger C01–C18, Auditoria A–L, manifesto e matriz de cobertura) e sanitização defensiva de URL/HTML.

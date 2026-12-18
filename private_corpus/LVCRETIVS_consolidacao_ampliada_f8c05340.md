# LVCRETIVS — Método fenomenológico-causal de análise de dados, detecção de anomalias e mensuração multidimensional da confusão

Versão consolidada e ampliada. Especificação científica proposta, não software, validação empírica ou certificação. Regime falibilista, fail-closed, proveniência, identificação causal, refutação e parcimônia condicional.

## 1. Objeto e auditoria
O objeto é investigar a origem do desvio, distinguindo fenômeno, manifestação, dado, interpretação, regularidade, anomalia, erro, confundimento e conhecimento. O arquivo-base LVCRETIVS_metodologia_consolidada.md foi lido integralmente: 29.013 bytes, 236 linhas físicas, SHA-256 3ad9e5a90eccd4173ba87cedad30a0e742c685e4a2cbf649a0c7e63af85e8469. Suas 14 seções e dois apêndices são preservados integralmente ao final. As auditorias históricas ali reproduzidas não são auditorias desta execução. A pesquisa externa foi focalizada em passagens e resumos; não houve revisão sistemática, leitura integral de todos os artigos, execução de detectores ou validação clínica.

## 2. Duas cadeias e seis fundamentos
Cadeia causal: antecedentes → mecanismos → fenômeno → manifestação. Cadeia informacional: manifestação → percepção/instrumentação → mediação institucional → registro → processamento → interpretação → conhecimento provisório. A representação observada não deve ser presumida idêntica ao fenômeno investigado. Livros I–VI: constituição elementar; movimento e clinâmen; mente e julgamento; simulacros; transformação; pluralidade de explicações. Correspondências modernas são analogias, não atribuições de ciência contemporânea ao autor antigo.

## 3. Clinâmen e indeterminação
DRN II.216–293: desvio mínimo, sem lugar e tempo fixos, encontros entre partículas e discussão da necessidade e liberdade. II.04 é numeração dependente da edição. O clinâmen analítico δ_i=X_i−Xhat_i é resíduo, não confundidor, nem prova de indeterminismo. Distinguir indeterminação ontológica, epistemológica, incerteza estatística e inadequação do modelo. Um mecanismo determinístico desconhecido pode parecer imprevisível. Modelo candidato F_(t+1)=f(F_t,A_t,Z_t,U_t)+η_t; X_t=M_t(F_t,Z_t,U_t)+ε_t. F é fenômeno, A exposição, Z observáveis, U latentes, η perturbação do processo, M mediação, ε erro de observação. Decomposição aditiva candidata do resíduo em fenômeno, contexto, mediação, latente, modelo e ruído não é universal nem identificável automaticamente. Não inventar U.

## 4. Pluralidade causal e contramodelos
DRN V.526–533 e VI.703–711: preservar explicações naturais concorrentes quando a evidência não discrimina. A frase “o fenômeno observado não identifica, por si só, a causa” é síntese moderna, não citação literal. H_E={H_j: E compatível com H_j}; compatibilidade não é confirmação; causas podem coexistir. Contramodelo A: X~Bernoulli(0,5), Y=X. B: U~Bernoulli(0,5), X=U, Y=U. Ambos P(0,0)=P(1,1)=0,5 e demais células zero. Sob do(X=1), P(Y=1)=1 no A e 0,5 no B; sob do(X=0), 0 e 0,5. Efeitos 1 e 0. Logo distribuição observacional não identifica efeito. Mais dados da mesma distribuição não resolvem necessariamente o problema.

## 5. Pesquisa externa e contraste
- Texto latino DRN II.216–293: https://monumenta.ch/latein/text.php?hide_apparatus=1&inframe=1&level=4&links=1&rumpfid=Lucretius%2C+De+Rerum+Natura%2C+++++p2%2C+++++p6&tabelle=Lucretius — passagem recuperada.
- Stanford Encyclopedia of Philosophy, Lucretius: https://plato.stanford.edu/entries/lucretius/ — trechos sobre estrutura, simulacros e múltiplas explicações; não leitura integral.
- Hernán e Robins, Causal Inference: What If: https://www.hsph.harvard.edu/miguel-hernan/wp-content/uploads/sites/1268/2024/01/hernanrobins_WhatIf_2jan24.pdf — trecho sobre identificação e estimação, intercambialidade, positividade e consistência.
- VanderWeele, Ding e Mathur, Technical Considerations in the Use of the E-Value: https://doi.org/10.1515/jci-2018-0007 — resumo e trecho de formalização; sensibilidade ao confundimento não mensurado.
- Chen et al., SCID, Fine-grained multivariate time series anomaly detection via causal inference: https://doi.org/10.1016/j.knosys.2025.114765 — resumo editorial; representação causal espaço-temporal e contrafactual.
- Li et al., CausalTAD para trajetórias: https://arxiv.org/abs/2412.18820 — resumo; critério interventional de anomalia e preferência viária como causa comum.
- Wang et al., CausalTAD para dados tabulares: https://aclanthology.org/2026.emnlp-main.506/ — resumo; ordenação causal de colunas para LLM. Não confundir os dois trabalhos homônimos.
- Ensemble Variability as a Signal of Confounding in Medical Imaging Models: https://www.mdpi.com/2504-4990/8/6/146 — resumo e trechos metodológicos; sinais indiretos de shortcut learning sem rótulos explícitos do confundidor. Não identifica necessariamente a causa.

Detectores convencionais priorizam desvio; detectores causais investigam relações sob hipóteses; LVCRETIVS propõe integrar ainda contrato semântico, proveniência, mediação, pluralidade causal, curva de erro, abstenção e auditoria. Não se reivindica invenção da detecção causal, superioridade ou originalidade demonstrada. Referências P1–P6 do documento-base permanecem candidatas quando não verificadas nesta execução.

## 6. Cinco camadas de governança
1. Contratual: objeto, finalidade, população, unidade, granularidade, período, comparador, exposição, resultado, estimando, critério de anomalia e parada.
2. Proveniência: origem, versão, hash, data, localização, transformações, estado de verificação; preservar originais e conflitos. Hash comprova identidade digital, não verdade.
3. Semântica: referentes, significado, unidade, comparabilidade; distinguir fenômeno, manifestação, dado, regularidade, desvio, anomalia, artefato, confundidor, mediador, colisor, latente, erro e indeterminação.
4. Fenomenológica: reconstruir ambas as cadeias, incluindo mediação instrumental, institucional e intersubjetiva.
5. Inferencial e bloqueio: identificação, estimação, detecção, sensibilidade, refutação, validação e abstenção. Proveniência e semântica são transversais.

## 7. Cinco macroetapas operacionais
### 7.1 Descrição fenomenológica
Dado d_i=(valor, significado, tempo, unidade, proveniência, contexto). Documentar prontuário, ficha, sessão, entrevista, escala de dor, função, evento adverso, unidade, profissional, espera, diagnóstico, gravidade basal, duração da doença, sociodemografia, frequência e cointervenções quando disponíveis e pertinentes. Proteger privacidade, minimizar dados e controlar acesso. Resultado: dossiê, dicionário, inventário, qualidade, mediação e lacunas. Nexo: não atribuir ao fenômeno desvio produzido no registro.
### 7.2 Modelo causal
DAG A←Z→Y, A→Y, U→A e U→Y, A→M→Y, A→K←Y. Setas são hipóteses. Gravidade, duração, expectativa, vínculo, cointervenção, UBS e adesão têm papéis dependentes do tempo e estimando. Expectativa prévia pode confundir; posterior pode mediar. Seleção por retorno pode induzir viés. ATE=E[Y(1)−Y(0)]. Identificação precede estimação. Enumerar hipóteses e testes antes da seleção definitiva.
### 7.3 Operacionalização do confundimento
Padronização P(Y=y|do(A=a))=Σ_z P(Y=y|A=a,Z=z)P(Z=z), sob conjunto válido, consistência, positividade e intercambialidade. Estratificação, regressão, padronização, pareamento, propensão e(Z)=P(A=1|Z), ponderação inversa, estimação duplamente robusta e métodos longitudinais são candidatos; verificar suporte, equilíbrio e especificação. Latente: A=f_A(Z,U,ε_A), Y=f_Y(A,Z,U,ε_Y). Instrumentos exigem relevância, independência e exclusão, e condições adicionais conforme estimando; não recuperam necessariamente U. Proxies, modelos latentes, controles negativos, generativos, aprendizado causal profundo, ensembles e sensibilidade exigem hipóteses próprias. Não ajustar mediador indiscriminadamente ao estimar efeito total, nem condicionar colisor sem justificativa. Não imputar causas por IA.
### 7.4 Detecção robusta
Regularidade por estatística robusta, regressão, séries, densidade, multivariada, modelos de estado, pontos de mudança, Isolation Forest, LOF ou autoencoders conforme dados. Escore |δ_i−mediana(δ)|/(1,4826 MAD(δ)), MAD=mediana(|δ−mediana(δ)|), denominador positivo, normalização aproximada sob normalidade. Preservar S0 e S1; ΔS=S0−S1 somente em escalas comparáveis. Persistência sugere robustez ao ajuste específico; desaparecimento pode ser explicação ou mascaramento; aumento pode ser revelação ou artefato. E-value para RR≥1: RR+sqrt(RR(RR−1)); RR=2 resulta 3,414213562373095. Não aplicar diretamente a AUC, escore ou resíduo. Delirium, sedação e fragilidade são candidatos contextuais, ausência e pertinência exigem verificação.
### 7.5 Interpretação falibilista
Distinguir anomalia substantiva, resposta incomum, artefato de registro/instrumento/semântica, contexto legítimo, confundimento, modelo inadequado, mudança estrutural, causas múltiplas e indeterminação. Resposta real não prova efeito terapêutico individual. Exigir evidência discriminante e revisão humana. A anomalia é discrepância sob referência, sua causa é hipótese até demonstração.

## 8. Curvas e confusão multidimensional
C(τ)=P(Yhat_τ≠Y), Yhat_τ=1[S≥τ], estimador (FP+FN)/N. FPR=FP/(FP+VN), FNR=FN/(FN+VP), π=P(Y=1), C=(1−π)FPR+πFNR, balanceada (FPR+FNR)/2 quando ambas classes existem. Matriz em limiar fixo; curva varia limiar. Modelo sintético C=.42(1−τ)^2+.58τ²=τ²−.84τ+.42, derivadas 2τ−.84 e 2; mínimo τ=.42, C=.2436. Tabela e curvas completas preservadas no apêndice. R=wFP(1−π)FPR+wFNπFNR; a=wFP(1−π), b=wFNπ; no quadrático mínimo a/(a+b), risco ab/(a+b), pesos não negativos e soma positiva. Custos exigem justificativa. C(τ|z), marginal ΣC(τ|z)P(z), padronizada ΣC(τ|z)q(z) com suporte. ΔC=C0−C1 não prova remoção causal. Superfície sintética C(τ,λ)=.42(1−τ)^2+.58τ²+.12λτ(1−τ); mínimo (.84−.12λ)/(2(1−.12λ)); λ não é confundimento estimado. Minimax argmin_τ sup_λ R(τ,λ), cenários justificados. Abstenção: cobertura e erro seletivo conjuntamente; multiclasse 1−traço(M)/N. Oito dimensões: ontológica, semântica, instrumental, estatística, classificatória, causal, temporal e epistemológica; preservar vetor e denominadores, não agregar sem validação. Ausência de referência não é zero. Visualizações do chat são representadas aqui por fórmulas, tabelas e descrições, não controles executáveis.

## 9. Protocolo de vinte etapas e bloqueios
| Etapa | Operação e nexo | Bloqueio |
|---|---|---|
|1|Delimitar objeto e contrato|Referente indefinido|
|2|Decompor unidades e dados|Granularidade incompatível|
|3|Auditar proveniência|Fonte não verificável|
|4|Reconstruir mediação|Instrumento desconhecido|
|5|Validar semântica e qualidade|Conflito não resolvido|
|6|Estimar regularidade|Referência insuficiente|
|7|Investigar transformação|Regime incomparável|
|8|Enumerar hipóteses|Alternativas não examinadas|
|9|Construir DAG|Estrutura causal não fundamentada|
|10|Identificar estimando|Não identificação|
|11|Ajustar observáveis|Sem suporte ou conjunto válido|
|12|Investigar latentes|Hipóteses insuficientes|
|13|Calcular clinâmen|Escore inválido|
|14|Classificar preliminarmente|Critério ausente|
|15|Comparar detectores|Escalas ou amostras incompatíveis|
|16|Mensurar curva|Referência classificatória ausente|
|17|Sensibilidade e dimensões|Cenários sem fundamento|
|18|Refutar e aplicar parcimônia|Alternativas indistinguíveis|
|19|Validar independentemente|Teste ausente ou falho|
|20|Síntese e revisão|Conclusão excede evidência|

Bloqueio é localizado: não identificação causal não impede descrição válida. Estados OBSERVADO, CALCULADO, ESTIMADO, NÃO_VERIFICADO, CONFLITANTE, INSUFICIENTE. Operacionais PROCESSADO, NÃO_PROCESSADO, PROCESSAMENTO_INCOMPLETO, ACESSO_INDISPONÍVEL. Registrar alegação, evidência, método, pressupostos, alternativas, estado, limite, revisão e condição de reabertura. Dez tipos de anomalia preservados: elementar, relacional, contextual, coletiva, temporal, semântica, instrumental, estrutural, epistemológica, emergente.

## 10. Aplicação ilustrativa às PICS
Totais documentais não revalidados: 2022 4.203.243; 2023 5.795.791; 2024 7.156.703 procedimentos. Crescimento calculado por código 70,26622063011823%, arredondado 70,27%. Não implica aumento de pessoas, demanda, eficácia, anomalia ou efeito de política. Investigar oferta, utilização, registro, classificação, frequência, composição territorial e mudança institucional. Necessários denominadores, desagregação, histórico, contexto, comparador e referência. Exemplo clínico hipotético: dor 8→3, redução 5 pontos; se esperada redução 2, resíduo de melhora 3 pontos. Hipóteses: resposta real, regressão à média, história natural, cointervenção, expectativa, medição ou seleção. Não atribuir efeito à PIC sem desenho identificador.

## 11. Validação e refutação
Comparar M0 convencional, M1 semântica, M2 mediação, M3 contexto, M4 ajuste observável, M5 latentes, M6 completo com sensibilidade e abstenção. Pré-especificar desfechos, custos, margem de benefício, amostras e parada. Separar treino, validação e teste por tempo, pessoa e instituição quando pertinente; evitar vazamento; testar externamente e por ablação. Métricas precisão, recall, especificidade, F1, AUROC, AUPRC, erro total/balanceado, custo, cobertura, erro seletivo, estabilidade e intervalos. Simular mecanismos conhecidos para validar recuperação causal separadamente. Refutadores: ausência de benefício relevante, piora, vieses, mascaramento, instabilidade. Parcimônia apenas após suficiência e não para resolver não identificação. Critério de parada: evidência suficiente, orçamento pré-definido esgotado ou bloqueio identificável, com registro de pendências. Não demonstrada novidade, eficácia ou generalização.

## 12. Síntese e limites
Leitura do MD PROCESSADO; pesquisa focalizada PROCESSAMENTO_INCOMPLETO quanto à revisão integral externa; validação empírica NÃO_PROCESSADO; novidade e superioridade NÃO_VERIFICADO. A arquitetura em cinco camadas, o contramodelo e os bloqueios são propostas de consolidação, não resultados de testes. O núcleo é investigar a origem do desvio sem converter aparência estatística em causa. Abaixo preserva-se integralmente o documento-base, inclusive suas tabelas, referências, ressalvas e apêndices. Este arquivo contém a consolidação substantiva, não transcrição literal da interface do chat.

---
# Apêndice integral — Documento-base recebido

# LVCRETIVS — Método fenomenológico-causal de detecção de anomalias e mensuração multidimensional da confusão

## 1. Objeto e estatuto
Reconstrução contemporânea da filosofia natural de Lucrécio aplicada à análise de dados. Fenômeno ≠ dado ≠ interpretação; desvio ≠ anomalia ≠ erro; associação ≠ causalidade. Não atribuir estatística moderna ao autor antigo. Proposta metodológica, não software nem validação experimental.

## 2. Corpus e auditoria
Leitura integral dos dois MD atuais e consideração do texto do usuário. Curva: 7157 bytes, 67 linhas, SHA-256 dec1b42a629075d5f339eed35b3e1accf6c226027d580bb5fed0194fe69d8b50. Preliminar: 7674 bytes, 56 linhas, SHA-256 ebc7ba37a3bd359e3688d8119f0c66ebde75a746feef76448744a7d7de6864a8. As referências internas e os anexos de trabalhos anteriores não foram reabertos. Os dois documentos são reproduzidos integralmente nos apêndices para preservar todos os dados e ressalvas originais. As afirmações históricas de execução nesses apêndices não descrevem a execução atual.

## 3. Fundamentos filosóficos
| Livro | Fundamento | Aplicação contemporânea |
|---|---|---|
| I | Átomos e vazio | Decomposição elementar |
| II | Movimento e clinamen | Investigação do desvio e emergência |
| III | Mente e julgamento | Controle interpretativo |
| IV | Simulacros | Mediação instrumental |
| V | Formação e transformação | Mudança estrutural |
| VI | Explicações naturais | Hipóteses concorrentes |

Dado elementar $d_i=(v_i,s_i,t_i,u_i,p_i,c_i)$: valor, significado, tempo, unidade, proveniência e contexto. A granularidade precisa ser explicitada. Um registro não equivale necessariamente a uma entidade. O simulacro é analogia, não identidade física. Fenômeno → manifestação → instrumentação → registro → interpretação → conhecimento. Cada transição pode introduzir confusão. $X_t=M_t(F_t)+\varepsilon_t$; mudança em X não implica mudança em F. O registro correto não garante julgamento correto. Mudanças de distribuição, composição, instrumento, significado e regime podem ser legítimas. O clinamen analítico $\delta_i=x_i-\widehat x_i$ é resíduo, não confundidor. A pluralidade de explicações preserva $\mathcal H_E=\{H_j:E\text{ compatível com }H_j\}$; compatibilidade não é confirmação, e causas podem coexistir.

## 4. Correções de consistência
Simulacro/dado e clinamen/desvio são analogias. Clinamen/confundidor latente não são equivalentes. Resíduo pode resultar de ruído, erro instrumental, modelo inadequado, mudança real ou variável omitida. Confundimento causal, confusão classificatória e confusão epistemológica são distintos. Ajustar todas as variáveis pode introduzir viés. Instrumentos podem identificar efeitos sob hipóteses, não necessariamente estimar o confundidor. Fatores latentes não são automaticamente causas. SCID e CausalTAD são candidatos bibliográficos não verificados nesta execução. A curva de erro não mede diretamente confundimento causal. Superioridade e originalidade não demonstradas.

## 5. Modelo causal
DAG elementar A ← Z → Y, com possível A → Y. A é exposição, Y resultado, Z causa comum. Definir efeito, população, intervenção, comparação, resultado e período antes de classificar confundidores. Variável contextual não é necessariamente confundidor. P(Y|A=a) não equivale necessariamente a P(Y|do(A=a)). Mediador A → M → Y: ajustar pode remover parte do efeito total. Colisor A → K ← Y: condicionar pode abrir associação espúria. Ajuste discreto válido: $P(Y=y|do(A=a))=\sum_zP(Y=y|A=a,Z=z)P(Z=z)$. Exige estrutura adequada, consistência, positividade e intercambialidade condicional. Métodos candidatos: estratificação, regressão, padronização, propensão, pareamento, efeitos fixos (não eliminam confundimento temporal automaticamente).

Latente U: $A=f_A(Z,U,\varepsilon_A)$; $Y=f_Y(A,Z,U,\varepsilon_Y)$. Modelos latentes, generativos, instrumentos, proxies, controles negativos, sensibilidade e aprendizado causal profundo exigem hipóteses próprias. Não fabricar valores de U. Modelo integrado $X_t=M_t(F_t,Z_t,U_t)+\varepsilon_t$, $F_t=f(A_t,Z_t,U_t,\eta_t)$. Decomposição aditiva candidata do resíduo em componentes do fenômeno, mediação, contexto, latente, modelo e ruído não é identidade universal nem garante identificação separada.

## 6. Curva classificatória
$\widehat Y_\tau=\mathbf1[S(X)\ge\tau]$, $C(\tau)=P(\widehat Y_\tau\ne Y)$, estimador $(FP+FN)/N$, N=VP+VN+FP+FN>0. FPR=FP/(FP+VN), FNR=FN/(FN+VP). Prevalência π: $C=(1-\pi)FPR+\pi FNR$. Balanceada $(FPR+FNR)/2$ quando ambas as classes existem. Matriz é avaliação em um limiar; curva varia limiar. Referência imperfeita limita interpretação.

Modelo sintético: $C_{FP}=0,42(1-\tau)^2$, $C_{FN}=0,58\tau^2$, $C=\tau^2-0,84\tau+0,42$. Derivada $2\tau-0,84$, segunda derivada 2; mínimo 0,42 e 24,36%. Componentes são proporções do total, não taxas condicionais. Tabela recalculada computacionalmente:

| Limiar | FP/N | FN/N | Total |
|---:|---:|---:|---:|
|0|42,00%|0,00%|42,00%|
|0,20|26,88%|2,32%|29,20%|
|0,40|15,12%|9,28%|24,40%|
|0,42|14,13%|10,23%|24,36%|
|0,60|6,72%|20,88%|27,60%|
|0,80|1,68%|37,12%|38,80%|
|1|0,00%|58,00%|58,00%|

Risco ponderado $R=w_{FP}(1-\pi)FPR+w_{FN}\pi FNR$. No modelo quadrático, $a=w_{FP}(1-\pi)$, $b=w_{FN}\pi$, mínimo em $a/(a+b)$ e risco mínimo $ab/(a+b)$, com pesos não negativos e soma positiva. Não é necessariamente probabilidade. Curvas reais podem ter degraus e múltiplos mínimos.

## 7. Ampliação causal
$C(\tau|Z=z)=P(\widehat Y_\tau\ne Y|Z=z)$; marginal $\sum_z C(\tau|z)P(z)$; padronizada $C_q=\sum_z C(\tau|z)q(z)$ com suporte suficiente. Padronização não garante causalidade. Comparar detector convencional S0 e ajustado S1: $\Delta C=C_0-C_1$ em condições comparáveis; diferença positiva não prova remoção causal de confundimento. Exemplo sintético de curvas, em percentuais, para limiares 0 a 1 por 0,1: convencional [42,34.6,29.2,25.8,24.4,25,27.6,32.2,38.8,47.4,58]; ajustado [42,30,22,16,13,14,18,25,35,46,58]. Não são resultados empíricos.

Superfície de sensibilidade $C(\tau,\lambda)=P_\lambda(\widehat Y_\tau\ne Y)$. Exemplo arbitrário $0,42(1-\tau)^2+0,58\tau^2+0,12\lambda\tau(1-\tau)$, λ entre 0 e 1; mínimo em $(0,84-0,12\lambda)/(2(1-0,12\lambda))$. Regra robusta candidata $\arg\min_\tau\sup_{\lambda\in\Lambda}R(\tau,\lambda)$; justificar cenários. Não interpretar λ como magnitude real estimada.

## 8. Confusão multidimensional
| Dimensão | Indicador candidato |
|---|---|
| Ontológica | Discordância de entidades verificadas |
| Semântica | Incompatibilidades conceituais |
| Instrumental | Erro frente a padrão calibrado |
| Estatística | Erro preditivo fora da amostra |
| Classificatória | (FP+FN)/N |
| Causal | Discordância frente a referência causal identificada |
| Temporal | Incompatibilidades temporais |
| Epistemológica | Alegações sem suporte suficiente |
Preservar vetor. Agregar somente com normalização, pesos e validação justificados. Ausência de evidência não é zero. Abstenção ⊥: cobertura Q=P(classificado), erro seletivo P(erro|classificado), reportar conjuntamente. Multiclasse C=1−tr(M)/N.

## 9. Vinte etapas operacionais
Ampliação proposta das dez etapas originais. Fluxo reversível, preservando versões e evidências.

| Etapa | Operação e resultado | Nexo lógico |
|---|---|---|
| 1 Delimitação | Fenômeno, população, unidade, período, finalidade e critérios; contrato semântico | Não detectar sem definir referente |
| 2 Decomposição | Valor, significado, tempo, unidade, contexto, proveniência; granularidade e entidades | Comparar unidades identificadas |
| 3 Proveniência | Fonte, versão, transformações, correções e originais | Distinguir registro de fenômeno |
| 4 Mediação | Sensores, protocolos, amostragem, armazenamento, pré-processamento; modelo M | Desvio pode surgir na mediação |
| 5 Semântica e qualidade | Ausências, duplicidades, unidades, classificação, conflitos; base validada | Cálculo correto pode ter significado falso |
| 6 Regularidade | Modelo esperado por estatística robusta, regressão, densidade ou séries temporais; usar histórico disponível | Desvio depende de referência |
| 7 Transformação | Regimes, tendências, sazonalidade, composição, mudanças institucionais | Referência obsoleta produz alertas |
| 8 Hipóteses | Causas concorrentes, evidências favoráveis e contrárias, testes discriminantes | Associação não seleciona causa |
| 9 DAG | Exposição, resultado, confundidores, mediadores, colisores, seleção | Ajuste depende de estrutura |
| 10 Identificação | Efeito, condições e conjunto de ajuste; identificar ou declarar insuficiência | Estimação não resolve não identificação |
| 11 Observáveis | Medir e ajustar confundidores fundamentados | Bloquear caminhos não causais válidos |
| 12 Latentes | Proxies, instrumentos, modelos, sensibilidade; preservar indeterminação | Postular não é demonstrar |
| 13 Clinamen | Resíduo e escore de desvio | Escore não é causa |
| 14 Classificação preliminar | Inventário de anomalias candidatas | Orientar diagnóstico |
| 15 Comparação | Escores antes/depois do ajuste; preservar ambos | Persistência ou desaparecimento não prova causa |
| 16 Curva | Referência, curva total, balanceada, ponderada, contextual | Sem referência não há erro empírico |
| 17 Sensibilidade | Limiar, custos, prevalência, modelos e confundimento; oito dimensões | Dependência de hipóteses limita conclusão |
| 18 Refutação | Evidência contrária e parcimônia após suficiência | Não selecionar causa arbitrariamente |
| 19 Validação | Teste independente, temporal, externo, ablação e incerteza | Coerência não implica eficácia |
| 20 Síntese | Evidência, inferência, limitações, revisão humana | Conhecimento proporcional ao suporte |

Escore robusto candidato: $|\delta_i-\operatorname{mediana}(\delta)|/(1,4826 MAD(\delta))$, denominador positivo e adequação verificada. Categorias: elementar, relacional, contextual, coletiva, temporal, semântica, instrumental, estrutural, epistemológica e emergente; não mutuamente exclusivas.

## 10. Diagnóstico e interpretação
Anomalia genuína requer evidência substantiva; artefato instrumental requer evidência da mediação; artefato semântico requer incompatibilidade verificada; variação contextual requer comparação válida; confundimento requer fundamentação causal; inadequação do modelo requer avaliação independente; mudança estrutural requer evidência temporal; causas múltiplas requerem investigação das interações; indeterminação preserva alternativas. Fluxo: detectar → verificar registro e semântica → verificar mediação → investigar contexto e causas → buscar evidência discriminante → validar ou abster-se. Estados: OBSERVADO, CALCULADO, ESTIMADO, NÃO_VERIFICADO, CONFLITANTE, INSUFICIENTE.

## 11. PICS
2022: 4.203.243; 2023: 5.795.791; 2024: 7.156.703 procedimentos. Recalculado por código: (7156703/4203243−1)×100=70,26622063011823%, arredondado 70,27%. Fonte administrativa não revalidada. Procedimentos não equivalem a usuários ou demanda. Hipóteses: oferta, utilização, registro, classificação, frequência, composição territorial e mudança institucional. Para efeito de política de expansão, capacidade prévia, financiamento, população e condições institucionais são candidatos, não confundidores demonstrados. Três totais anuais não permitem curva empírica, identificação causal ou estimação de latentes. Necessários dados desagregados, denominadores, contexto, histórico e referência.

## 12. Validação e falseabilidade
Hipótese: reconstrução da mediação, semântica, contexto e tratamento causal podem melhorar identificação da origem dos desvios. Comparar M0 detector convencional; M1 semântica; M2 mediação; M3 contexto; M4 ajuste observável; M5 latentes; M6 método completo com sensibilidade e abstenção. Mesmas condições de treino/teste, custos e referência; validação temporal, externa, ablação e intervalos. Métricas: precisão, recall, especificidade, F1, AUROC, AUPRC, confusão total e balanceada, custo, cobertura, erro seletivo, estabilidade. Validar causalidade separadamente com mecanismos simulados conhecidos ou desenhos identificados. Refutador: ausência de benefício relevante pré-especificado, piora, vieses adicionais, mascaramento de anomalias ou instabilidade. Não confundir ausência de evidência com prova de inferioridade. Originalidade potencial da integração, não invenção dos instrumentos matemáticos.

## 13. Bibliografia e limites
Preservar prioridades P1–P6 do apêndice preliminar. Romele, Tsouna e coletânea Epicureanism and Scientific Debates são referências indiretas do apêndice curva. SCID e CausalTAD são candidatos mencionados pelo usuário, sem verificação atual de identidade, método ou desempenho. Não houve nova pesquisa bibliográfica externa, validação empírica, revisão humana ou demonstração de novidade. Leitura dos MD: PROCESSADO. Validação científica global: PROCESSAMENTO_INCOMPLETO. As visualizações interativas do chat são representadas neste arquivo por suas fórmulas, dados e descrições, não por controles executáveis. O arquivo consolida o conteúdo substantivo, não é transcrição literal do chat.

## 14. Síntese
Seis princípios: constituição elementar; investigação do desvio; distinção percepção/julgamento; mediação fenomenológica; transformação; pluralidade causal. Fenômeno → representação → regularidade → clinamen analítico → hipóteses causais → mensuração da confusão → refutação e validação → conhecimento. A contribuição é uma proposta de investigação da origem do desvio, não uma garantia de recuperação da causa verdadeira.

---
# Apêndice A — Documento original: curva de confusão
# LVCRETIVS — Fundamentação filosófica, epistemológica e matemática da curva de confusão

## 1. Delimitação
A investigação integra a contribuição de Tito Lucrécio Caro, particularmente De rerum natura, à análise de dados, identificação de anomalias e mensuração da confusão. Distingue fenômeno, manifestação, percepção, mediação instrumental, representação, interpretação, classificação e conhecimento. Trata-se de reconstrução contemporânea, não de atribuição de estatística moderna a Lucrécio.

## 2. Fundamento filosófico
| Livro | Fundamento | Aplicação proposta |
|---|---|---|
| I | Átomos e vazio | Decomposição elementar |
| II | Movimento, composição e clinamen | Variação, desvio e emergência |
| III | Materialidade da mente | Cognição e julgamento |
| IV | Simulacros e percepção | Mediação e erro interpretativo |
| V | Formação e transformação | Mudança estrutural |
| VI | Explicações naturais | Hipóteses causais concorrentes |

Dado elementar: $d_i=(v_i,s_i,t_i,u_i,p_i,c_i)$, respectivamente valor, significado, tempo, unidade, proveniência e contexto. Clinamen analítico: $\delta_i=x_i-\widehat x_i$. Desvio não equivale a erro; pode indicar mudança real, modelo inadequado ou falha de registro.

O Livro IV, 379–386, distingue percepção de luzes e sombras e julgamento acerca do objeto, conforme o capítulo Lucretius’ Epistemological Language da coletânea Epicureanism and Scientific Debates, pp. 109–111. Um registro correto pode receber interpretação equivocada.

Fenômeno → manifestação → percepção e instrumentação → registro → interpretação → conhecimento. Cada transição pode introduzir confusão.

Voula Tsouna, The Method of Multiple Explanations Revisited, pp. 243–244, examina DRN V 526–533 e VI 703–711: preservar explicações alternativas quando não discrimináveis pelas evidências. $\mathcal H_E=\{H_j:E\text{ compatível com }H_j\}$. Compatibilidade não é confirmação; a aplicação moderna admite causas simultâneas e interações.

## 3. Hermenêutica digital
Romele, Digital Hermeneutics (2020), abertura e introdução da parte I, pp. 1–22, distingue realidade e representação digital. $X_t=M_t(F_t)+\varepsilon_t$: fenômeno F, mediação M, registro X, resíduo. Mudança em X não demonstra mudança equivalente em F. A discussão de Shannon, pp. 25–26, distingue sintaxe, significado e referência; erro classificatório não esgota confusão epistemológica.

## 4. Formalização
$\widehat Y_\tau=\mathbf 1[S(X)\ge\tau]$. Curva de confusão classificatória: $C(\tau)=P(\widehat Y_\tau\ne Y)$. Estimador: $(FP+FN)/N$, com $N=VP+VN+FP+FN>0$. Zero significa concordância com referência, não garantia de verdade. Para prevalência $\pi=P(Y=1)$, $C=(1-\pi)FPR+\pi FNR$, com $FPR=FP/(FP+VN)$ e $FNR=FN/(FN+VP)$. Confusão balanceada: $(FPR+FNR)/2$, quando ambas as classes existem.

## 5. Modelo ilustrativo
$C_{FP}=0,42(1-\tau)^2$, $C_{FN}=0,58\tau^2$. São proporções do total, não taxas condicionais. $C=\tau^2-0,84\tau+0,42$. Derivada $2\tau-0,84$; segunda derivada 2; mínimo em 0,42, com confusão 24,36%. Generalização ilustrativa: $C=(1-\pi)(1-\tau)^2+\pi\tau^2$, mínimo em $1-\pi$. Não há dados empíricos. Curvas reais podem ter degraus, assimetrias e múltiplos mínimos.

| Limiar | FP | FN | Total |
|---:|---:|---:|---:|
| 0,00 | 42,00% | 0,00% | 42,00% |
| 0,20 | 26,88% | 2,32% | 29,20% |
| 0,40 | 15,12% | 9,28% | 24,40% |
| 0,42 | 14,13% | 10,23% | 24,36% |
| 0,60 | 6,72% | 20,88% | 27,60% |
| 0,80 | 1,68% | 37,12% | 38,80% |
| 1,00 | 0,00% | 58,00% | 58,00% |

## 6. Ponderação
$R(\tau)=w_{FP}(1-\pi)FPR+w_{FN}\pi FNR$. Pesos monetários produzem custo esperado por observação. No exemplo quadrático, $\tau^*=w_{FP}(1-\pi)/(w_{FP}(1-\pi)+w_{FN}\pi)$, para pesos não negativos e denominador positivo. Minimizar frequência e custo são objetivos distintos.

## 7. Confusão multidimensional
| Dimensão | Objeto | Indicador candidato |
|---|---|---|
| Ontológica | Identidade do fenômeno | Discordância de entidades verificadas |
| Semântica | Significado | Proporção de incompatibilidades conceituais |
| Instrumental | Mediação | Erro frente a padrão calibrado |
| Estatística | Regularidade | Erro de previsão fora da amostra |
| Classificatória | Decisão | (FP+FN)/N |
| Causal | Mecanismo | Discordância frente a referência causal identificada |
| Temporal | Comparabilidade | Proporção de registros temporalmente incompatíveis |
| Epistemológica | Suporte | Proporção de alegações sem suporte suficiente |

Preservar vetor de indicadores; agregação ponderada somente após normalização justificada, pesos explícitos e validação. Ausência de referência implica não verificável, não zero. Incerteza probabilística e confusão são distintas. Para K classes, C=1−traço da matriz/N. Para abstenção, reportar cobertura e erro condicional aos casos classificados.

## 8. Aplicação ilustrativa às PICS
O MD preliminar registra 4.203.243 procedimentos (2022), 5.795.791 (2023) e 7.156.703 (2024). Não revalidados na fonte administrativa. Aumento acumulado calculado: 70,27%. Não estabelece anomalia, aumento equivalente de usuários, demanda ou causalidade. Hipóteses: oferta, utilização, registro, classificação, frequência, distribuição territorial, composição e mudança institucional. Sem referência de classificação não há curva empírica calculável.

## 9. Protocolo de validação
Delimitar fenômeno; decompor dados; reconstruir mediação; validar semântica; estimar regularidade; detectar desvio; medir confusão; investigar dimensões; refutar hipóteses; validar conhecimento. Comparar detector convencional com método ampliado, em amostras independentes, com validação temporal, ablação, custos, cobertura e intervalos de incerteza. Refutador: ausência de melhoria relevante pré-especificada ou piora. Novidade e superioridade não verificadas. A curva classificatória é taxa de erro em função do limiar; não reivindicar invenção dessa matemática.

## 10. Corpus e limites
Três anexos disponíveis: LVCRETIVS_metodo_fenomenologico_preliminar (1).md (lido integralmente); Digital Hermeneutics (177 páginas); Epicureanism and Scientific Debates (349 páginas). Extração textual executada nos dois PDFs, total de 526 páginas. Inspeção semântica seletiva, não leitura integral humana ou visual de todas as páginas. Páginas com menos de 50 caracteres extraídos: Romele 1 e 177; coletânea 45, 71, 111, 217, 263, 283, 315, 341 e 349; conteúdo visual não verificado integralmente. Os seis arquivos citados pelo MD são referências de trabalho anterior, não anexos atuais. Não houve pesquisa externa, validação empírica ou revisão humana. Estado operacional: PROCESSAMENTO_INCOMPLETO. Proposta matemática e conceitual, não relatório científico certificado. A exigência de leitura exaustiva não foi satisfeita; este arquivo consolida a análise parcial e não constitui reprodução literal de todos os elementos gráficos interativos da resposta.


---
# Apêndice B — Documento original: método preliminar

# LVCRETIVS — Método lucreciano de análise fenomenológica e detecção de anomalias

**Relatório preliminar.** Cobertura parcial; processamento incompleto quanto à revisão semântica integral, pesquisa bibliográfica e validação empírica.

## 1. Objeto
Integrar filosofia natural lucreciana, fenomenologia da mediação e ciência de dados. PICS é exemplo, não limite. Átomo = dado é analogia, não identidade física. Clinamen é inspiração heurística, não algoritmo antigo.

## 2. Corpus
Seis arquivos foram integralmente carregados e decodificados; dois registros da conversa são duplicatas digitais. A inspeção semântica foi parcial. Inventário SHA-256:

- Lucrecio_Conversa_Registro_Parcial (1).md: `ae61293d28a908f57899176dc6db61c7fb0a815a2231eb5920f77d6a88e9164e`
- Lucrecio_Conversa_Registro_Parcial.md: `ae61293d28a908f57899176dc6db61c7fb0a815a2231eb5920f77d6a88e9164e`
- Lucrecio_De_Rerum_Natura.md: `88780438a7821b4b6084c4eb9961dc4098faa547514a979776640be70c540c83`
- RELATORIO_CONSOLIDADO_LVCRETIVS_PRAMANA_PICS_70_2026-12-17 (1).md: `1aae9081a396b8001128c705827e9e6f4cc2d8f6e117f403d415d0394cf7fffa`
- RELATORIO_LUCRECIO_PRAMANA_PICS_70_POR_CENTO (1).md: `4428c01b8e830ed6c8a09f404e2609e62e81aca5b627df3ea8da91a81b105425`
- classifica_o_por_prioridade_e_obras_de_refer_ncia_lucr_cio_an_lise_de_dados_e_fenomenologia.md: `14fd070d1d5f36313668570932b714ef8c8cbe82ddf37e97c2fd49530c812a0a`

## 3. Fundamento filosófico
Livro I: unidades elementares e vazio; II: movimento, composição e clinamen; III: mente; IV: simulacros, percepção e juízo; V: formação e transformação; VI: explicações naturais. Correspondências propostas: dado elementar, variação, cognição, mediação instrumental, mudança estrutural, hipóteses concorrentes. A interpretação acadêmica consultada na Stanford Encyclopedia of Philosophy distingue o desvio atômico e sua controvertida relação com liberdade. Não atribuir estatística ou fenomenologia moderna a Lucrécio.

## 4. Modelo fenomenológico
Fenômeno → manifestação → instrumento → registro → análise → conhecimento. Um desvio no registro não implica desvio no fenômeno. O dado elementar d=(valor, significado, tempo, unidade, proveniência, contexto) depende da granularidade. O clinamen analítico pode ser representado por delta = observado − esperado; não equivale necessariamente a erro. Modelo observacional proposto X_t=M_t(F_t)+epsilon_t: fenômeno, mediação e resíduo podem mudar, e sua separação exige identificação.

## 5. Curva da confusão
Proposta, não definição recuperada dos anexos: C(tau)=P(classificação sob limiar tau diferente da referência). Estimador (FP+FN)/(TP+TN+FP+FN). A curva depende de referência válida, prevalência, limiar e custos. Ilustração arbitrária: FP(t)=0,42(1−t)^2, FN(t)=0,58t^2, C=FP+FN, com t entre 0 e 1. Não é resultado empírico. Dimensões adicionais: semântica, ontológica, instrumental, estatística, classificatória, causal, temporal e epistemológica; preservar vetor antes de agregar. Não confundir com matriz de confusão ou incerteza probabilística.

## 6. Método em dez etapas
1. Delimitação fenomenológica.
2. Decomposição elementar.
3. Reconstrução da mediação.
4. Validação semântica.
5. Reconstrução da regularidade.
6. Detecção do clinamen.
7. Mensuração da confusão.
8. Investigação multidimensional.
9. Refutação e parcimônia condicional.
10. Validação e conhecimento.

Tipos candidatos: elementar, relacional, contextual, coletiva, temporal, semântica, instrumental, estrutural, epistemológica e emergente. São categorias de investigação, não estados epistemológicos. Métodos candidatos: estatística robusta, resíduos, densidade, análise multivariada, pontos de mudança, séries temporais, teoria da informação, aprendizado de máquina, análise causal e qualitativa. Nenhum foi comparado experimentalmente nesta execução.

## 7. Caso PICS
O relatório anexado registra 4.203.243 procedimentos em 2022, 5.795.791 em 2023 e 7.156.703 em 2024, com variação acumulada de 70,27%. Valores transcritos, não revalidados na fonte administrativa. Procedimentos não equivalem a pessoas ou demanda. Hipóteses: utilização, oferta, registro, classificação, frequência por usuário, distribuição territorial, composição e mudança institucional. A magnitude isolada não estabelece anomalia. Outros domínios: economia, administração pública, epidemiologia, meio ambiente, engenharia, ciência experimental e ciências sociais.

## 8. Prioridade bibliográfica
Ordenação proposta para o objetivo integrado; referências candidatas transcritas do catálogo anexado, sem nova abertura integral: P1 Heelan, Natural Science as a Hermeneutic of Instrumentation; Ihde, Technology and the Lifeworld; Verbeek, What Things Do. P2 Bogen e Woodward, Saving the Phenomena; Woodward, Data, Phenomena, Signal, and Noise; Leonelli, What Counts as Scientific Data? A Relational Framework. P3 Lucrécio, De rerum natura; Serres, The Birth of Physics; Nail, Lucretius I: An Ontology of Motion; Lehoux, What Did the Romans Know? P4 Ruff et al., A Unifying Review of Deep and Shallow Anomaly Detection. P5 Varela, Neurophenomenology; Petitot et al., Naturalizing Phenomenology. P6 Husserl, The Crisis of European Sciences and Transcendental Phenomenology; Moran, Why Phenomenology Cannot be Naturalized. P6 é controle crítico, não convergência presumida.

Fontes externas efetivamente recuperadas em trechos:
- https://plato.stanford.edu/entries/lucretius/ — seções dos livros I–VI; âncora: “Atomic motion and the swerve”.
- https://plato.stanford.edu/entries/freedom-ancient/ — §2.4; âncora: “The role of the swerve in protecting our freedom”.
- https://arxiv.org/abs/2009.11732 — resumo; âncora: “common underlying principles”. Não é leitura integral nem comprovação de revisão por pares da versão recuperada.

## 9. Pertinência, relevância e novidade
Pertinência conceitual: integrar detecção e investigação da origem do desvio. Relevância potencial: reduzir confusão entre fenômeno e registro. Novidade não verificada: combinação filosófico-metodológica é candidata, não prova de ineditismo. Resíduos, classificação e erros já são instrumentos candidatos, não reivindicações de invenção. Hipótese testável: acrescentar a reconstrução da mediação e a variável de confusão a detectores convencionais melhora a classificação da origem de anomalias em dados independentes. Comparar com baselines sob mesmas condições, validação temporal e externa, métricas de precisão, recall, falsos alertas e custo. Realizar ablação de cada componente. Refutador: ausência de benefício relevante ou piora sob protocolo pré-especificado. Nenhum teste empírico executado.

## 10. Auditoria e limites
MODO CRÍTICO; cobertura parcial. Leitura computacional dos seis anexos, inspeção seletiva, busca externa exploratória e formulação conceitual realizadas. Revisão semântica integral, busca sistemática de novidade, verificação integral das fontes, validação dos modelos e revisão humana não realizadas. Estados: OBSERVADO para conteúdo documental inspecionado; NÃO_VERIFICADO para novidade, desempenho e generalização; INSUFICIENTE para inferência causal. ISSUE_CODES: FALSIFIER_SEARCH_NOT_RUN, REPRODUCIBILITY_INCOMPLETE, SOURCE_INDEPENDENCE_UNVERIFIED. Release científico global não autorizado. Necessária revisão humana. Este arquivo é uma sistematização preliminar, não transcrição literal integral da resposta nem relatório final certificado.

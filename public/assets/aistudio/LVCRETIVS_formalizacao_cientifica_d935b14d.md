# LVCRETIVS — Formalização científica, lógica, matemática e estatística

Estado: PROCESSAMENTO_INCOMPLETO. Especificação metodológica e demonstrações condicionais, não certificação científica. Seis anexos integralmente carregados como bytes e inventariados; leitura semântica seletiva. Não houve auditoria integral dos repositórios, nem validação empírica. As auditorias históricas nos anexos não são desta execução.

## 1. Fundamentos e nexos

Livros I–VI: decomposição elementar; movimento e clinâmen; julgamento; simulacros e mediação; transformação estrutural; pluralidade de explicações. São analogias contemporâneas, não atribuição de estatística moderna a Lucrécio. Cadeia causal: antecedentes → mecanismo → fenômeno → manifestação. Cadeia informacional: manifestação → instrumento → registro → transformação → interpretação → conclusão. Distinguir dado, entidade, desvio, anomalia, erro e confundimento.

## 2. Contrato e qualidade

Definir população, unidade, período, estimando, referência, comparador, custo e critério de parada. Dado d=(valor, significado, tempo, unidade, proveniência, contexto). Preservar originais e conflitos. Taxa de ausência = n_ausentes/N; duplicação = (N−n_chaves_distintas)/N, apenas se a chave for válida. Não converter ausência em zero. Testar comparabilidade e denominadores antes de agregar.

## 3. Processo e observação

$$F_{t+1}=f(F_t,A_t,Z_t,U_t)+\eta_t,\qquad X_t=M_t(F_t,Z_t,U_t)+\epsilon_t.$$

F é fenômeno; A exposição; Z covariáveis observadas; U latentes; M mediação; η perturbação de processo; ε erro de observação. Não há identificação automática dos componentes. O clinâmen analítico é o resíduo δ=X−X̂, não prova de indeterminismo nem confundidor. Para resíduos comparáveis, MAD=mediana(|δ−mediana(δ)|); escore robusto S=|δ−mediana(δ)|/(1,4826 MAD), se MAD>0. O fator é aproximação de consistência normal; MAD zero exige alternativa justificada. Ajustar referência no treino, não no teste.

## 4. Pluralidade causal

H_E={H: H compatível com E}. Compatibilidade não implica confirmação. Contramodelos: X~Bernoulli(0,5), Y=X versus U~Bernoulli(0,5), X=U,Y=U. Distribuições observacionais iguais; efeitos de intervenção 1 e 0. Logo associação não identifica causalidade. DAG: A←Z→Y, A→Y, A→M→Y, A→K←Y. Ajustar confundidor válido, não indiscriminadamente mediador ou colisor.

$$ATE=E[Y(1)-Y(0)]=\sum_z(E[Y|A=1,Z=z]-E[Y|A=0,Z=z])P(Z=z).$$

A igualdade exige consistência, positividade e intercambialidade condicional. Propensão e(Z)=P(A=1|Z). Estimador IPW: média de AY/e−(1−A)Y/(1−e). AIPW: média de m1−m0+A(Y−m1)/e−(1−A)(Y−m0)/(1−e). Exige identificação e condições de estimação; dupla robustez não elimina confundimento latente. E-value para RR≥1: RR+√(RR(RR−1)); RR=2 dá 3,4142. Não aplicar diretamente a escores.

## 5. Detecção e classificação

Distância de Mahalanobis: D²=(x−μ)'Σ⁻¹(x−μ), se covariância invertível; regularizar ou justificar alternativa. CUSUM unilateral: G_t=max(0,G_{t−1}+r_t−k), sinal quando G_t>h; calibrar k,h para o regime. Isolation Forest, LOF e modelos de estado são candidatos, não integrações certificadas. Anomalia é desvio relativo a referência, não causa.

Ŷτ=1[S≥τ]. C(τ)=P(Ŷτ≠Y); estimador (FP+FN)/N. FPR=FP/(FP+VN); FNR=FN/(FN+VP); π=P(Y=1). Pela probabilidade total C=(1−π)FPR+πFNR. Erro balanceado=(FPR+FNR)/2. Denominadores nulos tornam métricas indefinidas. Multiclasse C=1−tr(M)/N. Referência imperfeita limita a interpretação.

## 6. Demonstração quadrática

C=.42(1−τ)²+.58τ²=τ²−.84τ+.42, τ∈[0,1]. C'=2τ−.84, C''=2>0. Mínimo τ=.42, C=.2436 (24,36%). Modelo sintético, não ajuste empírico. Pode ser realizado por distribuições condicionais de escores com FPR=(1−τ)² e FNR=τ² no intervalo. R=a(1−τ)²+bτ², a=wFP(1−π), b=wFNπ. Para a,b≥0 e a+b>0, τ*=a/(a+b), R*=ab/(a+b). Para probabilidade posterior calibrada p, a regra de Bayes é classificar positivo se p≥wFP/(wFP+wFN), com custos positivos; não confundir com limiar do escore sintético.

| τ | FP/N | FN/N | C |
|---:|---:|---:|---:|
|0|42%|0%|42%|
|0,2|26,88%|2,32%|29,20%|
|0,4|15,12%|9,28%|24,40%|
|0,42|14,1288%|10,2312%|24,36%|
|0,6|6,72%|20,88%|27,60%|
|0,8|1,68%|37,12%|38,80%|
|1|0%|58%|58%|

## 7. Sensibilidade, abstenção e multidimensionalidade

Cq(τ)=Σz q(z)C(τ|z), com suporte; não é automaticamente causal. ΔC=C0−C1 não comprova remoção de confundimento. Superfície sintética C(τ,λ)=.42(1−τ)²+.58τ²+.12λτ(1−τ), λ∈[0,1]. Mínimo (.84−.12λ)/(2(1−.12λ)), λ=1 dá 9/22. λ não é confundimento estimado. Minimax: argminτ supλ R(τ,λ), justificar cenários. Cobertura Q=P(classificado); erro seletivo=P(erro|classificado). Reportar ambos. Vetor de oito dimensões: ontológica, semântica, instrumental, estatística, classificatória, causal, temporal, epistemológica. Não somar unidades incompatíveis. Índice Σw_j c_j somente após normalização e validação, w≥0, Σw=1. Dimensão não verificada não recebe zero.

## 8. Validação

Pré-especificar margem de benefício, amostra, custos, referência independente. Separar treino/validação/teste por pessoa, instituição e tempo conforme desenho. Comparar detector basal e ablações de semântica, mediação, contexto, ajuste causal e abstenção. Métricas: precisão VP/(VP+FP), recall VP/(VP+FN), F1=2VP/(2VP+FP+FN), especificidade VN/(VN+FP), AUROC, AUPRC, calibração Brier= média (p−Y)². Usar bootstrap pareado com unidade de reamostragem apropriada para diferença de risco. Simular mecanismos conhecidos separadamente de dados reais. Refutador: ausência de benefício pré-especificado, piora, mascaramento ou instabilidade. Revisão humana para decisões consequenciais.

## 9. PICS: cálculo documental

Totais dos anexos: 4.203.243 (2022), 5.795.791 (2023), 7.156.703 (2024). Crescimento 2022–2024 = 100(7156703/4203243−1)=70,26622063011823%. Não revalidado administrativamente. Não demonstra anomalia, usuários únicos, eficácia ou causalidade. Investigar oferta, utilização, registro, classificação, frequência, composição territorial e mudança institucional. Sem referência não há curva empírica. Exemplo hipotético: dor 8→3, melhora 5, melhora prevista 2, resíduo 3; não identifica efeito individual.

## 10. Verificação externa parcial

Páginas iniciais abertas em 18/12/2026: https://github.com/scipy/scipy (computação científica), https://github.com/scikit-learn/scikit-learn (aprendizado de máquina), https://github.com/py-why/dowhy (inferência causal), https://github.com/sympy/sympy (álgebra simbólica). Não foram auditados código, commits, testes ou documentação integral. SciPy, scikit-learn, DoWhy e SymPy são candidatos, não certificações. Os demais endereços não foram acessados nesta execução. Nenhuma biblioteca externa foi executada para validar o método; aritmética verificada com Python e frações exatas.

## 11. Registro integral de inventário

- `LVCRETIVS_consolidacao_ampliada (1).md`: 44099 bytes; 324 linhas; SHA-256 `f8c0534054aaf85bf889358c776e7f80d938161a8c04e44016f91290c5689eda`.

- `LVCRETIVS_curva_de_confusao.md`: 7157 bytes; 67 linhas; SHA-256 `dec1b42a629075d5f339eed35b3e1accf6c226027d580bb5fed0194fe69d8b50`.

- `Lucrecio_De_Rerum_Natura.md`: 923983 bytes; 18286 linhas; SHA-256 `88780438a7821b4b6084c4eb9961dc4098faa547514a979776640be70c540c83`.

- `REPOSITORIOS_MATEMATICA_COMPUTACIONAL_CONSOLIDADOS.md`: 1630 bytes; 40 linhas; SHA-256 `b746fb03e0c5a11d502adc9cb74c350a7374e37425ee87a5e70eaf9bc697d3b5`.

- `lista_consolidada.md`: 2634 bytes; 91 linhas; SHA-256 `e4a21369b17b7a0427f2cf766e634d5c7aecc89865ffee4f75543f8de7c575fc`.

- `lista_estatistica.md`: 14234 bytes; 377 linhas; SHA-256 `210175ccc5d90271898a86809b6dd97e84de24fbce2b3cdb63ce567e4eae8049`.

### Endereços extraídos (412 cadeias distintas, sem normalização semântica)

- https://aclanthology.org/2026.emnlp-main.506/ — NÃO_ACESSADA — LVCRETIVS_consolidacao_ampliada (1).md
- https://aphp.github.io/heemod/ — NÃO_ACESSADA — lista_consolidada.md
- https://arxiv.org/abs/2009.11732 — NÃO_ACESSADA — LVCRETIVS_consolidacao_ampliada (1).md
- https://arxiv.org/abs/2412.18820 — NÃO_ACESSADA — LVCRETIVS_consolidacao_ampliada (1).md
- https://arxiv.org/archive/stat — NÃO_ACESSADA — lista_estatistica.md
- https://bioconductor.org/ — NÃO_ACESSADA — lista_estatistica.md
- https://bioconductor.org/packages/edgeR/ — NÃO_ACESSADA — lista_estatistica.md
- https://bioconductor.org/packages/limma/ — NÃO_ACESSADA — lista_estatistica.md
- https://centre-borelli.github.io/ruptures-docs/ — NÃO_ACESSADA — lista_consolidada.md
- https://cltk.org/ — NÃO_ACESSADA — lista_consolidada.md
- https://cran.r-project.org/ — NÃO_ACESSADA — lista_consolidada.md, lista_estatistica.md
- https://cran.r-project.org/package=AER — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=AlgDesign — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=DescTools — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=DoE.base — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=Epi — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=FactoMineR — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=FrF2 — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=MASS — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=ModelMetrics — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=PMCMRplus — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=ROCR — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=Rfit — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=SuperLearner — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=Synth — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=TAM — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=WRS2 — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=actuar — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=ade4 — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=bayesmeta — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=boot — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=car — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=changepoint — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=cluster — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=cmprsk — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=coda — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=coin — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=copula — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=distr — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=e1071 — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=eRm — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=ecp — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=emdi — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=epiR — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=epitools — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=exact2x2 — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=fitdistrplus — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=glmnet — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=ivreg — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=jomo — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=kernlab — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=lmtest — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=ltm — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=mada — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=mclust — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=mcmcse — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=meta — NÃO_ACESSADA — lista_consolidada.md
- https://cran.r-project.org/package=mgcv — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=missForest — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=missMDA — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=mitools — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=mlogit — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=mstate — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=multcomp — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=nlme — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=np — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=plm — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=psych — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=quantreg — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=randomForest — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=riskRegression — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=robumeta — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=robust — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=robustbase — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=rrcov — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=sae — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=sampling — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=sandwich — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=sensitivity — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=simFrame — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=simPop — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=strucchange — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=survey — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=systemfit — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/package=tmle — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/web/views/ — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/web/views/AnomalyDetection.html — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/web/views/Bayesian.html — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/web/views/CausalInference.html — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/web/views/ClinicalTrials.html — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/web/views/Cluster.html — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/web/views/CompositionalData.html — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/web/views/Distributions.html — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/web/views/Econometrics.html — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/web/views/Epidemiology.html — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/web/views/ExperimentalDesign.html — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/web/views/MachineLearning.html — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/web/views/MetaAnalysis.html — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/web/views/MissingData.html — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/web/views/MixedModels.html — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/web/views/OfficialStatistics.html — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/web/views/Psychometrics.html — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/web/views/ReproducibleResearch.html — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/web/views/Robust.html — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/web/views/Spatial.html — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/web/views/SpatioTemporal.html — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/web/views/Survival.html — NÃO_ACESSADA — lista_estatistica.md
- https://cran.r-project.org/web/views/TimeSeries.html — NÃO_ACESSADA — lista_estatistica.md
- https://docs.cltk.org/ — NÃO_ACESSADA — lista_consolidada.md
- https://docs.scipy.org/doc/scipy/reference/stats.html — NÃO_ACESSADA — lista_estatistica.md
- https://doi.org/10.1016/j.knosys.2025.114765 — NÃO_ACESSADA — LVCRETIVS_consolidacao_ampliada (1).md
- https://doi.org/10.1515/jci-2018-0007 — NÃO_ACESSADA — LVCRETIVS_consolidacao_ampliada (1).md
- https://doi.org/10.3233/SHTI231108 — NÃO_ACESSADA — lista_consolidada.md
- https://github.com/AnotherSamWilson/miceforest — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/Bioconductor — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/CamDavidsonPilon/lifelines — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/Cantera/cantera — NÃO_ACESSADA — lista_consolidada.md
- https://github.com/DeclareDesign/DeclareDesign — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/DeclareDesign/randomizr — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/DiegoZardetto/ReGenesees — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/DoubleML/doubleml-for-py — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/DoubleML/doubleml-for-r — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/DrTimothyAldenDavis/GraphBLAS — NÃO_ACESSADA — REPOSITORIOS_MATEMATICA_COMPUTACIONAL_CONSOLIDADOS.md
- https://github.com/FEniCS — NÃO_ACESSADA — lista_consolidada.md
- https://github.com/FenTechSolutions/CausalDiscoveryToolbox — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/GeoStat-Framework/GSTools — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/GeoStat-Framework/PyKrige — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/HenrikBengtsson/matrixStats — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/IQSS/Amelia — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/JuliaAI/MLJ.jl — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/JuliaDiff/FiniteDifferences.jl — NÃO_ACESSADA — REPOSITORIOS_MATEMATICA_COMPUTACIONAL_CONSOLIDADOS.md
- https://github.com/JuliaDiff/ForwardDiff.jl — NÃO_ACESSADA — REPOSITORIOS_MATEMATICA_COMPUTACIONAL_CONSOLIDADOS.md
- https://github.com/JuliaEarth/GeoStats.jl — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/JuliaIntervals/IntervalArithmetic.jl — NÃO_ACESSADA — REPOSITORIOS_MATEMATICA_COMPUTACIONAL_CONSOLIDADOS.md
- https://github.com/JuliaLang — NÃO_ACESSADA — lista_consolidada.md
- https://github.com/JuliaLang/julia — NÃO_ACESSADA — lista_consolidada.md
- https://github.com/JuliaMath/Combinatorics.jl — NÃO_ACESSADA — REPOSITORIOS_MATEMATICA_COMPUTACIONAL_CONSOLIDADOS.md
- https://github.com/JuliaMath/QuadGK.jl — NÃO_ACESSADA — REPOSITORIOS_MATEMATICA_COMPUTACIONAL_CONSOLIDADOS.md
- https://github.com/JuliaMath/Roots.jl — NÃO_ACESSADA — REPOSITORIOS_MATEMATICA_COMPUTACIONAL_CONSOLIDADOS.md
- https://github.com/JuliaPhysics/Measurements.jl — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/JuliaPlots/StatsPlots.jl — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/JuliaStats — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/JuliaStats/Clustering.jl — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/JuliaStats/Distributions.jl — NÃO_ACESSADA — REPOSITORIOS_MATEMATICA_COMPUTACIONAL_CONSOLIDADOS.md, lista_estatistica.md
- https://github.com/JuliaStats/GLM.jl — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/JuliaStats/HypothesisTests.jl — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/JuliaStats/MixedModels.jl — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/JuliaStats/MultivariateStats.jl — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/JuliaStats/StatsBase.jl — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/JuliaStats/StatsModels.jl — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/JuliaStats/TimeSeries.jl — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/LAMPSPUC/StateSpaceModels.jl — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/MakieOrg/Makie.jl — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/MathiasHarrer/dmetar — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/Mathics3/mathics-core — NÃO_ACESSADA — REPOSITORIOS_MATEMATICA_COMPUTACIONAL_CONSOLIDADOS.md
- https://github.com/Nixtla/statsforecast — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/Nosferican/Econometrics.jl — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/OHDSI — NÃO_ACESSADA — lista_consolidada.md, lista_estatistica.md
- https://github.com/OHDSI/CohortMethod — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/OHDSI/Hades — NÃO_ACESSADA — lista_consolidada.md
- https://github.com/OHDSI/PatientLevelPrediction — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/OpenMathLib/OpenBLAS — NÃO_ACESSADA — REPOSITORIOS_MATEMATICA_COMPUTACIONAL_CONSOLIDADOS.md
- https://github.com/OpenMx/OpenMx — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/PyTables/PyTables — NÃO_ACESSADA — lista_consolidada.md
- https://github.com/QMCSoftware/QMCSoftware — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/QuantEcon — NÃO_ACESSADA — lista_consolidada.md
- https://github.com/QuantEcon/QuantEcon.jl — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/QuantEcon/QuantEcon.py — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/Reference-LAPACK/lapack — NÃO_ACESSADA — REPOSITORIOS_MATEMATICA_COMPUTACIONAL_CONSOLIDADOS.md
- https://github.com/SALib/SALib — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/SURGroup/UQpy — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/SciML/DifferentialEquations.jl — NÃO_ACESSADA — REPOSITORIOS_MATEMATICA_COMPUTACIONAL_CONSOLIDADOS.md
- https://github.com/SciML/GlobalSensitivity.jl — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/TuringLang/DynamicPPL.jl — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/TuringLang/Turing.jl — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/VIDA-NYU/reprozip — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/amices/mice — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/aphp/heemod — NÃO_ACESSADA — lista_consolidada.md
- https://github.com/arcaldwell49/Superpower — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/arviz-devs/arviz — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/astropy/astropy — NÃO_ACESSADA — lista_consolidada.md
- https://github.com/baggepinnen/MonteCarloMeasurements.jl — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/bambinos/bambi — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/bashtage/arch — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/bashtage/linearmodels — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/bcallaway11/did — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/bokeh/bokeh — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/boostorg/math — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/catboost/catboost — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/chjackson/flexsurv — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/cltk/cltk — NÃO_ACESSADA — lista_consolidada.md
- https://github.com/cmu-phil/tetrad — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/cran — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/cran-task-views — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/d3/d3-array — NÃO_ACESSADA — REPOSITORIOS_MATEMATICA_COMPUTACIONAL_CONSOLIDADOS.md
- https://github.com/dask/dask — NÃO_ACESSADA — lista_consolidada.md
- https://github.com/datalad/datalad — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/david-cortes/isotree — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/davidedc/Algebrite — NÃO_ACESSADA — REPOSITORIOS_MATEMATICA_COMPUTACIONAL_CONSOLIDADOS.md
- https://github.com/deepcharles/ruptures — NÃO_ACESSADA — lista_consolidada.md, lista_estatistica.md
- https://github.com/dfm/emcee — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/dmlc/xgboost — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/dpaukov/combinatoricslib3 — NÃO_ACESSADA — REPOSITORIOS_MATEMATICA_COMPUTACIONAL_CONSOLIDADOS.md
- https://github.com/dswah/pyGAM — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/easystats/bayestestR — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/easystats/easystats — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/easystats/effectsize — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/easystats/insight — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/easystats/parameters — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/easystats/performance — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/econ-ark — NÃO_ACESSADA — lista_consolidada.md
- https://github.com/epiforecasts/EpiNow2 — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/flintlib/flint — NÃO_ACESSADA — REPOSITORIOS_MATEMATICA_COMPUTACIONAL_CONSOLIDADOS.md
- https://github.com/flintlib/python-flint — NÃO_ACESSADA — REPOSITORIOS_MATEMATICA_COMPUTACIONAL_CONSOLIDADOS.md
- https://github.com/florianhartig/DHARMa — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/gamlss-dev — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/gap-system/gap — NÃO_ACESSADA — REPOSITORIOS_MATEMATICA_COMPUTACIONAL_CONSOLIDADOS.md
- https://github.com/gavinsimpson/permute — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/gergness/srvyr — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/gertvv/gemtc — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/ggobi/ggally — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/glmmTMB/glmmTMB — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/gnu-octave/octave — NÃO_ACESSADA — REPOSITORIOS_MATEMATICA_COMPUTACIONAL_CONSOLIDADOS.md
- https://github.com/google/CausalImpact — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/grf-labs/grf — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/guido-s/meta — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/guido-s/netmeta — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/harrelfe/Hmisc — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/harrelfe/rms — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/heliosdrm/pwr — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/helske/KFAS — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/hesim-dev/hesim — NÃO_ACESSADA — lista_consolidada.md
- https://github.com/imbs-hl/ranger — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/jakobrunge/tigramite — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/jamovi/jamovi — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/jasp-stats/jasp-desktop — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/jax-ml/jax — NÃO_ACESSADA — REPOSITORIOS_MATEMATICA_COMPUTACIONAL_CONSOLIDADOS.md
- https://github.com/jeffgortmaker/pyblp — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/jepusto/clubSandwich — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/jiggzson/nerdamer — NÃO_ACESSADA — REPOSITORIOS_MATEMATICA_COMPUTACIONAL_CONSOLIDADOS.md
- https://github.com/jonathf/chaospy — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/josdejong/mathjs — NÃO_ACESSADA — REPOSITORIOS_MATEMATICA_COMPUTACIONAL_CONSOLIDADOS.md
- https://github.com/joshspeagle/dynesty — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/jtextor/dagitty — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/jump-dev/JuMP.jl — NÃO_ACESSADA — lista_consolidada.md
- https://github.com/jupyter — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/jupyterlab/jupyterlab — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/kassambara/factoextra — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/kassambara/rstatix — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/kassambara/survminer — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/keaven/gsDesign — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/kosukeimai/MatchIt — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/leanprover-community — NÃO_ACESSADA — lista_consolidada.md
- https://github.com/leanprover-community/mathlib4 — NÃO_ACESSADA — REPOSITORIOS_MATEMATICA_COMPUTACIONAL_CONSOLIDADOS.md, lista_consolidada.md
- https://github.com/leanprover/lean4 — NÃO_ACESSADA — lista_consolidada.md
- https://github.com/lmcinnes/umap — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/lme4/lme4 — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/lrberge/fixest — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/matplotlib/matplotlib — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/matthewwardrop/formulaic — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/microsoft/LightGBM — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/mikewlcheung/metasem — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/mixOmicsTeam/mixOmics — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/mjskay/ggdist — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/mljs/matrix — NÃO_ACESSADA — REPOSITORIOS_MATEMATICA_COMPUTACIONAL_CONSOLIDADOS.md
- https://github.com/mlpack/mlpack — NÃO_ACESSADA — lista_consolidada.md
- https://github.com/mlr-org/mlr3 — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/mpmath/mpmath — NÃO_ACESSADA — REPOSITORIOS_MATEMATICA_COMPUTACIONAL_CONSOLIDADOS.md
- https://github.com/mrc-ide/EpiEstim — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/mwaskom/seaborn — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/networkx/networkx — NÃO_ACESSADA — REPOSITORIOS_MATEMATICA_COMPUTACIONAL_CONSOLIDADOS.md
- https://github.com/neurostuff/NiMARE — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/neurostuff/PyMARE — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/ngreifer/WeightIt — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/ngreifer/cobalt — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/nimble-dev/nimble — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/njtierney/naniar — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/numpy/numpy — NÃO_ACESSADA — REPOSITORIOS_MATEMATICA_COMPUTACIONAL_CONSOLIDADOS.md, lista_consolidada.md, lista_estatistica.md
- https://github.com/nwfsc-timeseries/MARSS — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/openjournals/joss-reviews — NÃO_ACESSADA — lista_consolidada.md
- https://github.com/openturns/openturns — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/pandas-dev/pandas — NÃO_ACESSADA — lista_consolidada.md
- https://github.com/paul-buerkner/brms — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/philchalmers/mirt — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/pitakakariki/simr — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/plotly/plotly.py — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/py-econometrics/pyfixest — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/py-why — NÃO_ACESSADA — lista_consolidada.md
- https://github.com/py-why/EconML — NÃO_ACESSADA — lista_consolidada.md, lista_estatistica.md
- https://github.com/py-why/causal-learn — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/py-why/dowhy — ABERTA_PARCIAL — lista_consolidada.md, lista_estatistica.md
- https://github.com/pydata/xarray — NÃO_ACESSADA — lista_consolidada.md
- https://github.com/pymc-devs/pymc — NÃO_ACESSADA — REPOSITORIOS_MATEMATICA_COMPUTACIONAL_CONSOLIDADOS.md, lista_consolidada.md, lista_estatistica.md
- https://github.com/pymc-devs/pytensor — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/pyro-ppl/numpyro — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/pyro-ppl/pyro — NÃO_ACESSADA — REPOSITORIOS_MATEMATICA_COMPUTACIONAL_CONSOLIDADOS.md, lista_estatistica.md
- https://github.com/pysal/esda — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/pysal/libpysal — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/pysal/pysal — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/pysal/spreg — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/pytest-dev/pytest — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/quarto-dev/quarto-cli — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/r-lib/testthat — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/r-spatial/gstat — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/r-spatial/sf — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/r-spatial/spatialreg — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/r-spatial/spdep — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/raphaelvallat/pingouin — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/relf/pyDOE3 — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/richarddmorey/BayesFactor — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/robjhyndman/forecast — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/root-project/root — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/ropensci — NÃO_ACESSADA — lista_consolidada.md, lista_estatistica.md
- https://github.com/ropensci/software-review — NÃO_ACESSADA — lista_consolidada.md
- https://github.com/ropensci/targets — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/rpact-com/rpact — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/rstudio/renv — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/rstudio/rstudio — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/rvlenth/emmeans — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/sagemath/sage — NÃO_ACESSADA — REPOSITORIOS_MATEMATICA_COMPUTACIONAL_CONSOLIDADOS.md, lista_estatistica.md
- https://github.com/scikit-image/scikit-image — NÃO_ACESSADA — lista_consolidada.md
- https://github.com/scikit-learn/scikit-learn — ABERTA_PARCIAL — lista_consolidada.md, lista_estatistica.md
- https://github.com/scipy/scipy — ABERTA_PARCIAL — REPOSITORIOS_MATEMATICA_COMPUTACIONAL_CONSOLIDADOS.md, lista_consolidada.md, lista_estatistica.md
- https://github.com/sdcTools/sdcMicro — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/sdcTools/sdcTable — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/sebp/scikit-survival — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/simsem/semTools — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/sktime/sktime — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/snakemake/snakemake — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/snl-dakota/dakota — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/spatstat — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/stan-dev/bayesplot — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/stan-dev/cmdstan — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/stan-dev/cmdstanpy — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/stan-dev/cmdstanr — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/stan-dev/loo — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/stan-dev/math — NÃO_ACESSADA — REPOSITORIOS_MATEMATICA_COMPUTACIONAL_CONSOLIDADOS.md, lista_estatistica.md
- https://github.com/stan-dev/rstanarm — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/stan-dev/stan — NÃO_ACESSADA — REPOSITORIOS_MATEMATICA_COMPUTACIONAL_CONSOLIDADOS.md, lista_consolidada.md, lista_estatistica.md
- https://github.com/statistikat/VIM — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/statsmodels/statsmodels — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/stdlib-js/stdlib — NÃO_ACESSADA — REPOSITORIOS_MATEMATICA_COMPUTACIONAL_CONSOLIDADOS.md
- https://github.com/symengine/symengine — NÃO_ACESSADA — REPOSITORIOS_MATEMATICA_COMPUTACIONAL_CONSOLIDADOS.md
- https://github.com/sympy/sympy — ABERTA_PARCIAL — REPOSITORIOS_MATEMATICA_COMPUTACIONAL_CONSOLIDADOS.md, lista_consolidada.md
- https://github.com/tensorflow/probability — NÃO_ACESSADA — REPOSITORIOS_MATEMATICA_COMPUTACIONAL_CONSOLIDADOS.md
- https://github.com/thelovelab/DESeq2 — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/therneau/survival — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/tidymodels — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/tidymodels/yardstick — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/tidyverse/ggplot2 — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/tidyverts/fable — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/tidyverts/fabletools — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/tidyverts/feasts — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/tidyverts/tsibble — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/tnagler/VineCopula — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/topepo/caret — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/uber/causalml — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/unit8co/darts — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/uwplse/verdi — NÃO_ACESSADA — lista_consolidada.md
- https://github.com/vega/altair — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/vega/vega-lite — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/vegandevs/vegan — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/vincentarelbundock/marginaleffects — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/wviechtb/metafor — NÃO_ACESSADA — lista_consolidada.md, lista_estatistica.md
- https://github.com/xrobin/pROC — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/yihui/knitr — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/yrosseel/lavaan — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/yzhao062/pyod — NÃO_ACESSADA — lista_estatistica.md
- https://github.com/zarr-developers/zarr-python — NÃO_ACESSADA — lista_consolidada.md
- https://gretl.sourceforge.net/ — NÃO_ACESSADA — lista_estatistica.md
- https://hesim-dev.github.io/hesim/ — NÃO_ACESSADA — lista_consolidada.md
- https://imstat.org/ — NÃO_ACESSADA — lista_estatistica.md
- https://isi-web.org/ — NÃO_ACESSADA — lista_estatistica.md
- https://joss.theoj.org/ — NÃO_ACESSADA — lista_consolidada.md, lista_estatistica.md
- https://joss.theoj.org/papers — NÃO_ACESSADA — lista_consolidada.md
- https://journal.r-project.org/ — NÃO_ACESSADA — lista_estatistica.md
- https://journals.plos.org/ploscompbiol/article?id=10.1371%2Fjournal.pcbi.1009884 — NÃO_ACESSADA — lista_consolidada.md
- https://juliastats.org/ — NÃO_ACESSADA — lista_estatistica.md
- https://mcmc-jags.sourceforge.io/ — NÃO_ACESSADA — lista_estatistica.md
- https://monumenta.ch/latein/text.php?hide_apparatus=1&inframe=1&level=4&links=1&rumpfid=Lucretius%2C+De+Rerum+Natura%2C+++++p2%2C+++++p6&tabelle=Lucretius — NÃO_ACESSADA — LVCRETIVS_consolidacao_ampliada (1).md
- https://numfocus.org/ — NÃO_ACESSADA — lista_consolidada.md
- https://numfocus.org/sponsored-projects — NÃO_ACESSADA — lista_consolidada.md
- https://octave.org/ — NÃO_ACESSADA — lista_estatistica.md
- https://ohdsi.github.io/Hades/ — NÃO_ACESSADA — lista_consolidada.md
- https://openjournals.theoj.org/ — NÃO_ACESSADA — lista_consolidada.md
- https://plato.stanford.edu/entries/freedom-ancient/ — NÃO_ACESSADA — LVCRETIVS_consolidacao_ampliada (1).md
- https://plato.stanford.edu/entries/lucretius/ — NÃO_ACESSADA — LVCRETIVS_consolidacao_ampliada (1).md
- https://r-universe.dev/ — NÃO_ACESSADA — lista_estatistica.md
- https://ropensci.org/ — NÃO_ACESSADA — lista_consolidada.md
- https://rss.org.uk/ — NÃO_ACESSADA — lista_estatistica.md
- https://scipy.org/ — NÃO_ACESSADA — lista_estatistica.md
- https://semopy.com/ — NÃO_ACESSADA — lista_estatistica.md
- https://sourceforge.net/p/maxima/code/ci/master/tree/ — NÃO_ACESSADA — REPOSITORIOS_MATEMATICA_COMPUTACIONAL_CONSOLIDADOS.md
- https://www.amstat.org/ — NÃO_ACESSADA — lista_estatistica.md
- https://www.biometricsociety.org/ — NÃO_ACESSADA — lista_estatistica.md
- https://www.gnu.org/software/gsl/ — NÃO_ACESSADA — lista_estatistica.md
- https://www.gnu.org/software/pspp/ — NÃO_ACESSADA — lista_estatistica.md
- https://www.hsph.harvard.edu/miguel-hernan/wp-content/uploads/sites/1268/2024/01/hernanrobins_WhatIf_2jan24.pdf — NÃO_ACESSADA — LVCRETIVS_consolidacao_ampliada (1).md
- https://www.itl.nist.gov/div898/handbook/ — NÃO_ACESSADA — lista_estatistica.md
- https://www.itl.nist.gov/div898/software/dataplot/ — NÃO_ACESSADA — lista_estatistica.md
- https://www.jstatsoft.org/ — NÃO_ACESSADA — lista_estatistica.md
- https://www.mdpi.com/2504-4990/8/6/146 — NÃO_ACESSADA — LVCRETIVS_consolidacao_ampliada (1).md
- https://www.metafor-project.org/ — NÃO_ACESSADA — lista_consolidada.md
- https://www.nist.gov/ — NÃO_ACESSADA — lista_estatistica.md
- https://www.nist.gov/itl/sed/products-services/statistical-reference-data-sets-strd — NÃO_ACESSADA — lista_estatistica.md
- https://www.ohdsi.org/open-source-analytics/ — NÃO_ACESSADA — lista_consolidada.md
- https://www.openepi.com/ — NÃO_ACESSADA — lista_consolidada.md
- https://www.r-project.org/ — NÃO_ACESSADA — lista_estatistica.md
- https://www.r-project.org/foundation/ — NÃO_ACESSADA — lista_estatistica.md
- https://www.softwareheritage.org/ — NÃO_ACESSADA — lista_estatistica.md
- https://www.tandfonline.com/journals/gscs20 — NÃO_ACESSADA — lista_estatistica.md
- https://zenodo.org/ — NÃO_ACESSADA — lista_estatistica.md

## 12. Limites finais
A exigência de varredura exaustiva não foi satisfeita. O inventário não comprova reputação, licença, pertinência ou validade de cada projeto. Não houve leitura semântica integral de 18 mil linhas do corpus lucreciano, nem conferência com PDF original. A escolha de quatro projetos para consulta foi uma priorização de viabilidade, não uma autorização para reduzir o escopo. Originalidade, eficácia e superioridade NÃO_VERIFICADAS.

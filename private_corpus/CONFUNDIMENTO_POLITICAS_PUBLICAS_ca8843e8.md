# Confundimento causal e credibilidade científica das políticas públicas e programas sociais

TRUTHMODE OCKHAM EPISTÊMICO v3.0 — análise conceitual e formal, cobertura documental e externa parcial. Não constitui validação empírica.

## 1. Tese

Uma política pública ou programa social cuja avaliação esteja comprometida por confundimento causal relevante, não identificado, inadequadamente controlado ou insuficientemente delimitado, não dispõe de fundamento científico suficiente para atribuir à própria intervenção os resultados observados, comprometendo a credibilidade das conclusões sobre impacto, eficácia, efetividade e eficiência incremental. A presença de confundidores não implica ineficácia. Ausência de identificação não é ausência de efeito. Associação e significância não demonstram causalidade.

## 2. Conceitos

Economicidade, execução física e financeira, cobertura, cumprimento de metas e eficiência operacional podem ser mensurados descritivamente. Eficácia causal, efetividade causal, impacto causal e eficiência incremental exigem identificação dos efeitos relevantes. Banco Mundial, Impact Evaluation in Practice, p. 8: avaliação de impacto requer contrafactual. OCDE, Applying Evaluation Criteria Thoughtfully: distingue alcance de objetivos, recursos e efeitos amplos. Não equiparar execução a transformação social.

## 3. Estrutura causal

A = intervenção; Y = resultado; Z = observáveis; U = latentes; M = mediador; K = colisor. DAG: A ← Z → Y, A → Y. Confundidor abre caminho não causal; mediador A → M → Y transmite efeito; colisor A → K ← Y pode introduzir viés ao ser condicionado. Modificador de efeito, erro de mensuração, seleção, ruído, variável omitida e mudança estrutural não são automaticamente confundidores. Ajustar indiscriminadamente pode piorar a inferência.

## 4. Resultados potenciais e decomposição

$Y_i(1)$ e $Y_i(0)$ são resultados potenciais; $Y_i=A_iY_i(1)+(1-A_i)Y_i(0)$ sob consistência. Efeito individual $Y_i(1)-Y_i(0)$; ATE = E[Y(1)-Y(0)]; ATT = E[Y(1)-Y(0)|A=1]. Não se observam simultaneamente os dois resultados potenciais da mesma unidade.

$D_{obs}=E[Y|A=1]-E[Y|A=0]$.

Adicionando e subtraindo E[Y(0)|A=1], resulta $D_{obs}=ATT+B$, com $B=E[Y(0)|A=1]-E[Y(0)|A=0]$. Logo ATT = Dobs − B. Se B não é identificado ou delimitado, a diferença observada não determina ATT.

## 5. Contramodelo

Modelo A: A ~ Bernoulli(0,5), Y=A; ATE=1. Modelo B: U ~ Bernoulli(0,5), A=U, Y=U; ATE=0. Ambos têm P(A=0,Y=0)=P(A=1,Y=1)=0,5 e células restantes zero. Mesma distribuição observacional, efeitos distintos. Mais observações da mesma distribuição não resolvem necessariamente a não identificação.

## 6. Viés por variável omitida

$Y=\alpha+\beta A+\gamma Z+\varepsilon$. Sob exogeneidade e condições estruturais, regressão simples omitindo Z produz coeficiente populacional $\tilde\beta=\beta+\gamma Cov(A,Z)/Var(A)$. Para vetor Z, viés = $Cov(A,Z)^T\gamma/Var(A)$. Vieses podem acumular, compensar ou inverter o sinal. Contagem de confundidores não mede sua gravidade.

## 7. Exemplo sintético: paradoxo de Simpson

| Qualificação | Participantes empregados | Não participantes empregados |
|---|---:|---:|
| Alta |72/90=80%|9/10=90%|
| Baixa |2/10=20%|27/90=30%|
| Total |74/100=74%|36/100=36%|

Diferença bruta = +38 p.p.; diferenças estratificadas = −10 p.p. em ambos. Padronizando para 50% em cada estrato: μ1=0,5×0,8+0,5×0,2=0,5; μ0=0,5×0,9+0,5×0,3=0,6. Diferença ajustada −10 p.p.; discrepância 48 p.p. Interpretação causal depende de conjunto de ajuste suficiente e demais hipóteses. Não são dados reais.

## 8. Identificação

Intercambialidade condicional: Y(a) independente de A dado Z. Positividade: 0<P(A=1|Z=z)<1 nos estratos relevantes. Consistência: A=a implica Y=Y(a). Interferência deve ser modelada quando unidades afetam outras. Sob condições adequadas, E[Y(a)]=Σz E[Y|A=a,Z=z]P(Z=z). ATE=Σz (E[Y|A=1,z]−E[Y|A=0,z])P(z). Identificação precede estimação.

## 9. Cadeia de resultados

Insumos → atividades → produtos → resultados intermediários → resultados finais → impactos. Investigar capacidade prévia e financiamento externo; seleção territorial e qualificação; duplicidades e alterações de registro; tendências econômicas, demográficas e intervenções simultâneas; mudanças estruturais e transbordamentos. São candidatos, não confundidores demonstrados.

## 10. Eficiência econômica

Eficiência operacional Q/C (produtos por recurso). ICER=ΔC/ΔE. Se ΔEobs=ΔEcausal+B, ICERobs=ΔC/(ΔEcausal+B), admitindo custos incrementais corretos. Exemplo sintético: custo incremental R$1 milhão, efeito causal 100, viés +100, efeito observado 200. Razões R$10 mil e R$5 mil por unidade. Efeitos nulos ou negativos exigem interpretação no plano de custo-efetividade. Benefício monetário líquido NMB=λΔE−ΔC; distorção λB quando custos são corretos. Se custos também enviesados por Bc, distorção λB−Bc.

## 11. Métodos e pressupostos

| Método | Condição central | Limitação |
|---|---|---|
| Randomização | alocação válida | perdas, interferência, adesão |
| Padronização/regressão | intercambialidade condicional | confundimento não medido |
| Propensão/ponderação | suporte e ajuste suficiente | pesos extremos |
| Duplamente robusto | um dos modelos auxiliares correto, além de identificação | não corrige latentes automaticamente |
| Diferenças em diferenças | tendências paralelas contrafactuais, sem antecipação | choques diferenciais |
| Regressão descontínua | continuidade no limiar, sem manipulação relevante | efeito local |
| Variável instrumental | relevância, independência, exclusão; monotonicidade para LATE usual | instrumento inválido |
| Controle sintético | comparabilidade e ajuste prévio | choques e extrapolação |
| Métodos longitudinais g | intercambialidade sequencial e positividade | dados e modelos insuficientes |

Propensão e(Z)=P(A=1|Z). IPW ATE = média[A Y/e(Z)−(1−A)Y/(1−e(Z))]. AIPW = média[m1(Z)−m0(Z)+A(Y−m1(Z))/e(Z)−(1−A)(Y−m0(Z))/(1−e(Z))]. DiD=(Ytrat,pós−Ytrat,pré)−(Yctrl,pós−Yctrl,pré). Nenhum método é certificado por mera disponibilidade de software.

## 12. Sensibilidade e identificação parcial

Se B pertence a [bmin,bmax], ATT pertence a [Dobs−bmax,Dobs−bmin]. Exemplo Dobs=0,20, B∈[−0,05;0,30], ATT∈[−0,10;0,25]. O sinal é indeterminado. Para RR≥1, E-value=RR+sqrt(RR(RR−1)); RR=2 dá 3,4142, sob interpretação específica de sensibilidade a confundimento não mensurado. Não é teste de ausência de confundimento. MSE=Var+Bias²; mais dados podem reduzir variância sem remover viés. Intervalos estatísticos convencionais não incluem automaticamente incerteza estrutural.

## 13. Integração LVCRETIVS

Analogia contemporânea, não atribuição de estatística a Lucrécio: decomposição elementar (I), desvio/clinâmen (II), julgamento (III), mediação/simulacros (IV), transformação (V), pluralidade de explicações (VI). Fenômeno F, registro X=M(F,Z,U)+ε. Resíduo δ=X−Xprevisto não identifica confundidor. Curva classificatória C(t)=(FP+FN)/N=(1−π)FPR+πFNR; não mede confundimento causal. Modelo sintético C(t)=0,42(1−t)^2+0,58t²; mínimo t=0,42, C=0,2436. Oito dimensões: ontológica, semântica, instrumental, estatística, classificatória, causal, temporal, epistemológica. Preservar vetor, sem agregação arbitrária. A ausência de referência não é zero.

## 14. Protocolo de avaliação

1. Definir objeto, população, período, intervenção, comparador e estimando.
2. Reconstruir teoria da mudança e hipóteses alternativas.
3. Auditar proveniência, unidades, denominadores e mediação dos dados.
4. Construir DAG e justificar temporalidade.
5. Distinguir confundidores, mediadores, colisores e seleção.
6. Escolher desenho identificador e verificar pressupostos.
7. Estimar efeitos brutos e ajustados, com incerteza.
8. Examinar suporte, equilíbrio, perdas, placebo e controles negativos.
9. Avaliar sensibilidade, latentes e limites de identificação.
10. Propagar incerteza aos custos e efeitos incrementais.
11. Refutar alternativas, aplicar parcimônia após suficiência e validar independentemente.
12. Publicar evidências, hipóteses, limitações e revisão humana. Bloquear atribuição não identificada, preservando descrição válida.

## 15. Repositórios e fontes

Páginas iniciais abertas nesta execução: https://github.com/py-why/dowhy (linhas 119–132, modelagem causal e pressupostos); https://github.com/py-why/EconML (descrição, inferência causal e econometria). Não houve execução, auditoria de código ou varredura integral. Candidatos dos anexos: statsmodels (regressão), PyMC/Stan (modelos probabilísticos), OHDSI/Hades (estudos observacionais), heemod/hesim (avaliação econômica), ruptures (mudança estrutural), metafor (metanálise), SciPy/SymPy (cálculo), scikit-learn (predição). Não verificados externamente nesta execução; nenhuma ferramenta prova pressupostos causais automaticamente.

Trechos recuperados por busca, não leitura integral:
- https://documents1.worldbank.org/curated/en/698441474029568469/pdf/Impact-evaluation-in-practice.pdf#page=38 — p. 8, contrafactual e atribuição.
- https://www.oecd.org/en/publications/applying-evaluation-criteria-thoughtfully_543e84ed-en.html — eficiência e impacto.
- https://www.oecd.org/en/publications/applying-evaluation-criteria-thoughtfully_543e84ed-en/full-report/understanding-the-six-criteria-definitions-elements-for-analysis-and-key-challenges_2843ff7d.html — efetividade e objetivos.

## 16. Conclusão e auditoria

A tese absoluta é refutada pela possibilidade de ajuste válido, identificação parcial e mensuração descritiva. A tese condicionada é sustentada pela decomposição do viés e pelo contramodelo. Não se pode declarar uma política ineficaz apenas por insuficiência de evidência causal. Não existe limiar universal de confundimento ou índice universal de credibilidade. Não foi avaliado programa real. Processamento global incompleto: leitura computacional dos sete MD, inspeção semântica parcial, pesquisa externa focalizada, sem varredura recursiva integral, sem revisão sistemática ou validação empírica. A seleção focalizada de fontes foi uma decisão operacional não solicitada como substituto da exaustividade. O arquivo contém a sistematização substantiva, não reprodução literal da interface interativa.

### Inventário dos arquivos efetivamente decodificados

- `LVCRETIVS_consolidacao_ampliada (1).md`: 44099 bytes, 324 linhas, SHA-256 `f8c0534054aaf85bf889358c776e7f80d938161a8c04e44016f91290c5689eda`.
- `LVCRETIVS_curva_de_confusao.md`: 7157 bytes, 67 linhas, SHA-256 `dec1b42a629075d5f339eed35b3e1accf6c226027d580bb5fed0194fe69d8b50`.
- `LVCRETIVS_formalizacao_cientifica.md`: 45267 bytes, 493 linhas, SHA-256 `d935b14dd1e68e246011f64c6f5467d96d8c3c8ee3ffada07a0ab03fc37a6cc2`.
- `LVCRETIVS_metodo_fenomenologico_preliminar (1).md`: 7674 bytes, 56 linhas, SHA-256 `ebc7ba37a3bd359e3688d8119f0c66ebde75a746feef76448744a7d7de6864a8`.
- `Lucrecio_De_Rerum_Natura.md`: 923983 bytes, 18286 linhas, SHA-256 `88780438a7821b4b6084c4eb9961dc4098faa547514a979776640be70c540c83`.
- `lista_consolidada.md`: 2634 bytes, 91 linhas, SHA-256 `e4a21369b17b7a0427f2cf766e634d5c7aecc89865ffee4f75543f8de7c575fc`.
- `lista_estatistica.md`: 14234 bytes, 377 linhas, SHA-256 `210175ccc5d90271898a86809b6dd97e84de24fbce2b3cdb63ce567e4eae8049`.

412 cadeias de URL distintas extraídas por expressão regular, sem normalização ou garantia de validade. Inventário não equivale a acesso.

### Endereços extraídos (não auditados integralmente)

- https://aclanthology.org/2026.emnlp-main.506/
- https://aphp.github.io/heemod/
- https://arxiv.org/abs/2009.11732
- https://arxiv.org/abs/2412.18820
- https://arxiv.org/archive/stat
- https://bioconductor.org/
- https://bioconductor.org/packages/edgeR/
- https://bioconductor.org/packages/limma/
- https://centre-borelli.github.io/ruptures-docs/
- https://cltk.org/
- https://cran.r-project.org/
- https://cran.r-project.org/package=AER
- https://cran.r-project.org/package=AlgDesign
- https://cran.r-project.org/package=DescTools
- https://cran.r-project.org/package=DoE.base
- https://cran.r-project.org/package=Epi
- https://cran.r-project.org/package=FactoMineR
- https://cran.r-project.org/package=FrF2
- https://cran.r-project.org/package=MASS
- https://cran.r-project.org/package=ModelMetrics
- https://cran.r-project.org/package=PMCMRplus
- https://cran.r-project.org/package=ROCR
- https://cran.r-project.org/package=Rfit
- https://cran.r-project.org/package=SuperLearner
- https://cran.r-project.org/package=Synth
- https://cran.r-project.org/package=TAM
- https://cran.r-project.org/package=WRS2
- https://cran.r-project.org/package=actuar
- https://cran.r-project.org/package=ade4
- https://cran.r-project.org/package=bayesmeta
- https://cran.r-project.org/package=boot
- https://cran.r-project.org/package=car
- https://cran.r-project.org/package=changepoint
- https://cran.r-project.org/package=cluster
- https://cran.r-project.org/package=cmprsk
- https://cran.r-project.org/package=coda
- https://cran.r-project.org/package=coin
- https://cran.r-project.org/package=copula
- https://cran.r-project.org/package=distr
- https://cran.r-project.org/package=e1071
- https://cran.r-project.org/package=eRm
- https://cran.r-project.org/package=ecp
- https://cran.r-project.org/package=emdi
- https://cran.r-project.org/package=epiR
- https://cran.r-project.org/package=epitools
- https://cran.r-project.org/package=exact2x2
- https://cran.r-project.org/package=fitdistrplus
- https://cran.r-project.org/package=glmnet
- https://cran.r-project.org/package=ivreg
- https://cran.r-project.org/package=jomo
- https://cran.r-project.org/package=kernlab
- https://cran.r-project.org/package=lmtest
- https://cran.r-project.org/package=ltm
- https://cran.r-project.org/package=mada
- https://cran.r-project.org/package=mclust
- https://cran.r-project.org/package=mcmcse
- https://cran.r-project.org/package=meta
- https://cran.r-project.org/package=mgcv
- https://cran.r-project.org/package=missForest
- https://cran.r-project.org/package=missMDA
- https://cran.r-project.org/package=mitools
- https://cran.r-project.org/package=mlogit
- https://cran.r-project.org/package=mstate
- https://cran.r-project.org/package=multcomp
- https://cran.r-project.org/package=nlme
- https://cran.r-project.org/package=np
- https://cran.r-project.org/package=plm
- https://cran.r-project.org/package=psych
- https://cran.r-project.org/package=quantreg
- https://cran.r-project.org/package=randomForest
- https://cran.r-project.org/package=riskRegression
- https://cran.r-project.org/package=robumeta
- https://cran.r-project.org/package=robust
- https://cran.r-project.org/package=robustbase
- https://cran.r-project.org/package=rrcov
- https://cran.r-project.org/package=sae
- https://cran.r-project.org/package=sampling
- https://cran.r-project.org/package=sandwich
- https://cran.r-project.org/package=sensitivity
- https://cran.r-project.org/package=simFrame
- https://cran.r-project.org/package=simPop
- https://cran.r-project.org/package=strucchange
- https://cran.r-project.org/package=survey
- https://cran.r-project.org/package=systemfit
- https://cran.r-project.org/package=tmle
- https://cran.r-project.org/web/views/
- https://cran.r-project.org/web/views/AnomalyDetection.html
- https://cran.r-project.org/web/views/Bayesian.html
- https://cran.r-project.org/web/views/CausalInference.html
- https://cran.r-project.org/web/views/ClinicalTrials.html
- https://cran.r-project.org/web/views/Cluster.html
- https://cran.r-project.org/web/views/CompositionalData.html
- https://cran.r-project.org/web/views/Distributions.html
- https://cran.r-project.org/web/views/Econometrics.html
- https://cran.r-project.org/web/views/Epidemiology.html
- https://cran.r-project.org/web/views/ExperimentalDesign.html
- https://cran.r-project.org/web/views/MachineLearning.html
- https://cran.r-project.org/web/views/MetaAnalysis.html
- https://cran.r-project.org/web/views/MissingData.html
- https://cran.r-project.org/web/views/MixedModels.html
- https://cran.r-project.org/web/views/OfficialStatistics.html
- https://cran.r-project.org/web/views/Psychometrics.html
- https://cran.r-project.org/web/views/ReproducibleResearch.html
- https://cran.r-project.org/web/views/Robust.html
- https://cran.r-project.org/web/views/Spatial.html
- https://cran.r-project.org/web/views/SpatioTemporal.html
- https://cran.r-project.org/web/views/Survival.html
- https://cran.r-project.org/web/views/TimeSeries.html
- https://docs.cltk.org/
- https://docs.scipy.org/doc/scipy/reference/stats.html
- https://doi.org/10.1016/j.knosys.2025.114765
- https://doi.org/10.1515/jci-2018-0007
- https://doi.org/10.3233/SHTI231108
- https://github.com/AnotherSamWilson/miceforest
- https://github.com/Bioconductor
- https://github.com/CamDavidsonPilon/lifelines
- https://github.com/Cantera/cantera
- https://github.com/DeclareDesign/DeclareDesign
- https://github.com/DeclareDesign/randomizr
- https://github.com/DiegoZardetto/ReGenesees
- https://github.com/DoubleML/doubleml-for-py
- https://github.com/DoubleML/doubleml-for-r
- https://github.com/DrTimothyAldenDavis/GraphBLAS
- https://github.com/FEniCS
- https://github.com/FenTechSolutions/CausalDiscoveryToolbox
- https://github.com/GeoStat-Framework/GSTools
- https://github.com/GeoStat-Framework/PyKrige
- https://github.com/HenrikBengtsson/matrixStats
- https://github.com/IQSS/Amelia
- https://github.com/JuliaAI/MLJ.jl
- https://github.com/JuliaDiff/FiniteDifferences.jl
- https://github.com/JuliaDiff/ForwardDiff.jl
- https://github.com/JuliaEarth/GeoStats.jl
- https://github.com/JuliaIntervals/IntervalArithmetic.jl
- https://github.com/JuliaLang
- https://github.com/JuliaLang/julia
- https://github.com/JuliaMath/Combinatorics.jl
- https://github.com/JuliaMath/QuadGK.jl
- https://github.com/JuliaMath/Roots.jl
- https://github.com/JuliaPhysics/Measurements.jl
- https://github.com/JuliaPlots/StatsPlots.jl
- https://github.com/JuliaStats
- https://github.com/JuliaStats/Clustering.jl
- https://github.com/JuliaStats/Distributions.jl
- https://github.com/JuliaStats/GLM.jl
- https://github.com/JuliaStats/HypothesisTests.jl
- https://github.com/JuliaStats/MixedModels.jl
- https://github.com/JuliaStats/MultivariateStats.jl
- https://github.com/JuliaStats/StatsBase.jl
- https://github.com/JuliaStats/StatsModels.jl
- https://github.com/JuliaStats/TimeSeries.jl
- https://github.com/LAMPSPUC/StateSpaceModels.jl
- https://github.com/MakieOrg/Makie.jl
- https://github.com/MathiasHarrer/dmetar
- https://github.com/Mathics3/mathics-core
- https://github.com/Nixtla/statsforecast
- https://github.com/Nosferican/Econometrics.jl
- https://github.com/OHDSI
- https://github.com/OHDSI/CohortMethod
- https://github.com/OHDSI/Hades
- https://github.com/OHDSI/PatientLevelPrediction
- https://github.com/OpenMathLib/OpenBLAS
- https://github.com/OpenMx/OpenMx
- https://github.com/PyTables/PyTables
- https://github.com/QMCSoftware/QMCSoftware
- https://github.com/QuantEcon
- https://github.com/QuantEcon/QuantEcon.jl
- https://github.com/QuantEcon/QuantEcon.py
- https://github.com/Reference-LAPACK/lapack
- https://github.com/SALib/SALib
- https://github.com/SURGroup/UQpy
- https://github.com/SciML/DifferentialEquations.jl
- https://github.com/SciML/GlobalSensitivity.jl
- https://github.com/TuringLang/DynamicPPL.jl
- https://github.com/TuringLang/Turing.jl
- https://github.com/VIDA-NYU/reprozip
- https://github.com/amices/mice
- https://github.com/aphp/heemod
- https://github.com/arcaldwell49/Superpower
- https://github.com/arviz-devs/arviz
- https://github.com/astropy/astropy
- https://github.com/baggepinnen/MonteCarloMeasurements.jl
- https://github.com/bambinos/bambi
- https://github.com/bashtage/arch
- https://github.com/bashtage/linearmodels
- https://github.com/bcallaway11/did
- https://github.com/bokeh/bokeh
- https://github.com/boostorg/math
- https://github.com/catboost/catboost
- https://github.com/chjackson/flexsurv
- https://github.com/cltk/cltk
- https://github.com/cmu-phil/tetrad
- https://github.com/cran
- https://github.com/cran-task-views
- https://github.com/d3/d3-array
- https://github.com/dask/dask
- https://github.com/datalad/datalad
- https://github.com/david-cortes/isotree
- https://github.com/davidedc/Algebrite
- https://github.com/deepcharles/ruptures
- https://github.com/dfm/emcee
- https://github.com/dmlc/xgboost
- https://github.com/dpaukov/combinatoricslib3
- https://github.com/dswah/pyGAM
- https://github.com/easystats/bayestestR
- https://github.com/easystats/easystats
- https://github.com/easystats/effectsize
- https://github.com/easystats/insight
- https://github.com/easystats/parameters
- https://github.com/easystats/performance
- https://github.com/econ-ark
- https://github.com/epiforecasts/EpiNow2
- https://github.com/flintlib/flint
- https://github.com/flintlib/python-flint
- https://github.com/florianhartig/DHARMa
- https://github.com/gamlss-dev
- https://github.com/gap-system/gap
- https://github.com/gavinsimpson/permute
- https://github.com/gergness/srvyr
- https://github.com/gertvv/gemtc
- https://github.com/ggobi/ggally
- https://github.com/glmmTMB/glmmTMB
- https://github.com/gnu-octave/octave
- https://github.com/google/CausalImpact
- https://github.com/grf-labs/grf
- https://github.com/guido-s/meta
- https://github.com/guido-s/netmeta
- https://github.com/harrelfe/Hmisc
- https://github.com/harrelfe/rms
- https://github.com/heliosdrm/pwr
- https://github.com/helske/KFAS
- https://github.com/hesim-dev/hesim
- https://github.com/imbs-hl/ranger
- https://github.com/jakobrunge/tigramite
- https://github.com/jamovi/jamovi
- https://github.com/jasp-stats/jasp-desktop
- https://github.com/jax-ml/jax
- https://github.com/jeffgortmaker/pyblp
- https://github.com/jepusto/clubSandwich
- https://github.com/jiggzson/nerdamer
- https://github.com/jonathf/chaospy
- https://github.com/josdejong/mathjs
- https://github.com/joshspeagle/dynesty
- https://github.com/jtextor/dagitty
- https://github.com/jump-dev/JuMP.jl
- https://github.com/jupyter
- https://github.com/jupyterlab/jupyterlab
- https://github.com/kassambara/factoextra
- https://github.com/kassambara/rstatix
- https://github.com/kassambara/survminer
- https://github.com/keaven/gsDesign
- https://github.com/kosukeimai/MatchIt
- https://github.com/leanprover-community
- https://github.com/leanprover-community/mathlib4
- https://github.com/leanprover/lean4
- https://github.com/lmcinnes/umap
- https://github.com/lme4/lme4
- https://github.com/lrberge/fixest
- https://github.com/matplotlib/matplotlib
- https://github.com/matthewwardrop/formulaic
- https://github.com/microsoft/LightGBM
- https://github.com/mikewlcheung/metasem
- https://github.com/mixOmicsTeam/mixOmics
- https://github.com/mjskay/ggdist
- https://github.com/mljs/matrix
- https://github.com/mlpack/mlpack
- https://github.com/mlr-org/mlr3
- https://github.com/mpmath/mpmath
- https://github.com/mrc-ide/EpiEstim
- https://github.com/mwaskom/seaborn
- https://github.com/networkx/networkx
- https://github.com/neurostuff/NiMARE
- https://github.com/neurostuff/PyMARE
- https://github.com/ngreifer/WeightIt
- https://github.com/ngreifer/cobalt
- https://github.com/nimble-dev/nimble
- https://github.com/njtierney/naniar
- https://github.com/numpy/numpy
- https://github.com/nwfsc-timeseries/MARSS
- https://github.com/openjournals/joss-reviews
- https://github.com/openturns/openturns
- https://github.com/pandas-dev/pandas
- https://github.com/paul-buerkner/brms
- https://github.com/philchalmers/mirt
- https://github.com/pitakakariki/simr
- https://github.com/plotly/plotly.py
- https://github.com/py-econometrics/pyfixest
- https://github.com/py-why
- https://github.com/py-why/EconML
- https://github.com/py-why/causal-learn
- https://github.com/py-why/dowhy
- https://github.com/pydata/xarray
- https://github.com/pymc-devs/pymc
- https://github.com/pymc-devs/pytensor
- https://github.com/pyro-ppl/numpyro
- https://github.com/pyro-ppl/pyro
- https://github.com/pysal/esda
- https://github.com/pysal/libpysal
- https://github.com/pysal/pysal
- https://github.com/pysal/spreg
- https://github.com/pytest-dev/pytest
- https://github.com/quarto-dev/quarto-cli
- https://github.com/r-lib/testthat
- https://github.com/r-spatial/gstat
- https://github.com/r-spatial/sf
- https://github.com/r-spatial/spatialreg
- https://github.com/r-spatial/spdep
- https://github.com/raphaelvallat/pingouin
- https://github.com/relf/pyDOE3
- https://github.com/richarddmorey/BayesFactor
- https://github.com/robjhyndman/forecast
- https://github.com/root-project/root
- https://github.com/ropensci
- https://github.com/ropensci/software-review
- https://github.com/ropensci/targets
- https://github.com/rpact-com/rpact
- https://github.com/rstudio/renv
- https://github.com/rstudio/rstudio
- https://github.com/rvlenth/emmeans
- https://github.com/sagemath/sage
- https://github.com/scikit-image/scikit-image
- https://github.com/scikit-learn/scikit-learn
- https://github.com/scipy/scipy
- https://github.com/sdcTools/sdcMicro
- https://github.com/sdcTools/sdcTable
- https://github.com/sebp/scikit-survival
- https://github.com/simsem/semTools
- https://github.com/sktime/sktime
- https://github.com/snakemake/snakemake
- https://github.com/snl-dakota/dakota
- https://github.com/spatstat
- https://github.com/stan-dev/bayesplot
- https://github.com/stan-dev/cmdstan
- https://github.com/stan-dev/cmdstanpy
- https://github.com/stan-dev/cmdstanr
- https://github.com/stan-dev/loo
- https://github.com/stan-dev/math
- https://github.com/stan-dev/rstanarm
- https://github.com/stan-dev/stan
- https://github.com/statistikat/VIM
- https://github.com/statsmodels/statsmodels
- https://github.com/stdlib-js/stdlib
- https://github.com/symengine/symengine
- https://github.com/sympy/sympy
- https://github.com/tensorflow/probability
- https://github.com/thelovelab/DESeq2
- https://github.com/therneau/survival
- https://github.com/tidymodels
- https://github.com/tidymodels/yardstick
- https://github.com/tidyverse/ggplot2
- https://github.com/tidyverts/fable
- https://github.com/tidyverts/fabletools
- https://github.com/tidyverts/feasts
- https://github.com/tidyverts/tsibble
- https://github.com/tnagler/VineCopula
- https://github.com/topepo/caret
- https://github.com/uber/causalml
- https://github.com/unit8co/darts
- https://github.com/uwplse/verdi
- https://github.com/vega/altair
- https://github.com/vega/vega-lite
- https://github.com/vegandevs/vegan
- https://github.com/vincentarelbundock/marginaleffects
- https://github.com/wviechtb/metafor
- https://github.com/xrobin/pROC
- https://github.com/yihui/knitr
- https://github.com/yrosseel/lavaan
- https://github.com/yzhao062/pyod
- https://github.com/zarr-developers/zarr-python
- https://gretl.sourceforge.net/
- https://hesim-dev.github.io/hesim/
- https://imstat.org/
- https://isi-web.org/
- https://joss.theoj.org/
- https://joss.theoj.org/papers
- https://journal.r-project.org/
- https://journals.plos.org/ploscompbiol/article?id=10.1371%2Fjournal.pcbi.1009884
- https://juliastats.org/
- https://mcmc-jags.sourceforge.io/
- https://monumenta.ch/latein/text.php?hide_apparatus=1&inframe=1&level=4&links=1&rumpfid=Lucretius%2C+De+Rerum+Natura%2C+++++p2%2C+++++p6&tabelle=Lucretius
- https://numfocus.org/
- https://numfocus.org/sponsored-projects
- https://octave.org/
- https://ohdsi.github.io/Hades/
- https://openjournals.theoj.org/
- https://plato.stanford.edu/entries/freedom-ancient/
- https://plato.stanford.edu/entries/lucretius/
- https://r-universe.dev/
- https://ropensci.org/
- https://rss.org.uk/
- https://scipy.org/
- https://semopy.com/
- https://sourceforge.net/p/maxima/code/ci/master/tree/
- https://www.amstat.org/
- https://www.biometricsociety.org/
- https://www.gnu.org/software/gsl/
- https://www.gnu.org/software/pspp/
- https://www.hsph.harvard.edu/miguel-hernan/wp-content/uploads/sites/1268/2024/01/hernanrobins_WhatIf_2jan24.pdf
- https://www.itl.nist.gov/div898/handbook/
- https://www.itl.nist.gov/div898/software/dataplot/
- https://www.jstatsoft.org/
- https://www.mdpi.com/2504-4990/8/6/146
- https://www.metafor-project.org/
- https://www.nist.gov/
- https://www.nist.gov/itl/sed/products-services/statistical-reference-data-sets-strd
- https://www.ohdsi.org/open-source-analytics/
- https://www.openepi.com/
- https://www.r-project.org/
- https://www.r-project.org/foundation/
- https://www.softwareheritage.org/
- https://www.tandfonline.com/journals/gscs20
- https://zenodo.org/

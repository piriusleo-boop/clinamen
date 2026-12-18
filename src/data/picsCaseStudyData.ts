/**
 * CLINAMEN — Dados Estruturados do Estudo de Caso das PICS (§§3–20, §25)
 * Governança: TRUTHMODE OCKHAM EPISTÊMICO v3.0 (FAIL-CLOSED · PROVENIÊNCIA · ANTI-ANACRONISMO).
 *
 * Distinção explícita:
 *  - [O] Fundamento textual lucreciano (De rerum natura)
 *  - [H] Reconstrução filosófico-histórica
 *  - [A/T] Formalização analítica / técnica contemporânea
 */

import type {
  MetamatrixCellType,
  PicsConceptId,
  PicsEpistemicStatus,
  PicsModalityItem,
  PicsUnitKind,
  PicsUniverseKind,
} from '../math/picsCaseStudyMath';

export interface PicsEmpiricalIndicator {
  id: string;
  label: string;
  concept: PicsConceptId;
  unit: PicsUnitKind;
  unitLabel: string;
  universe: PicsUniverseKind;
  version: string;
  v2022: bigint;
  v2023: bigint;
  v2024: bigint;
  whatItCounts: string;
  whatItDoesNotCount: string;
}

export const PICS_EMPIRICAL_INDICATORS_5: PicsEmpiricalIndicator[] = [
  {
    id: 'IND-01',
    label: 'Procedimentos registrados (APS + MAC)',
    concept: 'procedimento',
    unit: 'procedimentos',
    unitLabel: 'Procedimentos (APS+MAC)',
    universe: 'APS+MAC_NACIONAL',
    version: 'MS_TABELA_CONSOLIDADA_2022_2024',
    v2022: 4203243n,
    v2023: 5795791n,
    v2024: 7156703n,
    whatItCounts: 'Registros administrativos de procedimentos de PICS consolidados em APS + MAC.',
    whatItDoesNotCount: 'Não equivale a pessoas distintas, demanda populacional, eficácia clínica ou impacto causal.',
  },
  {
    id: 'IND-02',
    label: 'Participantes registrados',
    concept: 'participacao_registrada',
    unit: 'participantes_registrados',
    unitLabel: 'Participantes registrados',
    universe: 'APS+MAC_NACIONAL',
    version: 'MS_TABELA_CONSOLIDADA_2022_2024',
    v2022: 4909576n,
    v2023: 7287950n,
    v2024: 9006182n,
    whatItCounts: 'Somatório administrativo de participações registradas (inclusive atividades coletivas e repetições).',
    whatItDoesNotCount: 'Não equivale a usuários únicos deduplicados por CPF/CNS nem a cobertura populacional.',
  },
  {
    id: 'IND-03',
    label: 'Equipes APS com registro',
    concept: 'oferta',
    unit: 'equipes_aps',
    unitLabel: 'Equipes APS',
    universe: 'APS_NACIONAL',
    version: 'MS_TABELA_CONSOLIDADA_2022_2024',
    v2022: 19173n,
    v2023: 21403n,
    v2024: 23883n,
    whatItCounts: 'Equipes da Atenção Primária à Saúde que enviaram ao menos um registro de PICS no ano.',
    whatItDoesNotCount: 'Não mede capacidade instalada total, carga horária dedicada nem rotatividade nominal de equipes.',
  },
  {
    id: 'IND-04',
    label: 'Estabelecimentos APS com registro',
    concept: 'oferta',
    unit: 'estabelecimentos_aps',
    unitLabel: 'Estabelecimentos APS',
    universe: 'APS_NACIONAL',
    version: 'MS_TABELA_CONSOLIDADA_2022_2024',
    v2022: 17947n,
    v2023: 18970n,
    v2024: 20941n,
    whatItCounts: 'Estabelecimentos APS com registro administrativo de PICS no ano.',
    whatItDoesNotCount: 'Não mede disponibilidade contínua ao longo do ano nem abrangência de MAC.',
  },
  {
    id: 'IND-05',
    label: 'Municípios APS com registro',
    concept: 'oferta',
    unit: 'municipios_aps',
    unitLabel: 'Municípios APS',
    universe: 'APS_NACIONAL',
    version: 'MS_TABELA_CONSOLIDADA_2022_2024',
    v2022: 4659n,
    v2023: 4640n,
    v2024: 4675n,
    whatItCounts: 'Municípios com ao menos um registro de PICS na APS no respectivo ano.',
    whatItDoesNotCount: 'O saldo líquido (+16) não revela quantos municípios entraram ou saíram nem garante cobertura intramunicipal.',
  },
];

export interface PicsConceptContract {
  id: PicsConceptId;
  name: string;
  definition: string;
  allowedProxyInCase: string;
  forbiddenSubstitutions: string;
  requiredInstrument: string;
}

export const PICS_19_CONCEPTS_REGISTRY: PicsConceptContract[] = [
  {
    id: 'procedimento',
    name: '1. Procedimento',
    definition: 'Ato técnico-assistencial codificado (ex.: SIGTAP) lançado em sistema de produção.',
    allowedProxyInCase: 'Contagem administrativa APS+MAC (4.203.243 → 7.156.703).',
    forbiddenSubstitutions: 'Proibido substituir por pessoa distinta, procura social ou impacto clínico.',
    requiredInstrument: 'SIGTAP / BPA / SIA / SISAB.',
  },
  {
    id: 'atendimento',
    name: '2. Atendimento',
    definition: 'Encontro clínico ou assistencial individual/coletivo que pode conter zero, um ou vários procedimentos.',
    allowedProxyInCase: 'Auriculoterapia (929.920) e Aromaterapia (106.077) na APS 2024.',
    forbiddenSubstitutions: 'Proibido somar diretamente com "participantes registrados" de atividades coletivas.',
    requiredInstrument: 'FAI (Ficha de Atendimento Individual) / PEC.',
  },
  {
    id: 'participacao_registrada',
    name: '3. Participação registrada',
    definition: 'Presença contabilizada em atividade individual ou coletiva; a mesma pessoa pode ser contada várias vezes.',
    allowedProxyInCase: 'Participantes registrados (4.909.576 → 9.006.182) e práticas coletivas APS 2024.',
    forbiddenSubstitutions: 'Proibido tratar como pessoa única, usuário deduplicado ou taxa de cobertura populacional.',
    requiredInstrument: 'FAC (Ficha de Atividade Coletiva) / SISAB / SIA.',
  },
  {
    id: 'pessoa_distinta',
    name: '4. Pessoa distinta',
    definition: 'Indivíduo único identificado e deduplicado na janela temporal de análise.',
    allowedProxyInCase: 'AUSENTE nos totais divulgados (status: NÃO_DISPONÍVEL).',
    forbiddenSubstitutions: 'Proibido inferir a partir de procedimentos ou participações sem chave de deduplicação.',
    requiredInstrument: 'Base nominal/pseudonimizada deduplicada por CNS/CPF.',
  },
  {
    id: 'usuario',
    name: '5. Usuário',
    definition: 'Pessoa vinculada ao SUS que efetivamente acessa ou utiliza o serviço em dado período.',
    allowedProxyInCase: 'AUSENTE nos totais divulgados.',
    forbiddenSubstitutions: 'Proibido equiparar a participação repetida ou a cadastro populacional passivo.',
    requiredInstrument: 'Cadastro individual vinculado + registros de utilização deduplicados.',
  },
  {
    id: 'procura_expressa',
    name: '6. Procura expressa',
    definition: 'Manifestação explícita do cidadão solicitando acesso a uma prática (agendamento, fila, pedido).',
    allowedProxyInCase: 'AUSENTE nos totais divulgados (R mede apenas produção registrada, não procura não atendida).',
    forbiddenSubstitutions: 'Proibido ler +70% em procedimentos como "+70% de procura pela população".',
    requiredInstrument: 'Registros de regulação, agenda, demanda espontânea e filas.',
  },
  {
    id: 'demanda_potencial',
    name: '7. Demanda potencial',
    definition: 'Necessidade ou interesse latente na população-alvo, incluindo pessoas que não chegaram ao serviço.',
    allowedProxyInCase: 'AUSENTE (não observável em sistemas administrativos de produção).',
    forbiddenSubstitutions: 'Proibido deduzir de contagens administrativas ou mesmo de filas expressas.',
    requiredInstrument: 'Inquérito populacional probabilístico (ex.: PNS / amostra representativa).',
  },
  {
    id: 'demanda_reprimida',
    name: '8. Demanda reprimida',
    definition: 'Parcela da procura expressa não atendida por restrições de oferta, acesso ou barreira institucional.',
    allowedProxyInCase: 'AUSENTE; formalizada via conservação de fluxo Q(t+1) = Q(t) + D(t) − Y(t) − X(t).',
    forbiddenSubstitutions: 'Proibido misturar estoque de fila Q(t) com contagem de procedimentos executados.',
    requiredInstrument: 'Sistema de filas/regulação com datas de entrada, atendimento e desistência.',
  },
  {
    id: 'oferta',
    name: '9. Oferta',
    definition: 'Disponibilização institucional efetiva de práticas por equipes, estabelecimentos e profissionais.',
    allowedProxyInCase: 'Parcialmente sinalizada por equipes (19.173→23.883), estabelecimentos e municípios com registro.',
    forbiddenSubstitutions: 'Ter ao menos 1 registro no ano não prova oferta contínua nem integral no município.',
    requiredInstrument: 'CNES, escalas de profissionais, habilitações e agenda ofertada.',
  },
  {
    id: 'capacidade_instalada',
    name: '10. Capacidade instalada',
    definition: 'Potencial estrutural máximo de produção (espaços, profissionais habilitados, horas contratadas).',
    allowedProxyInCase: 'AUSENTE nos totais divulgados.',
    forbiddenSubstitutions: 'Proibido inferir diretamente de contagem anual de estabelecimentos com ≥1 registro.',
    requiredInstrument: 'CNES detalhado por CBO, carga horária e infraestrutura física.',
  },
  {
    id: 'capacidade_efetiva',
    name: '11. Capacidade efetiva',
    definition: 'Capacidade realmente operacional após descontar afastamentos, falta de insumos e indisponibilidades.',
    allowedProxyInCase: 'AUSENTE nos totais divulgados.',
    forbiddenSubstitutions: 'Proibido equiparar à capacidade instalada teórica ou à produção faturada.',
    requiredInstrument: 'Monitoramento operacional local de agendas e insumos.',
  },
  {
    id: 'frequencia',
    name: '12. Frequência',
    definition: 'Número médio de eventos/procedimentos por pessoa distinta em um intervalo (parâmetro f).',
    allowedProxyInCase: 'NÃO IDENTIFICÁVEL sem denominador de pessoas distintas deduplicadas.',
    forbiddenSubstitutions: 'Proibido calcular "procedimentos / participações" como se fosse frequência por pessoa.',
    requiredInstrument: 'Total de procedimentos dividido por pessoas distintas na mesma janela e universo.',
  },
  {
    id: 'cobertura',
    name: '13. Cobertura',
    definition: 'Proporção da população-alvo elegível alcançada efetivamente pelo serviço.',
    allowedProxyInCase: 'AUSENTE (4.675 municípios com ≥1 registro ≠ cobertura populacional de 84% dos brasileiros).',
    forbiddenSubstitutions: 'Proibido usar proporção de municípios com ≥1 registro como cobertura populacional.',
    requiredInstrument: 'Pessoas distintas atendidas / população elegível IBGE/e-SUS.',
  },
  {
    id: 'acesso',
    name: '14. Acesso',
    definition: 'Probabilidade condicional de alguém que busca o serviço conseguir atendimento efetivo (parâmetro a).',
    allowedProxyInCase: 'NÃO IDENTIFICÁVEL a partir de R isolado.',
    forbiddenSubstitutions: 'Proibido inferir aumento de acesso sem medir procura expressa e barreiras.',
    requiredInstrument: 'Razão entre atendidos e solicitantes + tempos de espera e barreiras geográficas.',
  },
  {
    id: 'utilizacao',
    name: '15. Utilização',
    definition: 'Volume efetivo de eventos assistenciais reais E = N · d · a · f realizados no mundo físico.',
    allowedProxyInCase: 'Oculta sob a taxa de captura c e ruído b em R = E · c + b.',
    forbiddenSubstitutions: 'Proibido identificar utilização real E com registro administrativo R quando c pode variar.',
    requiredInstrument: 'Auditoria independente de prontuário/campo + reconciliação de captura c.',
  },
  {
    id: 'eficacia',
    name: '16. Eficácia',
    definition: 'Efeito causal da prática sobre desfecho de saúde sob condições controladas/experimentais.',
    allowedProxyInCase: 'FORA DO ESCOPO dos dados administrativos divulgados.',
    forbiddenSubstitutions: 'Proibido deduzir eficácia clínica do crescimento de procedimentos registrados.',
    requiredInstrument: 'Ensaio clínico randomizado controlado (ECR) / revisão sistemática rigorosa.',
  },
  {
    id: 'efetividade',
    name: '17. Efetividade',
    definition: 'Efeito causal real da política/prática sobre desfechos de saúde em rotina assistencial do SUS.',
    allowedProxyInCase: 'NÃO MEDIDA pelos 5 indicadores administrativos.',
    forbiddenSubstitutions: 'Proibido confundir volume de produção com melhora clínica ou redução de internações.',
    requiredInstrument: 'Desenho quase-experimental/longitudinal com desfechos clínicos independentes.',
  },
  {
    id: 'eficiencia',
    name: '18. Eficiência',
    definition: 'Relação entre recursos empregados (custos reais) e desfechos ou produtos alcançados.',
    allowedProxyInCase: 'AUSENTE (não há custos, horas nem desfechos no conjunto divulgado).',
    forbiddenSubstitutions: 'Proibido afirmar economicidade ou custo-efetividade sem análise econômica dedicada.',
    requiredInstrument: 'Custeio completo + efetividade comparada (ICER/NMB com comparador explícito).',
  },
  {
    id: 'impacto_causal',
    name: '19. Impacto causal',
    definition: 'Contraste contrafactual E[Y(1) − Y(0)] atribuível à política sob identificação explícita.',
    allowedProxyInCase: 'BLOQUEADO nos dados disponíveis (apenas 3 totais anuais agregados).',
    forbiddenSubstitutions: 'Proibido declarar impacto causal a partir de série descritiva de 3 anos.',
    requiredInstrument: 'Painel longitudinal, comparador válido, pré-tendências, auditoria de captura e desfecho.',
  },
];

export const PICS_PRELIMINARY_SERIES_2017_2023: { year: number; procedures: bigint }[] = [
  { year: 2017, procedures: 1970033n },
  { year: 2018, procedures: 2360973n },
  { year: 2019, procedures: 3102008n },
  { year: 2020, procedures: 1852204n },
  { year: 2021, procedures: 2637150n },
  { year: 2022, procedures: 4202750n },
  { year: 2023, procedures: 5720627n },
];

export const PICS_VERSION_COMPARISONS_4 = [
  {
    id: 'VER-01',
    indicator: 'Procedimentos APS+MAC (2022)',
    year: 2022,
    consolidated: 4203243n,
    preliminary: 4202750n,
  },
  {
    id: 'VER-02',
    indicator: 'Procedimentos APS+MAC (2023)',
    year: 2023,
    consolidated: 5795791n,
    preliminary: 5720627n,
  },
  {
    id: 'VER-03',
    indicator: 'Participantes registrados (2022)',
    year: 2022,
    consolidated: 4909576n,
    preliminary: 4909089n,
  },
  {
    id: 'VER-04',
    indicator: 'Participantes registrados (2023)',
    year: 2023,
    consolidated: 7287950n,
    preliminary: 7187994n,
  },
];

export const PICS_CARE_COMPOSITION_2024 = {
  apsProcedures: 3198546n,
  macProcedures: 3958157n,
  chartApsParticipants: 3983345n,
  chartMacParticipants: 5053084n,
  nationalTableParticipants: 9006182n,
};

export const PICS_APS_MODALITIES_2024: PicsModalityItem[] = [
  {
    id: 'MOD-AURIC',
    name: 'Auriculoterapia',
    value2024: 929920n,
    unit: 'atendimentos',
    announcedGrowthPct: 102,
    systemNote: 'Contabilizada em atendimentos individuais na APS (FAI/PEC/SISAB).',
  },
  {
    id: 'MOD-AROMA',
    name: 'Aromaterapia',
    value2024: 106077n,
    unit: 'atendimentos',
    announcedGrowthPct: 181,
    systemNote: 'Contabilizada em atendimentos individuais na APS.',
  },
  {
    id: 'MOD-MTC',
    name: 'Práticas corporais da MTC',
    value2024: 658899n,
    unit: 'participantes_registrados',
    announcedGrowthPct: 208,
    systemNote: 'Contabilizada em participantes registrados (atividades coletivas FAC/SISAB).',
  },
  {
    id: 'MOD-YOGA',
    name: 'Yoga',
    value2024: 217925n,
    unit: 'participantes_registrados',
    announcedGrowthPct: 290,
    systemNote: 'Contabilizada em participantes registrados (atividades coletivas).',
  },
  {
    id: 'MOD-ARTE',
    name: 'Arteterapia',
    value2024: 71429n,
    unit: 'participantes_registrados',
    announcedGrowthPct: 271,
    systemNote: 'Contabilizada em participantes registrados.',
  },
  {
    id: 'MOD-MUSIC',
    name: 'Musicoterapia',
    value2024: 74716n,
    unit: 'participantes_registrados',
    announcedGrowthPct: 374,
    systemNote: 'Contabilizada em participantes registrados.',
  },
];

/**
 * §9 — Cadeias Fenomenológicas Duplas (Cadeia A: Fenômeno Assistencial; Cadeia B: Produção do Indicador)
 * Cada nó contém os 10 campos obrigatórios.
 */
export interface PhenomenologicalNode {
  id: string;
  chain: 'A' | 'B';
  order: number;
  title: string;
  entrada: string;
  processo: string;
  saida: string;
  instrumento: string;
  possiveisConfundidores: string;
  evidenciaDisponivel: string;
  evidenciaAusente: string;
  limitesInterpretacao: string;
  hipotesesAlteracao: string;
  correspondenciaLucreciana: string;
}

export const CHAIN_A_NODES_12: PhenomenologicalNode[] = [
  {
    id: 'A01',
    chain: 'A',
    order: 1,
    title: 'Condições pessoais e sociais',
    entrada: 'Perfil demográfico, morbidade, determinantes sociais e contexto pós-pandêmico.',
    processo: 'Conformação de necessidades de saúde físicas, mentais e comunitárias.',
    saida: 'Estado basal de necessidade de cuidado.',
    instrumento: 'Inquéritos populacionais, IBGE, vigilância epidemiológica.',
    possiveisConfundidores: 'Envelhecimento, recuperação pós-COVID-19, mudanças socioeconômicas.',
    evidenciaDisponivel: 'Ausente nos 5 totais divulgados.',
    evidenciaAusente: 'Prevalência populacional de condições crônicas e sofrimento psíquico.',
    limitesInterpretacao: 'Produção administrativa não revela carga real de morbidade.',
    hipotesesAlteracao: 'H01 (demanda), H12 (choque pós-pandêmico).',
    correspondenciaLucreciana: '[O] DRN III/VI (constituição corporal e contexto coletivo) · [A/T] Heterogeneidade basal.',
  },
  {
    id: 'A02',
    chain: 'A',
    order: 2,
    title: 'Percepção de necessidade',
    entrada: 'Sintomas, sofrimento ou busca preventiva interpretados culturalmente.',
    processo: 'Reconhecimento subjetivo de que uma prática integrativa pode ser relevante.',
    saida: 'Disposição cognitiva inicial à procura.',
    instrumento: 'Pesquisas de percepção e literacia em saúde.',
    possiveisConfundidores: 'Campanhas institucionais, mídia, recomendações comunitárias.',
    evidenciaDisponivel: 'Ausente nos dados divulgados.',
    evidenciaAusente: 'Taxas de conhecimento e aceitação de PICS por região.',
    limitesInterpretacao: 'Alta de registros não distingue consciência espontânea de indução institucional.',
    hipotesesAlteracao: 'H01 (mudança de preferências), H11 (divulgação/política).',
    correspondenciaLucreciana: '[O] DRN IV.465 (opinatus animi — juízo adicionado à percepção) · [A/T] Viés cognitivo.',
  },
  {
    id: 'A03',
    chain: 'A',
    order: 3,
    title: 'Demanda potencial',
    entrada: 'População elegível com necessidade percebida ou latente.',
    processo: 'Agregação populacional de interesse/necessidade antes do contato com o SUS.',
    saida: 'Conjunto latente N · d_latente.',
    instrumento: 'Amostragem probabilística domiciliar (ex.: PNS).',
    possiveisConfundidores: 'Acesso a setor privado/suplementar, barreiras informacionais.',
    evidenciaDisponivel: 'Ausente.',
    evidenciaAusente: 'Denominador populacional de interesse não expresso.',
    limitesInterpretacao: 'Sistemas do SUS jamais observam demanda potencial fora do serviço.',
    hipotesesAlteracao: 'H01, H12.',
    correspondenciaLucreciana: '[O] DRN I.150 / I.265 (constituintes invisíveis) · [A/T] Variável latente.',
  },
  {
    id: 'A04',
    chain: 'A',
    order: 4,
    title: 'Procura expressa',
    entrada: 'Cidadãos que solicitam efetivamente atendimento ou vaga em PICS.',
    processo: 'Manifestação formal em UBS, CAPS, ambulatório ou encaminhamento.',
    saida: 'Fluxo de solicitações D(t).',
    instrumento: 'Agenda de regulação, recepção, prontuário de acolhimento.',
    possiveisConfundidores: 'Encaminhamento interno induzido por oferta disponível.',
    evidenciaDisponivel: 'Ausente nos 5 totais.',
    evidenciaAusente: 'Número de solicitações, recusas e agendamentos não efetivados.',
    limitesInterpretacao: 'Sem D(t), crescimento de R não prova crescimento de procura.',
    hipotesesAlteracao: 'H01, H02 (oferta induzida).',
    correspondenciaLucreciana: '[O] DRN VI.703–711 (múltiplas causas para um sinal) · [A/T] Equifinalidade.',
  },
  {
    id: 'A05',
    chain: 'A',
    order: 5,
    title: 'Oferta institucional',
    entrada: 'Decisão de gestão, recursos financeiros, equipes e profissionais formados.',
    processo: 'Abertura de agendas, grupos coletivos e habilitação de serviços APS/MAC.',
    saida: 'Disponibilidade de vagas e horários.',
    instrumento: 'CNES, portarias, contratos, formação de profissionais.',
    possiveisConfundidores: 'Retomada de grupos coletivos suspensos na pandemia.',
    evidenciaDisponivel: 'Parcial (equipes 19.173→23.883; estabelecimentos 17.947→20.941; municípios 4.659→4.675).',
    evidenciaAusente: 'Carga horária real, continuidade mensal, oferta em MAC.',
    limitesInterpretacao: 'Unidade com ≥1 registro no ano não equivale a oferta plena.',
    hipotesesAlteracao: 'H02 (expansão de oferta), H09 (margem extensiva), H10 (formação).',
    correspondenciaLucreciana: '[O] DRN II (condições de encontro/concursus) · [A/T] Restrição estrutural de oferta.',
  },
  {
    id: 'A06',
    chain: 'A',
    order: 6,
    title: 'Barreiras e acesso',
    entrada: 'Procura expressa frente à oferta e restrições geográficas/horárias.',
    processo: 'Filtragem efetiva expressa pelo parâmetro a ∈ [0, 1].',
    saida: 'Atendimentos efetivados vs. fila reprimida Q(t).',
    instrumento: 'Regulação de vagas, tempos de espera, distância geográfica.',
    possiveisConfundidores: 'Migração entre modalidades, triagem seletiva.',
    evidenciaDisponivel: 'Ausente.',
    evidenciaAusente: 'Taxa de conversão procura→atendimento e desistências X(t).',
    limitesInterpretacao: 'Aumento de produção pode coexistir com aumento ou queda de fila.',
    hipotesesAlteracao: 'H02, H03 (acesso/barreiras).',
    correspondenciaLucreciana: '[O] DRN VI.15 (porosidade seletiva) · [A/T] Seleção e barreira diferencial.',
  },
  {
    id: 'A07',
    chain: 'A',
    order: 7,
    title: 'Atendimento efetivo',
    entrada: 'Usuário que superou barreiras e profissional/equipe disponível.',
    processo: 'Encontro real individual ou coletivo no estabelecimento.',
    saida: 'Evento assistencial físico ocorrido.',
    instrumento: 'Observação direta, prontuário clínico.',
    possiveisConfundidores: 'Diferença entre encontro individual e sessão em grupo de 20 pessoas.',
    evidenciaDisponivel: 'Não observado diretamente (apenas mediado por registro R).',
    evidenciaAusente: 'Auditoria independente de realização física.',
    limitesInterpretacao: 'Atendimento físico pode ocorrer sem registro (subnotificação) ou ser duplicado.',
    hipotesesAlteracao: 'H04 (frequência), H06 (captura).',
    correspondenciaLucreciana: '[O] DRN IV (objeto real vs. simulacro emitido) · [A/T] Fenômeno X vs. dado Y.',
  },
  {
    id: 'A08',
    chain: 'A',
    order: 8,
    title: 'Procedimento realizado',
    entrada: 'Ato técnico executado durante o atendimento.',
    processo: 'Aplicação da prática específica (auriculoterapia, yoga, MTC, etc.).',
    saida: 'Unidade técnica de procedimento físico.',
    instrumento: 'Protocolo clínico e taxonomia SIGTAP.',
    possiveisConfundidores: 'Um atendimento pode gerar múltiplos procedimentos lançados.',
    evidenciaDisponivel: 'Apenas contagens administrativas agregadas.',
    evidenciaAusente: 'Relação procedimentos/atendimento e procedimentos/pessoa.',
    limitesInterpretacao: 'Procedimentos não se confundem com pessoas nem atendimentos.',
    hipotesesAlteracao: 'H04 (intensificação), H05 (composição/mix).',
    correspondenciaLucreciana: '[O] DRN I.12 (crítica à homeomeria) · [A/T] Granularidade e agregação.',
  },
  {
    id: 'A09',
    chain: 'A',
    order: 9,
    title: 'Frequência e continuidade',
    entrada: 'Retornos do mesmo indivíduo ao longo do ano.',
    processo: 'Repetição de sessões (parâmetro f).',
    saida: 'Distribuição de sessões por pessoa distinta.',
    instrumento: 'Coorte longitudinal deduplicada por usuário.',
    possiveisConfundidores: 'Mesmo grupo fiel realizando mais sessões semanais.',
    evidenciaDisponivel: 'Ausente.',
    evidenciaAusente: 'Distribuição de f (média, mediana, cauda longa).',
    limitesInterpretacao: 'Como visto em W3, +70% em R pode ocorrer sem 1 único usuário novo.',
    hipotesesAlteracao: 'H04 (intensificação de frequência).',
    correspondenciaLucreciana: '[O] DRN II (movimento interno oculto sob média) · [A/T] Margem intensiva individual.',
  },
  {
    id: 'A10',
    chain: 'A',
    order: 10,
    title: 'Experiência e adesão',
    entrada: 'Interação contínua usuário-serviço.',
    processo: 'Percepção de cuidado, vínculo e permanência ou abandono.',
    saida: 'Taxa de adesão/retenção.',
    instrumento: 'Instrumentos validados de experiência do paciente e seguimento.',
    possiveisConfundidores: 'Viés de sobrevivência/seleção (quem melhora ou piora sai do grupo).',
    evidenciaDisponivel: 'Ausente.',
    evidenciaAusente: 'Taxas de abandono e satisfação representativas.',
    limitesInterpretacao: 'Permanência em grupo não prova eficácia clínica.',
    hipotesesAlteracao: 'H04, H13 (seleção).',
    correspondenciaLucreciana: '[O] DRN III (desenvolvimento, atrito e variação individual) · [A/T] Atrito longitudinal.',
  },
  {
    id: 'A11',
    chain: 'A',
    order: 11,
    title: 'Efeito intermediário',
    entrada: 'Exposição assistencial combinada a cuidados convencionais.',
    processo: 'Alteração em sintomas autorreferidos, uso de medicamentos ou consultas.',
    saida: 'Indicadores clínicos intermediários.',
    instrumento: 'Escalas clínicas padronizadas e prontuário longitudinal.',
    possiveisConfundidores: 'Tratamentos concomitantes, regressão à média, efeito placebo.',
    evidenciaDisponivel: 'Ausente.',
    evidenciaAusente: 'Medições pré/pós com grupo comparador.',
    limitesInterpretacao: 'Nenhuma inferência de efetividade é autorizada pelos 5 totais.',
    hipotesesAlteracao: 'Fora do escopo identificável pelos totais divulgados.',
    correspondenciaLucreciana: '[O] DRN IV/VI (separar sensação imediata de causa estrutural) · [A/T] Confundimento clínico.',
  },
  {
    id: 'A12',
    chain: 'A',
    order: 12,
    title: 'Desfecho clínico e social',
    entrada: 'Trajetória completa de saúde do usuário e da população.',
    processo: 'Mudança sustentada em morbidade, funcionalidade, qualidade de vida ou custos.',
    saida: 'Contraste contrafactual Y(1) − Y(0).',
    instrumento: 'Desenhos causais com comparador, vinculação de bases (SIH/SIM/prontuário).',
    possiveisConfundidores: 'Todos os confundidores estruturais, seleção e vieses de medição.',
    evidenciaDisponivel: 'Ausente.',
    evidenciaAusente: 'Desfechos clínicos/sociais vinculados e contrafactual.',
    limitesInterpretacao: 'Contagem administrativa de produção nunca demonstra impacto causal.',
    hipotesesAlteracao: 'Gate causal bloqueado (§17).',
    correspondenciaLucreciana: '[O] DRN V.526 & VI.704 (suspender eleição causal única sem prova) · [A/T] Bloqueio fail-closed.',
  },
];

export const CHAIN_B_NODES_12: PhenomenologicalNode[] = [
  {
    id: 'B01',
    chain: 'B',
    order: 1,
    title: 'Evento assistencial ou coletivo',
    entrada: 'Ato realizado na APS ou MAC.',
    processo: 'Ocorrência passível ou não de ser capturada pelos sistemas.',
    saida: 'Evento candidato ao registro.',
    instrumento: 'Fluxo de trabalho clínico da unidade.',
    possiveisConfundidores: 'Práticas informais não enquadradas em código vigente.',
    evidenciaDisponivel: 'Não observado fora do sistema.',
    evidenciaAusente: 'Taxa real de eventos não registrados (1 − c).',
    limitesInterpretacao: 'Ausência de registro não prova ausência de prática (DRN V).',
    hipotesesAlteracao: 'H06 (captura/subnotificação).',
    correspondenciaLucreciana: '[O] DRN V (ausência de registro antigo ≠ inexistência) · [A/T] Subnotificação.',
  },
  {
    id: 'B02',
    chain: 'B',
    order: 2,
    title: 'Decisão e cultura de registro',
    entrada: 'Evento ocorrido + incentivos, capacitação e cobrança de gestão.',
    processo: 'Profissional decide lançar (ou não) a atividade no sistema.',
    saida: 'Registro primário em ficha/prontuário.',
    instrumento: 'PEC, CDS (FAI, FAC, FP), BPA.',
    possiveisConfundidores: 'Campanhas de qualificação de registro, metas de financiamento.',
    evidenciaDisponivel: 'Notas técnicas descrevem sistemas, sem taxa c medida.',
    evidenciaAusente: 'Auditoria de completude de preenchimento por ano.',
    limitesInterpretacao: 'Mudança de incentivo de registro eleva R sem alterar E (Mundo W4).',
    hipotesesAlteracao: 'H06 (expansão de captura), H08 (incentivo/gestão).',
    correspondenciaLucreciana: '[O] DRN IV (canal de transmissão altera aparência) · [A/T] Canal ruidoso.',
  },
  {
    id: 'B03',
    chain: 'B',
    order: 3,
    title: 'Classificação e codificação (SIGTAP)',
    entrada: 'Descrição clínica do ato.',
    processo: 'Mapeamento para código de procedimento/prática (SIGTAP / CBO / ficha).',
    saida: 'Registro codificado.',
    instrumento: 'Tabela SIGTAP, regras de compatibilidade CBO/CNES.',
    possiveisConfundidores: 'Reclassificação de práticas antes lançadas em códigos genéricos.',
    evidenciaDisponivel: 'Existência dos códigos PICS na tabela.',
    evidenciaAusente: 'Série histórica de reclassificações de códigos genéricos para PICS.',
    limitesInterpretacao: 'Reclassificação desloca contagens entre códigos sem criar eventos novos.',
    hipotesesAlteracao: 'H07 (reclassificação/codificação).',
    correspondenciaLucreciana: '[O] DRN I/IV (confusão entre nome/aparência e constituição) · [A/T] Erro de classificação.',
  },
  {
    id: 'B04',
    chain: 'B',
    order: 4,
    title: 'Lançamento em ficha/sistema local',
    entrada: 'Código escolhido + contagem de participantes ou atendimentos.',
    processo: 'Digitação em PEC, FAI, FAC, FP ou BPA.',
    saida: 'Registro digital local.',
    instrumento: 'e-SUS APS (PEC/CDS), SIA/BPA.',
    possiveisConfundidores: 'Diferença estrutural entre FAC (participantes) e FAI (atendimentos).',
    evidenciaDisponivel: 'Unidades distintas observadas na tabela APS 2024 (§8).',
    evidenciaAusente: 'Taxa de erro de digitação e duplicidades locais (termo b).',
    limitesInterpretacao: 'Misturar FAI e FAC gera soma de unidades heterogêneas.',
    hipotesesAlteracao: 'H06, H07, H08.',
    correspondenciaLucreciana: '[O] DRN IV.353 (torre quadrada vista como redonda) · [A/T] Distorção instrumental.',
  },
  {
    id: 'B05',
    chain: 'B',
    order: 5,
    title: 'Validação de cadastro (CNES/INE)',
    entrada: 'Registro local vinculado a estabelecimento e equipe.',
    processo: 'Crítica de consistência contra CNES e identificador nacional de equipe.',
    saida: 'Registro aceito ou rejeitado na crítica.',
    instrumento: 'CNES, regras de validação SISAB/SIA.',
    possiveisConfundidores: 'Regularização cadastral de equipes que já ofertavam PICS.',
    evidenciaDisponivel: 'Contagens anuais de equipes/estabelecimentos APS.',
    evidenciaAusente: 'Taxa de rejeição/inconsistência em 2022 vs 2024.',
    limitesInterpretacao: 'Queda de rejeição cadastral eleva R aprovado sem mudar atendimento físico.',
    hipotesesAlteracao: 'H06 (melhoria de crítica/envio), H09 (margem extensiva).',
    correspondenciaLucreciana: '[O] DRN II (ordem e posição condicionam o efeito) · [A/T] Regra de validação.',
  },
  {
    id: 'B06',
    chain: 'B',
    order: 6,
    title: 'Transmissão e envio municipal',
    entrada: 'Lotes locais validados.',
    processo: 'Envio periódico para bases nacionais (SISAB/SIA).',
    saida: 'Lotes recebidos na competência.',
    instrumento: 'Centralizador e-SUS APS, Transmissor SIA.',
    possiveisConfundidores: 'Atrasos de envio, envios retroativos, conectividade municipal.',
    evidenciaDisponivel: 'Divergências entre versões preliminares e consolidadas (§6: +493 em 2022; +75.164 em 2023).',
    evidenciaAusente: 'Calendário completo de competências extemporâneas.',
    limitesInterpretacao: 'Séries preliminares e consolidadas não podem ser concatenadas silenciosamente.',
    hipotesesAlteracao: 'H08 (revisão/atraso de versão).',
    correspondenciaLucreciana: '[O] DRN VI.03 (chegada defasada de luz e som) · [A/T] Defasagem temporal de envio.',
  },
  {
    id: 'B07',
    chain: 'B',
    order: 7,
    title: 'Processamento nacional (SISAB e SIA)',
    entrada: 'Lotes de APS (SISAB) e MAC (SIA).',
    processo: 'Consolidação, filtros de duplicidade e fechamento de competência.',
    saida: 'Bases nacionais separadas por sistema.',
    instrumento: 'SISAB (APS) e SIA/DATASUS (MAC).',
    possiveisConfundidores: 'Regras diferentes de deduplicação e contagem entre SISAB e SIA.',
    evidenciaDisponivel: 'Composição 2024: APS 3.198.546 + MAC 3.958.157 = 7.156.703.',
    evidenciaAusente: 'Microdados individuais e logs de reconciliação SISAB/SIA.',
    limitesInterpretacao: 'Indicador APS por 1.000 cadastrados ≠ crescimento percentual APS+MAC.',
    hipotesesAlteracao: 'H05 (composição APS/MAC), H08.',
    correspondenciaLucreciana: '[O] DRN I/II (combinação de constituintes heterogêneos) · [A/T] Integração de bases.',
  },
  {
    id: 'B08',
    chain: 'B',
    order: 8,
    title: 'Integração e deduplicação (ou ausência)',
    entrada: 'Bases SISAB + SIA.',
    processo: 'Agregação de procedimentos e soma de participantes.',
    saida: 'Tabelas agregadas nacionais.',
    instrumento: 'Scripts de extração e tabulação ministerial.',
    possiveisConfundidores: 'Divergência de 30.247 participantes entre soma APS+MAC do gráfico (9.036.429) e tabela nacional (9.006.182).',
    evidenciaDisponivel: 'Divergência exata de 30.247 observada em §7.',
    evidenciaAusente: 'Nota técnica explicando o critério exato da diferença de 30.247.',
    limitesInterpretacao: 'Nunca reconciliar automaticamente divergências de fonte sem evidência.',
    hipotesesAlteracao: 'H08 (versão/integração).',
    correspondenciaLucreciana: '[O] DRN I.150 (nada surge do nada — cada diferença exige proveniência) · [A/T] Auditoria de divergência.',
  },
  {
    id: 'B09',
    chain: 'B',
    order: 9,
    title: 'Agregação anual e versionamento',
    entrada: 'Bases consolidadas por data de corte.',
    processo: 'Corte temporal (preliminar vs. consolidado) e consolidação anual.',
    saida: 'Totais anuais 2022, 2023 e 2024.',
    instrumento: 'Data de extração e versão da base.',
    possiveisConfundidores: 'Diferenças entre extrações de 2023/2024 e 2025.',
    evidenciaDisponivel: '4 divergências exatas documentadas (§6: 493; 75.164; 487; 99.956).',
    evidenciaAusente: 'Hashes e scripts de cada extração oficial.',
    limitesInterpretacao: 'Três totais anuais escondem sazonalidade, quebras e revisões.',
    hipotesesAlteracao: 'H08.',
    correspondenciaLucreciana: '[O] DRN V (alinhamento temporal estrito) · [A/T] Controle de versão.',
  },
  {
    id: 'B10',
    chain: 'B',
    order: 10,
    title: 'Cálculo de percentuais e painéis',
    entrada: 'Totais anuais e subgrupos por modalidade/nível.',
    processo: 'Divisões, arredondamentos (ex.: 70,27% → "~70%") e construção de gráficos.',
    saida: 'Percentuais de divulgação e gráficos sumários.',
    instrumento: 'Planilhas, painéis BI e apresentações.',
    possiveisConfundidores: 'Arredondamentos e omissão de bases iniciais por modalidade.',
    evidenciaDisponivel: 'Percentuais divulgados por modalidade (102% a 374%) e ~70% geral.',
    evidenciaAusente: 'Bases absolutas de 2022 por modalidade.',
    limitesInterpretacao: 'Proibido inverter percentuais arredondados para inventar bases históricas exatas.',
    hipotesesAlteracao: 'Erro de reconstrução analítica.',
    correspondenciaLucreciana: '[O] DRN IV (perda de informação à distância) · [A/T] Perda em agregação.',
  },
  {
    id: 'B11',
    chain: 'B',
    order: 11,
    title: 'Divulgação institucional e narrativa',
    entrada: 'Percentuais e totais resumidos.',
    processo: 'Tradução em manchetes ("procura cresce 70%", "crescimento exponencial").',
    saida: 'Enunciado público interpretativo.',
    instrumento: 'Notas à imprensa, relatórios de comunicação.',
    possiveisConfundidores: 'Salto semântico de "procedimentos registrados" para "procura/demanda/adesão".',
    evidenciaDisponivel: 'Contraste direto entre narrativa pública e unidade efetiva dos dados.',
    evidenciaAusente: 'Qualquer evidência de procura não atendida ou efetividade clínica na nota.',
    limitesInterpretacao: 'Narrativa institucional é objeto de auditoria, não prova científica.',
    hipotesesAlteracao: 'Confundimento conceitual (§3).',
    correspondenciaLucreciana: '[O] DRN IV.465 (opinatus animi sobreposto ao dado) · [A/T] Deslizamento semântico.',
  },
  {
    id: 'B12',
    chain: 'B',
    order: 12,
    title: 'Leitura crítica e decisão pública',
    entrada: 'Indicadores auditados + contratos semânticos + hipóteses concorrentes.',
    processo: 'Separação entre o observado, o condicional e o não identificado (Gate Ockham).',
    saida: 'Diagnóstico fail-closed e agenda de dados faltantes para revisão humana.',
    instrumento: 'CLINAMEN / TRUTHMODE OCKHAM EPISTÊMICO v3.0.',
    possiveisConfundidores: 'Pressão por conclusão rápida ou validação prematura.',
    evidenciaDisponivel: 'Todos os cálculos exatos e bloqueios auditáveis neste estudo.',
    evidenciaAusente: 'Microdados nominais, filas, auditoria de captura e desfechos.',
    limitesInterpretacao: 'Decisão pública permanece sob revisão humana independente.',
    hipotesesAlteracao: 'Todas (H01–H13) mantidas abertas até evidência discriminante.',
    correspondenciaLucreciana: '[O] DRN V.526 & VI.704 (terapêutica epistêmica contra o erro precipitado) · [A/T] Governança fail-closed.',
  },
];

/**
 * §10 — 8 Estações Investigativas da Produção do Indicador (SISAB, SIA, BPA, CNES, SIGTAP, FP, FAI, FAC, PEC)
 */
export interface IndicatorProductionStation {
  step: number;
  id: string;
  title: string;
  systemsInvolved: string[];
  operation: string;
  keyDistinction: string;
  auditRisk: string;
}

export const INDICATOR_PRODUCTION_STATIONS_8: IndicatorProductionStation[] = [
  {
    step: 1,
    id: 'EST-01',
    title: 'Condições de realização assistencial',
    systemsInvolved: ['CNES', 'SIGTAP'],
    operation: 'Define se o estabelecimento, a equipe e o CBO do profissional estão habilitados para a prática.',
    keyDistinction: 'Capacidade instalada cadastrada no CNES ≠ oferta efetiva contínua ao usuário.',
    auditRisk: 'Atualização tardia do CNES pode fazer oferta preexistente aparecer como "expansão" súbita.',
  },
  {
    step: 2,
    id: 'EST-02',
    title: 'Captura na ponta da APS',
    systemsInvolved: ['PEC', 'FAI', 'FAC', 'FP'],
    operation: 'Registro de atendimentos individuais (FAI), atividades coletivas (FAC) e fichas de procedimentos (FP) via PEC ou CDS.',
    keyDistinction: 'FAI contabiliza atendimentos/procedimentos individuais; FAC contabiliza participantes em atividades coletivas (sem deduplicação simples).',
    auditRisk: 'Misturar saídas de FAI com saídas de FAC viola homogeneidade de unidade (§8).',
  },
  {
    step: 3,
    id: 'EST-03',
    title: 'Captura na Média e Alta Complexidade (MAC)',
    systemsInvolved: ['SIA', 'BPA', 'SIGTAP'],
    operation: 'Faturamento/produção ambulatorial especializada via Boletim de Produção Ambulatorial (BPA-C / BPA-I) segundo códigos SIGTAP.',
    keyDistinction: 'BPA consolidado (BPA-C) não traz identificação nominal de pessoa; BPA-I traz, mas depende de preenchimento.',
    auditRisk: 'MAC responde por 55,31% dos procedimentos de 2024 (3.958.157 de 7.156.703), mas indicadores de equipes/estabelecimentos/municípios divulgados referem-se apenas à APS.',
  },
  {
    step: 4,
    id: 'EST-04',
    title: 'Crítica cadastral e envio municipal',
    systemsInvolved: ['SISAB', 'SIA', 'CNES'],
    operation: 'Validação de competência, consistência CNES/INE/CBO e transmissão eletrônica.',
    keyDistinction: 'Melhoria na taxa de validação/envio aumenta a captura c sem aumentar eventos físicos E.',
    auditRisk: 'Envios retroativos geram divergências entre extrações preliminares e consolidadas (§6).',
  },
  {
    step: 5,
    id: 'EST-05',
    title: 'Processamento nacional separado (APS vs MAC)',
    systemsInvolved: ['SISAB', 'SIA'],
    operation: 'Consolidação independente das bases nacionais da APS (SISAB) e da MAC (SIA).',
    keyDistinction: 'O indicador de "procedimentos APS por 1.000 usuários cadastrados" usa universo APS/SISAB e NÃO é intercambiável com o percentual nacional APS+MAC.',
    auditRisk: 'Dividir procedimentos APS+MAC por equipes ou estabelecimentos apenas da APS mistura universos incompatíveis.',
  },
  {
    step: 6,
    id: 'EST-06',
    title: 'Agregação de participantes e procedimentos',
    systemsInvolved: ['SISAB', 'SIA'],
    operation: 'Soma nacional anual de procedimentos e participantes registrados.',
    keyDistinction: 'Em 2024, o gráfico por nível soma 9.036.429 participantes (3.983.345 + 5.053.084), divergindo em +30.247 da tabela nacional (9.006.182).',
    auditRisk: 'Auto-corrigir a diferença oculta inconsistência real de extração/tabulação.',
  },
  {
    step: 7,
    id: 'EST-07',
    title: 'Tabulação de séries e percentuais',
    systemsInvolved: ['SISAB', 'SIA', 'SIGTAP'],
    operation: 'Cálculo de variações anuais, bienais (70,27% → "~70%") e recortes por prática selecionada.',
    keyDistinction: 'Percentuais arredondados por modalidade não permitem reconstruir com exatidão as bases de 2022.',
    auditRisk: 'Concatenar série preliminar 2017–2023 com consolidada 2022–2024 introduz quebra silenciosa de versão.',
  },
  {
    step: 8,
    id: 'EST-08',
    title: 'Divulgação pública e interpretação',
    systemsInvolved: ['SISAB', 'SIA'],
    operation: 'Comunicação de resultados agregados à imprensa, gestores e sociedade.',
    keyDistinction: 'Produção registrada R = N·d·a·f·c + b ≠ procura, ≠ cobertura, ≠ impacto causal.',
    auditRisk: 'Transformar variação administrativa em alegação causal ou exponencial sem teste e sem denominador.',
  },
];

/**
 * §14 — 13 Hipóteses Concorrentes (H01–H13)
 */
export interface CompetingHypothesisItem {
  id: string;
  title: string;
  parameterTarget: string;
  mechanism: string;
  discriminatingEvidence: string;
  supportCriterion: string;
  refutationCriterion: string;
  status: PicsEpistemicStatus;
}

export const COMPETING_HYPOTHESES_H01_H13: CompetingHypothesisItem[] = [
  {
    id: 'H01',
    title: 'Expansão real da procura/demanda (d)',
    parameterTarget: 'd',
    mechanism: 'Maior parcela da população passou a desejar e buscar PICS no SUS entre 2022 e 2024.',
    discriminatingEvidence: 'Inquéritos populacionais (ex.: PNS), registros de procura expressa e filas de solicitação.',
    supportCriterion: 'Aumento consistente de procura expressa e interesse populacional com c e oferta controlados.',
    refutationCriterion: 'Estabilidade ou queda na procura/solicitações com aumento concentrado em captura ou frequência.',
    status: 'HIPÓTESE',
  },
  {
    id: 'H02',
    title: 'Expansão real da oferta e capacidade (a / oferta)',
    parameterTarget: 'a / oferta',
    mechanism: 'Mais equipes, estabelecimentos, profissionais e agendas passaram a ofertar PICS.',
    discriminatingEvidence: 'Painel CNES/INE de oferta real, horas contratadas e novas agendas abertas.',
    supportCriterion: 'Crescimento concentrado em unidades com abertura documentada de novas agendas e profissionais.',
    refutationCriterion: 'Aumento equivalente em unidades sem qualquer ampliação de capacidade ou agenda.',
    status: 'HIPÓTESE',
  },
  {
    id: 'H03',
    title: 'Redução de barreiras de acesso (a)',
    parameterTarget: 'a',
    mechanism: 'Mesma procura, mas maior taxa de conversão de solicitações em atendimento efetivo.',
    discriminatingEvidence: 'Taxa de atendimento de filas, redução de tempo de espera e queda de desistências X(t).',
    supportCriterion: 'Redução de Q(t) e aumento de Y(t)/D(t) sem elevação proporcional de D(t).',
    refutationCriterion: 'Aumento ou manutenção das barreiras/filas sem ganho na taxa de conversão.',
    status: 'HIPÓTESE',
  },
  {
    id: 'H04',
    title: 'Intensificação da frequência por usuário (f)',
    parameterTarget: 'f',
    mechanism: 'Mesmos usuários realizaram mais sessões/procedimentos por pessoa no ano (como em W3).',
    discriminatingEvidence: 'Base deduplicada por CNS/CPF calculando procedimentos/pessoa distinta por ano.',
    supportCriterion: 'Pessoas distintas estáveis com forte alta em procedimentos por pessoa.',
    refutationCriterion: 'Frequência média por pessoa estável com forte entrada de pessoas distintas.',
    status: 'HIPÓTESE',
  },
  {
    id: 'H05',
    title: 'Mudança de composição entre níveis (APS/MAC) e modalidades',
    parameterTarget: 'Mix APS/MAC e práticas',
    mechanism: 'Crescimento puxado por modalidades coletivas ou pela fatia MAC (55,31% em 2024).',
    discriminatingEvidence: 'Série completa 2022–2024 desagregada por nível (APS vs MAC) e por código SIGTAP.',
    supportCriterion: 'Fração majoritária de ΔR explicada por poucos códigos coletivos ou por MAC.',
    refutationCriterion: 'Crescimento uniforme entre todas as modalidades e entre APS e MAC.',
    status: 'HIPÓTESE',
  },
  {
    id: 'H06',
    title: 'Expansão da captura / redução de subnotificação (c)',
    parameterTarget: 'c',
    mechanism: 'Práticas já existentes passaram a ser mais registradas no PEC/SISAB/SIA (como em W4/W5).',
    discriminatingEvidence: 'Auditoria independente prontuário/campo vs. base nacional; taxa de completude de registro.',
    supportCriterion: 'Aumento de c auditado explica parcela relevante ou integral de R_24/R_22.',
    refutationCriterion: 'Auditoria demonstra taxa c alta e constante entre 2022 e 2024.',
    status: 'HIPÓTESE',
  },
  {
    id: 'H07',
    title: 'Reclassificação e mudanças de codificação (SIGTAP/fichas)',
    parameterTarget: 'Codificação / c',
    mechanism: 'Atos antes registrados em códigos genéricos migraram para códigos específicos de PICS.',
    discriminatingEvidence: 'Série conjunta de códigos PICS e códigos vizinhos/genéricos na mesma unidade.',
    supportCriterion: 'Queda compensatória em códigos genéricos sincronizada com alta em códigos PICS.',
    refutationCriterion: 'Nenhuma migração compensatória observada em códigos adjacentes.',
    status: 'HIPÓTESE',
  },
  {
    id: 'H08',
    title: 'Efeito de versão, envio extemporâneo e duplicidades (b)',
    parameterTarget: 'b / versão',
    mechanism: 'Revisões de bases, envios atrasados e inconsistências de consolidação (ex.: +75.164 em 2023; +30.247 em participantes).',
    discriminatingEvidence: 'Logs de competência, auditoria de duplicidades e notas técnicas de fechamento.',
    supportCriterion: 'Fração significativa da variação associada a lotes retroativos ou registros duplicados.',
    refutationCriterion: 'Auditoria confirma b ≈ 0 e divergências de versão irrelevantes frente a ΔR.',
    status: 'HIPÓTESE',
  },
  {
    id: 'H09',
    title: 'Rotatividade e margem extensiva vs. intensiva de unidades',
    parameterTarget: 'Entrantes / Presentes / Saíntes',
    mechanism: 'Aumento puxado por intensificação em unidades já ativas ou por grande rotatividade oculta sob saldo municipal de +16.',
    discriminatingEvidence: 'Painel nominal por CNES/INE/IBGE (2022–2024).',
    supportCriterion: 'Decomposição exata ΔR mostra predominância clara de uma das margens.',
    refutationCriterion: 'Contribuições proporcionais e rotatividade desprezível no painel nominal.',
    status: 'HIPÓTESE',
  },
  {
    id: 'H10',
    title: 'Qualificação e formação de profissionais',
    parameterTarget: 'Capacidade / a / c',
    mechanism: 'Cursos e capacitações ampliaram simultaneamente a oferta de práticas e o hábito de registrá-las.',
    discriminatingEvidence: 'Registro de profissionais capacitados cruzado com produção CNES/INE antes e depois.',
    supportCriterion: 'Salto de produção sincronizado no tempo com capacitação em unidades tratadas vs. não tratadas.',
    refutationCriterion: 'Ausência de diferencial entre unidades com e sem profissionais capacitados.',
    status: 'HIPÓTESE',
  },
  {
    id: 'H11',
    title: 'Indução política, financiamento ou metas de gestão',
    parameterTarget: 'Incentivos / oferta / c',
    mechanism: 'Portarias, pactuações ou incentivos locais elevaram priorização assistencial e/ou registro.',
    discriminatingEvidence: 'Cronologia de atos normativos municipais/estaduais/federais em desenho DiD/Event Study.',
    supportCriterion: 'Descontinuidade localizada nos entes/datas de adesão normativa.',
    refutationCriterion: 'Trajetória idêntica entre entes com e sem incentivo normativo.',
    status: 'HIPÓTESE',
  },
  {
    id: 'H12',
    title: 'Normalização pós-pandêmica de atividades presenciais e coletivas',
    parameterTarget: 'Base 2022 (choque exógeno)',
    mechanism: '2022 ainda refletia restrições residuais da COVID-19 (especialmente em grupos coletivos); 2023–2024 refletem retomada.',
    discriminatingEvidence: 'Série mensal consistente 2018–2024 separando grupos coletivos de individuais.',
    supportCriterion: 'Trajetória 2022–2024 retorna à tendência pré-2020 após vale de 2020–2021 (note 2020 = 1.852.204 na série preliminar).',
    refutationCriterion: 'Crescimento excede largamente a tendência pré-pandêmica mesmo em práticas não interrompidas.',
    status: 'HIPÓTESE',
  },
  {
    id: 'H13',
    title: 'Combinação simultânea (concorrência não mutuamente exclusiva)',
    parameterTarget: 'Conjunto (N, d, a, f, c, b)',
    mechanism: 'Múltiplos mecanismos (ex.: retomada pós-COVID + expansão de equipes + maior captura + intensificação coletiva) atuam juntos.',
    discriminatingEvidence: 'Decomposição integrada com painel nominal, deduplicação, auditoria de captura e controle temporal.',
    supportCriterion: 'Mais de um fator exibe contribuição não nula na decomposição empírica.',
    refutationCriterion: 'Evidência rigorosa isola um único mecanismo explicando ~100% da variação.',
    status: 'HIPÓTESE',
  },
];

/**
 * §17 — Grafo Causal Candidato (14 variáveis nomeadas) + Classificação dependente da pergunta
 */
export interface CausalDagNode {
  id: string;
  label: string;
  x: number;
  y: number;
  category: 'contexto' | 'politica' | 'oferta' | 'demanda' | 'realizacao' | 'registro' | 'desfecho';
  roleForQuestionDemand: string;
  roleForQuestionPolicy: string;
  roleForQuestionEffectiveness: string;
}

export interface CausalDagEdge {
  from: string;
  to: string;
  note: string;
}

export const PICS_CAUSAL_DAG_NODES_14: CausalDagNode[] = [
  {
    id: 'V01',
    label: 'Contexto pós-pandêmico e demografia',
    x: 60,
    y: 45,
    category: 'contexto',
    roleForQuestionDemand: 'Confundidor estrutural (afeta demanda, oferta e registro)',
    roleForQuestionPolicy: 'Confundidor temporal (choque exógeno em 2022)',
    roleForQuestionEffectiveness: 'Confundidor basal',
  },
  {
    id: 'V02',
    label: 'Política e financiamento PICS',
    x: 60,
    y: 135,
    category: 'politica',
    roleForQuestionDemand: 'Confundidor (induz oferta e captura)',
    roleForQuestionPolicy: 'Exposição / Tratamento de interesse',
    roleForQuestionEffectiveness: 'Instrumento candidato / exposição institucional',
  },
  {
    id: 'V03',
    label: 'Formação de profissionais',
    x: 245,
    y: 95,
    category: 'oferta',
    roleForQuestionDemand: 'Confundidor',
    roleForQuestionPolicy: 'Mediador (política → formação → oferta/registro)',
    roleForQuestionEffectiveness: 'Modificador de efeito / qualidade',
  },
  {
    id: 'V04',
    label: 'Capacidade instalada (CNES/equipes)',
    x: 245,
    y: 185,
    category: 'oferta',
    roleForQuestionDemand: 'Confundidor (expansão de oferta eleva R)',
    roleForQuestionPolicy: 'Mediador da política',
    roleForQuestionEffectiveness: 'Confundidor estrutural',
  },
  {
    id: 'V05',
    label: 'Demanda potencial latente',
    x: 245,
    y: 275,
    category: 'demanda',
    roleForQuestionDemand: 'Construto latente de interesse',
    roleForQuestionPolicy: 'Modificador de efeito',
    roleForQuestionEffectiveness: 'Confundidor não observado',
  },
  {
    id: 'V06',
    label: 'Procura expressa D(t)',
    x: 430,
    y: 275,
    category: 'demanda',
    roleForQuestionDemand: 'Alvo observável proximal',
    roleForQuestionPolicy: 'Mediador / resposta comportamental',
    roleForQuestionEffectiveness: 'Variável de seleção para tratamento',
  },
  {
    id: 'V07',
    label: 'Acesso efetivo e barreiras (a)',
    x: 430,
    y: 185,
    category: 'oferta',
    roleForQuestionDemand: 'Modificador / colisor se condicionado a atendimento',
    roleForQuestionPolicy: 'Mediador central',
    roleForQuestionEffectiveness: 'Seleção ao tratamento',
  },
  {
    id: 'V08',
    label: 'Fila / demanda reprimida Q(t)',
    x: 430,
    y: 350,
    category: 'demanda',
    roleForQuestionDemand: 'Colisor entre procura e oferta (D → Q ← Oferta)',
    roleForQuestionPolicy: 'Desfecho intermediário de pressão assistencial',
    roleForQuestionEffectiveness: 'Marcador de seleção',
  },
  {
    id: 'V09',
    label: 'Utilização real E = N·d·a·f',
    x: 620,
    y: 185,
    category: 'realizacao',
    roleForQuestionDemand: 'Descendente misto (colide demanda, oferta e frequência)',
    roleForQuestionPolicy: 'Desfecho intermediário real',
    roleForQuestionEffectiveness: 'Tratamento efetivamente recebido',
  },
  {
    id: 'V10',
    label: 'Frequência por pessoa (f)',
    x: 620,
    y: 280,
    category: 'realizacao',
    roleForQuestionDemand: 'Confundidor de contagem (eleva procedimentos sem novos usuários)',
    roleForQuestionPolicy: 'Mediador intensivo',
    roleForQuestionEffectiveness: 'Dose-resposta do tratamento',
  },
  {
    id: 'V11',
    label: 'Sistema e cultura de registro (c)',
    x: 430,
    y: 70,
    category: 'registro',
    roleForQuestionDemand: 'Erro de medição diferencial (distorce R sem mudar d)',
    roleForQuestionPolicy: 'Confundidor de medição (política eleva c diretamente)',
    roleForQuestionEffectiveness: 'Viés de medição da exposição',
  },
  {
    id: 'V12',
    label: 'Codificação e versionamento (b)',
    x: 620,
    y: 70,
    category: 'registro',
    roleForQuestionDemand: 'Erro aditivo / quebra de série',
    roleForQuestionPolicy: 'Artefato de consolidação',
    roleForQuestionEffectiveness: 'Erro de classificação',
  },
  {
    id: 'V13',
    label: 'Procedimentos registrados R (observado)',
    x: 805,
    y: 125,
    category: 'registro',
    roleForQuestionDemand: 'Proxy impuro (colisor de E, c e b)',
    roleForQuestionPolicy: 'Proxy ruidoso do desfecho intermediário',
    roleForQuestionEffectiveness: 'Proxy inadequado (não mede desfecho clínico)',
  },
  {
    id: 'V14',
    label: 'Desfecho clínico / social Y',
    x: 805,
    y: 255,
    category: 'desfecho',
    roleForQuestionDemand: 'Fora do escopo da pergunta de demanda',
    roleForQuestionPolicy: 'Desfecho final desejado (ausente nos dados)',
    roleForQuestionEffectiveness: 'Desfecho alvo principal (NÃO OBSERVADO)',
  },
];

export const PICS_CAUSAL_DAG_EDGES: CausalDagEdge[] = [
  { from: 'V01', to: 'V05', note: 'Contexto molda necessidade' },
  { from: 'V01', to: 'V04', note: 'Retomada pós-COVID afeta oferta' },
  { from: 'V01', to: 'V11', note: 'Rotina digital pós-pandemia' },
  { from: 'V02', to: 'V03', note: 'Política financia formação' },
  { from: 'V02', to: 'V04', note: 'Política amplia equipes' },
  { from: 'V02', to: 'V11', note: 'Política incentiva registro' },
  { from: 'V03', to: 'V04', note: 'Profissionais ampliam oferta' },
  { from: 'V03', to: 'V11', note: 'Capacitação melhora lançamento' },
  { from: 'V04', to: 'V07', note: 'Capacidade amplia acesso' },
  { from: 'V04', to: 'V08', note: 'Oferta reduz fila' },
  { from: 'V05', to: 'V06', note: 'Demanda latente gera procura' },
  { from: 'V06', to: 'V07', note: 'Procura encontra acesso' },
  { from: 'V06', to: 'V08', note: 'Procura alimenta fila' },
  { from: 'V07', to: 'V09', note: 'Acesso efetiva utilização' },
  { from: 'V10', to: 'V09', note: 'Frequência multiplica eventos' },
  { from: 'V09', to: 'V13', note: 'Eventos reais entram em R via c' },
  { from: 'V11', to: 'V13', note: 'Captura c multiplica R' },
  { from: 'V12', to: 'V13', note: 'Ruído/versão b soma em R' },
  { from: 'V09', to: 'V14', note: 'Utilização real pode afetar desfecho Y' },
  { from: 'V01', to: 'V14', note: 'Contexto afeta desfecho Y diretamente' },
];

export const PICS_11_CAUSAL_PREREQUISITES: string[] = [
  '1. Definição precisa do estimando causal (ATT, ATE ou efeito de política) e da intervenção.',
  '2. Painel longitudinal nominal/pseudonimizado por município, estabelecimento e equipe (CNES/INE/IBGE).',
  '3. Deduplicação de pessoas distintas por identificador individual (CNS/CPF pseudonimizado).',
  '4. Separação explícita entre universo APS (SISAB) e universo MAC (SIA).',
  '5. Série temporal pré-intervenção suficientemente longa (preferencialmente mensal, pré-2020 a 2024).',
  '6. Grupo comparador não exposto ou desenho de adoção escalonada verificável.',
  '7. Auditoria independente da taxa de captura c para distinguir mudança de registro de mudança real.',
  '8. Controle de reclassificações SIGTAP e de versões/competências de extração.',
  '9. Denominadores populacionais e medidas de capacidade instalada (horas/profissionais).',
  '10. Medição de procura expressa e filas Q(t) distinta da produção realizada.',
  '11. Desfechos clínicos ou sociais independentes da contagem de procedimentos.',
];

/**
 * §19 — Metamatriz Lucrécio (MM01–MM24) com células tipadas e registro explícito de lacunas documentais
 */
export interface PicsMetamatrixRow {
  id: string;
  name: string;
  cellTypes: MetamatrixCellType[];
  linkedModule: string;
  documentaryStatus: 'VERIFICADO_LOCAL' | 'PARCIAL_LOCAL' | 'LACUNA_DOCUMENTAL_NAO_VERIFICADO';
  contentSummary: string;
  blockingRule: string;
}

export const PICS_METAMATRIX_MM01_MM24: PicsMetamatrixRow[] = [
  { id: 'MM01', name: 'Escopo e Identidade do Caso PICS', cellTypes: ['definicao', 'gate'], linkedModule: 'MOD01', documentaryStatus: 'VERIFICADO_LOCAL', contentSummary: 'Delimita o objeto (série 2022–2024 ~70%) sob TRUTHMODE OCKHAM v3.0.', blockingRule: 'Bloqueia expansão de escopo sem fonte.' },
  { id: 'MM02', name: 'Governança Epistemológica & Fail-Closed', cellTypes: ['predicado', 'gate'], linkedModule: 'MOD02', documentaryStatus: 'VERIFICADO_LOCAL', contentSummary: 'Regras de não-invenção, null ≠ 0, revisão humana obrigatória.', blockingRule: 'Bloqueia release_allowed global.' },
  { id: 'MM03', name: 'Fundamentos Lucrecianos [O]/[H]/[A/T]', cellTypes: ['definicao', 'evidencia'], linkedModule: 'MOD03', documentaryStatus: 'VERIFICADO_LOCAL', contentSummary: 'Ancoragem em Livros I–VI sem anacronismo.', blockingRule: 'Proíbe tratar [A/T] como citação antiga [O].' },
  { id: 'MM04', name: 'Contratos Semânticos dos 19 Conceitos', cellTypes: ['definicao', 'gate'], linkedModule: 'MOD04', documentaryStatus: 'VERIFICADO_LOCAL', contentSummary: 'Registro positivo de unidades, universos e substituições proibidas.', blockingRule: 'Bloqueia razões fora do registro positivo (§21).' },
  { id: 'MM05', name: 'Núcleo Empírico (5 Indicadores 2022–2024)', cellTypes: ['contagem', 'evidencia'], linkedModule: 'MOD05', documentaryStatus: 'VERIFICADO_LOCAL', contentSummary: 'Contagens exatas BigInt para procedimentos, participantes, equipes, estabelecimentos e municípios.', blockingRule: 'Bloqueia soma de taxas e projeção exponencial.' },
  { id: 'MM06', name: 'Cadeias Fenomenológicas A e B (24 Nós)', cellTypes: ['definicao', 'evidencia'], linkedModule: 'MOD06', documentaryStatus: 'VERIFICADO_LOCAL', contentSummary: 'Separação estrutural entre fenômeno assistencial (A) e produção do indicador (B).', blockingRule: 'Impede inferir variação de A apenas por variação de B.' },
  { id: 'MM07', name: 'Ockham Condicional e Método Fenomenológico', cellTypes: ['predicado', 'gate'], linkedModule: 'MOD07', documentaryStatus: 'VERIFICADO_LOCAL', contentSummary: 'Parcimônia condicional só após igual adequação empírica.', blockingRule: 'Proíbe simplificar H01–H13 antes de evidência discriminante.' },
  { id: 'MM08', name: 'Controles LU (30 Controles)', cellTypes: ['predicado', 'gate'], linkedModule: 'MOD08', documentaryStatus: 'LACUNA_DOCUMENTAL_NAO_VERIFICADO', contentSummary: 'Texto integral dos "30 controles LU" não está presente no corpus local; estrutura de governança preservada sem invenção.', blockingRule: 'Operações dependentes dos 30 controles LU permanecem BLOQUEADAS (NÃO_VERIFICADO).' },
  { id: 'MM09', name: 'Hipóteses Concorrentes (H01–H13)', cellTypes: ['hipotese', 'evidencia'], linkedModule: 'MOD09', documentaryStatus: 'VERIFICADO_LOCAL', contentSummary: '13 explicações concorrentes com evidências discriminantes e critérios de refutação.', blockingRule: 'Bloqueia atribuição de probabilidades arbitrárias e exclusividade mútua.' },
  { id: 'MM10', name: 'Inferência Causal, DAG (14 Nós) e Registro', cellTypes: ['predicado', 'gate'], linkedModule: 'MOD10', documentaryStatus: 'VERIFICADO_LOCAL', contentSummary: 'Grafo candidato, 11 pré-requisitos causais e bloqueio duro para 3 totais anuais.', blockingRule: 'Bloqueia qualquer estimativa causal a partir de 3 totais anuais.' },
  { id: 'MM11', name: 'Equação de Observação, W1–W5 e Sensibilidade', cellTypes: ['razao', 'predicado'], linkedModule: 'MOD11', documentaryStatus: 'VERIFICADO_LOCAL', contentSummary: 'R = N·d·a·f·c + b, 5 mundos 100→170, bounds [0,85; 3,4], margens e fluxo Q(t+1).', blockingRule: 'Bloqueia interpretar bounds condicionais como IC estatístico.' },
  { id: 'MM12', name: 'Claims Auditáveis e Pipeline de Dependências', cellTypes: ['evidencia', 'gate'], linkedModule: 'MOD12', documentaryStatus: 'VERIFICADO_LOCAL', contentSummary: 'Invalidação reativa de derivados quando entradas ou premissas mudam.', blockingRule: 'Bloqueia reutilizar saída derivada após mutação sem recálculo.' },
  { id: 'MM13', name: 'Visualizações, Curva 8D e 24 Testes de Aceite', cellTypes: ['evidencia', 'predicado'], linkedModule: 'MOD13', documentaryStatus: 'VERIFICADO_LOCAL', contentSummary: 'Gráficos sem extrapolação, bloqueio da Curva de Confusão sem referência e suíte automatizada.', blockingRule: 'Bloqueia índice agregado não validado de confusão e previsão 2025+.' },
  { id: 'MM14', name: 'Fontes, Versões (2017–2023) e Proveniência', cellTypes: ['contagem', 'evidencia'], linkedModule: 'MOD14', documentaryStatus: 'VERIFICADO_LOCAL', contentSummary: 'Trilha preliminar 21.845.745, 4 diffs de versão, divergência 30.247 preservada.', blockingRule: 'Bloqueia concatenação silenciosa e auto-reconciliação.' },
  { id: 'MM15', name: 'Grupo Documental G01', cellTypes: ['evidencia', 'gate'], linkedModule: 'MOD15', documentaryStatus: 'LACUNA_DOCUMENTAL_NAO_VERIFICADO', contentSummary: 'Bloco fonte "Grupo G01" não localizado em private_corpus/; lacuna registrada explicitamente.', blockingRule: 'Células dependentes de G01 bloqueadas (zero preenchimento fictício).' },
  { id: 'MM16', name: 'Matrizes Fonte M01–M04', cellTypes: ['evidencia', 'gate'], linkedModule: 'MOD16', documentaryStatus: 'LACUNA_DOCUMENTAL_NAO_VERIFICADO', contentSummary: 'Matrizes originais M01–M04 ausentes no corpus local verificado.', blockingRule: 'Cálculos sobre M01–M04 bloqueados até fornecimento documental.' },
  { id: 'MM17', name: 'Matrizes Fonte M05–M07', cellTypes: ['evidencia', 'gate'], linkedModule: 'MOD17', documentaryStatus: 'LACUNA_DOCUMENTAL_NAO_VERIFICADO', contentSummary: 'Matrizes originais M05–M07 ausentes no corpus local verificado.', blockingRule: 'Cálculos sobre M05–M07 bloqueados até fornecimento documental.' },
  { id: 'MM18', name: 'Matrizes Fonte M08–M12', cellTypes: ['evidencia', 'gate'], linkedModule: 'MOD18', documentaryStatus: 'LACUNA_DOCUMENTAL_NAO_VERIFICADO', contentSummary: 'Matrizes originais M08–M12 ausentes no corpus local verificado.', blockingRule: 'Cálculos sobre M08–M12 bloqueados até fornecimento documental.' },
  { id: 'MM19', name: 'Matrizes Fonte M13–M14', cellTypes: ['evidencia', 'gate'], linkedModule: 'MOD19', documentaryStatus: 'LACUNA_DOCUMENTAL_NAO_VERIFICADO', contentSummary: 'Matrizes originais M13–M14 ausentes no corpus local verificado.', blockingRule: 'Cálculos sobre M13–M14 bloqueados até fornecimento documental.' },
  { id: 'MM20', name: 'Matriz Fonte M15', cellTypes: ['evidencia', 'gate'], linkedModule: 'MOD20', documentaryStatus: 'LACUNA_DOCUMENTAL_NAO_VERIFICADO', contentSummary: 'Matriz original M15 ausente no corpus local verificado.', blockingRule: 'Cálculos sobre M15 bloqueados até fornecimento documental.' },
  { id: 'MM21', name: 'Grupo Documental G03 — Parte 1', cellTypes: ['evidencia', 'gate'], linkedModule: 'MOD21', documentaryStatus: 'LACUNA_DOCUMENTAL_NAO_VERIFICADO', contentSummary: 'Primeira parte do Grupo G03 ausente no corpus local verificado.', blockingRule: 'Células dependentes de G03-P1 bloqueadas (NÃO_VERIFICADO).' },
  { id: 'MM22', name: 'Grupo Documental G03 — Parte 2', cellTypes: ['evidencia', 'gate'], linkedModule: 'MOD22', documentaryStatus: 'LACUNA_DOCUMENTAL_NAO_VERIFICADO', contentSummary: 'Segunda parte do Grupo G03 ausente no corpus local verificado.', blockingRule: 'Células dependentes de G03-P2 bloqueadas (NÃO_VERIFICADO).' },
  { id: 'MM23', name: 'Articulação com os 6 Livros e 101 Tópicos', cellTypes: ['definicao', 'evidencia'], linkedModule: 'MOD23', documentaryStatus: 'VERIFICADO_LOCAL', contentSummary: 'Mapeamento rastreável aos 6 Livros de De rerum natura e tópicos de METAMATRIX_101.', blockingRule: 'Separação obrigatória [O] vs [H] vs [A/T].' },
  { id: 'MM24', name: 'Critérios de Aceite, Manifesto e Conclusão §25', cellTypes: ['predicado', 'gate'], linkedModule: 'MOD24', documentaryStatus: 'PARCIAL_LOCAL', contentSummary: 'Consolida 24 testes determinísticos, manifesto §23 e conclusão de 5 pontos (§25); status global permanece PROCESSAMENTO_INCOMPLETO.', blockingRule: 'Bloqueia certificação empírica global ou validação causal.' },
];

/**
 * §20 — Articulação com os 6 Livros e Tópicos da Metamatriz (101 Tópicos)
 */
export interface PicsBookArticulation {
  bookId: 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI';
  bookTitle: string;
  topicRefs: string[];
  stratumO: string;
  stratumH: string;
  stratumAT: string;
  concretePicsIssue: string;
}

export const PICS_BOOKS_ARTICULATION_6: PicsBookArticulation[] = [
  {
    bookId: 'I',
    bookTitle: 'Livro I — Conservação, Constituintes Invisíveis e Granularidade',
    topicRefs: ['I.03', 'I.05', 'I.12'],
    stratumO: 'Princípios de conservação (nullam rem e nilo gigni, DRN I.150), inferência do invisível pelos efeitos e crítica à homeomeria (I.12).',
    stratumH: 'O atomismo epicurista distingue constituintes elementares de propriedades macroscópicas sem formular bancos de dados.',
    stratumAT: 'Proveniência estrita de cada contagem, distinção de granularidade (procedimento ≠ atendimento ≠ participação ≠ pessoa) e bloqueio de soma de unidades heterogêneas.',
    concretePicsIssue: 'Impede inferir pessoas distintas ou atribuir propriedades da média nacional APS+MAC a municípios individuais ou somar FAI (atendimentos) com FAC (participantes).',
  },
  {
    bookId: 'II',
    bookTitle: 'Livro II — Composição, Fluxos Ocultos e Clinâmen Analítico',
    topicRefs: ['II.04', 'II.06', 'II.09'],
    stratumO: 'Rebanhos vistos de longe parecem imóveis apesar do movimento contínuo interno; ordem e combinação (concursus, ordo, positura) alteram o resultado.',
    stratumH: 'II.04 corresponde aos versos DRN II.216–293; o clinamen é tese cosmológico-ética, não modelo estatístico.',
    stratumAT: 'Margens extensiva e intensiva ocultas sob totais estáveis e discrepância residual sob referência.',
    concretePicsIssue: 'Mostra que o saldo líquido municipal de +16 (4.659 → 4.675) pode esconder centenas de municípios entrantes e saíntes simultâneos.',
  },
  {
    bookId: 'III',
    bookTitle: 'Livro III — Variação Individual, Atrito e Instrumento',
    topicRefs: ['III.04', 'III.09'],
    stratumO: 'Organização corporal condiciona variação individual, desenvolvimento e dissolução.',
    stratumH: 'Psicologia física epicurista antiga, não nosologia clínica moderna.',
    stratumAT: 'Heterogeneidade de usuários, atrito longitudinal e viés de sobrevivência em acompanhamento.',
    concretePicsIssue: 'Adverte que maior frequência de retornos f (Mundo W3) ou permanência em grupos não equivale a melhora clínica da população.',
  },
  {
    bookId: 'IV',
    bookTitle: 'Livro IV — Mediação por Simulacros e Juízo Adicionado (Opinatus Animi)',
    topicRefs: ['IV.05', 'IV.06', 'IV.08'],
    stratumO: 'Torre quadrada parece redonda à distância (DRN IV.353); o erro nasce do juízo precipitado que a mente adiciona (opinatus animi, IV.465).',
    stratumH: 'Cânone epicurista da sensação como dado bruto distinto da opinião acrescentada.',
    stratumAT: 'Separação entre Cadeia A (fenômeno assistencial) e Cadeia B (produção administrativa SISAB/SIA) e taxa de captura c em R = E·c + b.',
    concretePicsIssue: 'Explica como +70% em registros administrativos (simulacro/dado) pode ocorrer com demanda estável (W4) ou em queda de −15% (W5).',
  },
  {
    bookId: 'V',
    bookTitle: 'Livro V — Explicações Múltiplas, Temporalidade e Lacuna de Registro',
    topicRefs: ['V.07', 'V.14', 'V.23'],
    stratumO: 'Método de dispor múltiplas causas compatíveis (DRN V.526) e reconhecimento de que ausência de registro antigo não prova inexistência.',
    stratumH: 'Epistemologia epicurista para fenômenos distantes sem evidência discriminante imediata.',
    stratumAT: 'Manutenção aberta de H01–H13, bloqueio de concatenação de versões temporais (2017–2023 vs 2022–2024) e controle do choque pós-COVID em 2022.',
    concretePicsIssue: 'Impede eleger "explosão de procura" como causa única e alerta que ausência de registro em 2022 não prova ausência da prática.',
  },
  {
    bookId: 'VI',
    bookTitle: 'Livro VI — Pluralidade Causal, Balanço de Fluxos e Defasagem de Sinais',
    topicRefs: ['VI.03', 'VI.09', 'VI.11'],
    stratumO: 'Chegada defasada de luz e som (VI.03), balanço hídrico de fluxos do mar (VI.09) e exemplo do cadáver à distância com múltiplas causas (VI.11, DRN VI.704).',
    stratumH: 'Diagnóstico diferencial clássico diante de efeito observado sem acesso direto ao mecanismo.',
    stratumAT: 'Equação de conservação de fila Q(t+1) = Q(t) + D(t) − Y(t) − X(t), atraso de transmissão entre versões e gate causal fail-closed.',
    concretePicsIssue: 'Formaliza o bloqueio causal sobre 3 totais anuais, as divergências de envio retroativo (+75.164 em 2023) e a conservação de fluxo da demanda reprimida.',
  },
];

/**
 * §25 — Conclusão Obrigatória do Estudo (5 Pontos)
 */
export interface PicsMandatoryConclusionPoint {
  number: number;
  title: string;
  statement: string;
  epistemicStatus: PicsEpistemicStatus;
}

export const PICS_MANDATORY_CONCLUSION_5: PicsMandatoryConclusionPoint[] = [
  {
    number: 1,
    title: 'O que os dados efetivamente demonstram',
    statement:
      'Entre 2022 e 2024, os registros administrativos consolidados cresceram de 4.203.243 para 7.156.703 procedimentos APS+MAC (+2.953.460; +70,27%; CAGR 30,49% a.a.) e de 4.909.576 para 9.006.182 participantes registrados (+83,44%), com desaceleração em 2023→2024 e refutação aritmética da exponencial exata (R_2023² − R_2022·R_2024 = +3.509.831.527.852 ≠ 0).',
    epistemicStatus: 'OBSERVADO',
  },
  {
    number: 2,
    title: 'O que os dados NÃO demonstram',
    statement:
      'Os dados não demonstram aumento de 70% na procura populacional, não medem pessoas distintas, cobertura populacional ou demanda reprimida, não comprovam crescimento exponencial contínuo nem sustentam qualquer afirmação de eficácia, efetividade, eficiência ou impacto causal das PICS.',
    epistemicStatus: 'OBSERVADO',
  },
  {
    number: 3,
    title: 'Por que o confundimento ocorre',
    statement:
      'Porque a contagem observada R = N·d·a·f·c + b colapsa cinco dimensões multiplicativas (população, procura, acesso, frequência e captura) mais erro/ruído aditivo em um único número, tornando mundos opostos (W1–W5, inclusive queda real de −15% sob dobra de captura) observacionalmente equivalentes, agravado por divergências de versão (§6), diferença de 30.247 participantes (§7) e unidades heterogêneas (§8).',
    epistemicStatus: 'INFERIDO_CONDICIONAL',
  },
  {
    number: 4,
    title: 'Quais evidências discriminantes são indispensáveis',
    statement:
      'Painel longitudinal nominal por CNES/INE/IBGE (para separar margens extensiva e intensiva), deduplicação de pessoas distintas, série mensal pré-2020 a 2024, auditoria independente de captura c, registros de procura expressa e filas Q(t), separação estrita APS/MAC com denominadores populacionais e desfechos clínicos independentes com comparador válido.',
    epistemicStatus: 'INFERIDO_CONDICIONAL',
  },
  {
    number: 5,
    title: 'Estado epistêmico global e revisão humana',
    statement:
      'O estudo permanece em estado global PROCESSAMENTO_INCOMPLETO (release_allowed = false; HUMAN_REVIEW_REQUIRED), tanto pela ausência de microdados primários do SUS quanto pelas lacunas documentais verificadas (blocos G01/G02/G03, matrizes M01–M15 e 30 controles LU ausentes no corpus local), sem validação empírica da metodologia nem automação decisória.',
    epistemicStatus: 'NÃO_VERIFICADO',
  },
];

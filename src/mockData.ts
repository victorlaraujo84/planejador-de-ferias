import { 
  JobRole, 
  ServiceAdherenceLevel, 
  Team, 
  PeriodStatus, 
  StatusTransition, 
  PeriodType, 
  VacationPolicy, 
  Holiday, 
  Collaborator, 
  VacationPeriod 
} from './types';

export const INITIAL_JOB_ROLES: JobRole[] = [
  { id: 'job-1', name: 'Analista', description: 'Analista de Operações', active: true },
  { id: 'job-2', name: 'Coordenador', description: 'Coordenação de Equipe', active: true },
  { id: 'job-3', name: 'Gerente', description: 'Gestão de Área', active: true },
  { id: 'job-4', name: 'Assistente', description: 'Assistente Administrativo', active: true }
];

export const INITIAL_ADHERENCE_LEVELS: ServiceAdherenceLevel[] = [
  { id: 'adh-alta', name: 'Alta', description: 'Serviço crítico 24x7 ou operação contínua', weight: 3, color: 'rose', active: true },
  { id: 'adh-media', name: 'Média', description: 'Operação com horários comerciais estritos', weight: 2, color: 'amber', active: true },
  { id: 'adh-baixa', name: 'Baixa', description: 'Projetos e suporte flexível', weight: 1, color: 'indigo', active: true }
];

// Sem equipes de amostra — cadastradas pelo usuário em Configurações
export const INITIAL_TEAMS: Team[] = [];

export const INITIAL_PERIOD_STATUSES: PeriodStatus[] = [
  { id: 'status-prop', name: 'Proposto', isFinal: false, consumesBalance: false, blocksOverlap: true, order: 1, active: true },
  { id: 'status-aprov', name: 'Aprovado', isFinal: false, consumesBalance: true, blocksOverlap: true, order: 2, active: true },
  { id: 'status-goz', name: 'Gozado', isFinal: true, consumesBalance: true, blocksOverlap: true, order: 3, active: true },
  { id: 'status-canc', name: 'Cancelado', isFinal: true, consumesBalance: false, blocksOverlap: false, order: 4, active: true },
  { id: 'status-rej', name: 'Rejeitado', isFinal: true, consumesBalance: false, blocksOverlap: false, order: 5, active: true }
];

export const INITIAL_TRANSITIONS: StatusTransition[] = [
  { fromStatusId: 'status-prop', toStatusId: 'status-aprov', allowed: true },
  { fromStatusId: 'status-prop', toStatusId: 'status-rej', allowed: true },
  { fromStatusId: 'status-aprov', toStatusId: 'status-goz', allowed: true },
  { fromStatusId: 'status-aprov', toStatusId: 'status-canc', allowed: true }
];

export const INITIAL_PERIOD_TYPES: PeriodType[] = [
  { id: 'type-ferias', name: 'Férias', consumesBalance: true, active: true },
  { id: 'type-abono', name: 'Abono', consumesBalance: true, active: true },
  { id: 'type-lic', name: 'Licença', consumesBalance: false, active: true }
];

export const INITIAL_POLICIES: VacationPolicy[] = [
  {
    id: 'policy-global',
    daysPerCycle: 30,
    minDuration: 5,
    maxDuration: 30,
    maxFractions: 3,
    minDaysPerFraction: 5,
    minDaysForMainFraction: 14,
    minAdvanceNoticeDays: 30,
    minIntervalBetweenPeriodsDays: 30,
    allowStartFriday: false,
    allowStartWeekend: false,
    concessiveDeadlineDays: 335
  }
];

export const INITIAL_HOLIDAYS: Holiday[] = [
  { id: 'hol-1', date: '2026-01-01', name: 'Confraternização Universal', scope: 'nacional', recurrent: true, active: true },
  { id: 'hol-2', date: '2026-02-16', name: 'Carnaval', scope: 'nacional', recurrent: true, active: true },
  { id: 'hol-3', date: '2026-02-17', name: 'Carnaval (Terça)', scope: 'nacional', recurrent: true, active: true },
  { id: 'hol-4', date: '2026-04-03', name: 'Sexta-feira Santa', scope: 'nacional', recurrent: true, active: true },
  { id: 'hol-5', date: '2026-04-21', name: 'Tiradentes', scope: 'nacional', recurrent: true, active: true },
  { id: 'hol-6', date: '2026-05-01', name: 'Dia do Trabalho', scope: 'nacional', recurrent: true, active: true },
  { id: 'hol-7', date: '2026-06-04', name: 'Corpus Christi', scope: 'nacional', recurrent: true, active: true },
  { id: 'hol-8', date: '2026-09-07', name: 'Independência do Brasil', scope: 'nacional', recurrent: true, active: true },
  { id: 'hol-9', date: '2026-10-12', name: 'Nossa Sra. Aparecida', scope: 'nacional', recurrent: true, active: true },
  { id: 'hol-10', date: '2026-11-02', name: 'Finados', scope: 'nacional', recurrent: true, active: true },
  { id: 'hol-11', date: '2026-11-15', name: 'Proclamação da República', scope: 'nacional', recurrent: true, active: true },
  { id: 'hol-12', date: '2026-11-20', name: 'Consciência Negra', scope: 'nacional', recurrent: true, active: true },
  { id: 'hol-13', date: '2026-12-25', name: 'Natal', scope: 'nacional', recurrent: true, active: true }
];

// Sem colaboradores ou períodos de férias de amostra
export const INITIAL_COLLABORATORS: Collaborator[] = [];

export const INITIAL_VACATION_PERIODS: VacationPeriod[] = [];

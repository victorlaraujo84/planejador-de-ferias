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
  { id: 'job-1', name: 'Analista', description: 'Analista de Operações N1/N2', active: true },
  { id: 'job-2', name: 'Coordenador', description: 'Coordenação de Equipe e Turnos', active: true },
  { id: 'job-3', name: 'Gerente', description: 'Gestão de Área e Estratégia', active: true },
  { id: 'job-4', name: 'Assistente', description: 'Assistente Administrativo', active: true }
];

export const INITIAL_ADHERENCE_LEVELS: ServiceAdherenceLevel[] = [
  { id: 'adh-alta', name: 'Alta', description: 'Serviço crítico 24x7 ou operação contínua', weight: 3, color: 'rose', active: true },
  { id: 'adh-media', name: 'Média', description: 'Operação com horários comerciais estritos', weight: 2, color: 'amber', active: true },
  { id: 'adh-baixa', name: 'Baixa', description: 'Projetos e suporte flexível', weight: 1, color: 'indigo', active: true }
];

export const INITIAL_TEAMS: Team[] = [
  { id: 'team-sup', name: 'Suporte N1', description: 'Atendimento e plantão operacional', adherenceLevelId: 'adh-alta', maxSimultaneousAbsences: 2, managerName: 'Mariana Souza', active: true },
  { id: 'team-infra', name: 'Infraestrutura', description: 'Rede, servidores e cloud', adherenceLevelId: 'adh-alta', maxSimultaneousAbsences: 2, managerName: 'Carlos Silveira', active: true },
  { id: 'team-dev', name: 'Desenvolvimento', description: 'Sistemas e automação', adherenceLevelId: 'adh-media', maxSimultaneousAbsences: 2, managerName: 'Bruno Mendes', active: true }
];

export const INITIAL_PERIOD_STATUSES: PeriodStatus[] = [
  { id: 'status-prop', name: 'Proposto', isFinal: false, order: 1, active: true },
  { id: 'status-aprov', name: 'Aprovado', isFinal: false, order: 2, active: true },
  { id: 'status-goz', name: 'Gozado', isFinal: true, order: 3, active: true },
  { id: 'status-canc', name: 'Cancelado', isFinal: true, order: 4, active: true },
  { id: 'status-rej', name: 'Rejeitado', isFinal: true, order: 5, active: true }
];

export const INITIAL_TRANSITIONS: StatusTransition[] = [
  // Proposto -> Aprovado or Rejeitado
  { fromStatusId: 'status-prop', toStatusId: 'status-aprov', allowed: true },
  { fromStatusId: 'status-prop', toStatusId: 'status-rej', allowed: true },
  { fromStatusId: 'status-prop', toStatusId: 'status-canc', allowed: true },
  // Aprovado -> Gozado or Cancelado
  { fromStatusId: 'status-aprov', toStatusId: 'status-goz', allowed: true },
  { fromStatusId: 'status-aprov', toStatusId: 'status-canc', allowed: true }
];

export const INITIAL_PERIOD_TYPES: PeriodType[] = [
  { id: 'type-ferias', name: 'Férias', consumesBalance: true, active: true },
  { id: 'type-abono', name: 'Abono', consumesBalance: true, active: true },
  { id: 'type-lic', name: 'Licença', consumesBalance: false, active: true }
];

export const INITIAL_POLICY: VacationPolicy = {
  id: 'policy-global',
  daysPerCycle: 30,
  minDuration: 5,
  maxDuration: 30,
  maxFractions: 3,
  minDaysPerFraction: 5,
  minDaysForMainFraction: 14,
  minAdvanceNoticeDays: 30,
  allowStartFriday: false,
  allowStartWeekend: false,
  concessiveDeadlineDays: 335
};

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

export const INITIAL_COLLABORATORS: Collaborator[] = [
  // 9 Colaboradores
  { id: 'collab-1', name: 'Carlos Silveira', email: 'carlos@empresa.com', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150', jobId: 'job-1', teamId: 'team-sup', hireDate: '2024-03-10', active: true, avisoEnviado: true, avisoEnviadoEm: '2025-02-10' },
  { id: 'collab-2', name: 'Ana Beatriz', email: 'ana@empresa.com', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150', jobId: 'job-1', teamId: 'team-sup', hireDate: '2022-01-15', active: true, avisoEnviado: false }, // Férias em Dobro
  { id: 'collab-3', name: 'Lucas Martins', email: 'lucas@empresa.com', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150', jobId: 'job-4', teamId: 'team-sup', hireDate: '2025-08-01', active: true, avisoEnviado: false }, // Férias não vencidas
  { id: 'collab-4', name: 'Fernanda Costa', email: 'fernanda@empresa.com', avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150', jobId: 'job-2', teamId: 'team-infra', hireDate: '2021-05-10', active: true, avisoEnviado: false }, // Férias em Dobro
  { id: 'collab-5', name: 'Mariana Souza', email: 'mariana@empresa.com', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150', jobId: 'job-2', teamId: 'team-infra', hireDate: '2024-02-20', active: true, avisoEnviado: true, avisoEnviadoEm: '2025-01-15' },
  { id: 'collab-6', name: 'Gabriel Rocha', email: 'gabriel@empresa.com', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150', jobId: 'job-4', teamId: 'team-infra', hireDate: '2025-03-01', active: true, avisoEnviado: false },
  { id: 'collab-7', name: 'Juliana Dias', email: 'juliana@empresa.com', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150', jobId: 'job-1', teamId: 'team-dev', hireDate: '2024-06-15', active: true, avisoEnviado: true, avisoEnviadoEm: '2025-05-01' },
  { id: 'collab-8', name: 'Bruno Mendes', email: 'bruno@empresa.com', avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150', jobId: 'job-3', teamId: 'team-dev', hireDate: '2023-09-10', active: true, avisoEnviado: false },
  { id: 'collab-9', name: 'Camila Ribeiro', email: 'camila@empresa.com', avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150', jobId: 'job-1', teamId: 'team-dev', hireDate: '2025-09-01', active: true, avisoEnviado: false }
];

export const INITIAL_VACATION_PERIODS: VacationPeriod[] = [
  {
    id: 'vac-1',
    collaboratorId: 'collab-1',
    teamId: 'team-sup',
    startDate: '2025-04-01',
    endDate: '2025-04-15',
    totalDays: 15,
    businessDays: 11,
    typeId: 'type-ferias',
    statusId: 'status-goz',
    referenceYear: 2025,
    notes: 'Férias gozadas',
    avisoEnviado: true,
    avisoEnviadoEm: '2025-02-10',
    auditHistory: [
      { id: 'aud-1', timestamp: '2025-02-10 10:00', userName: 'RH Admin', fromStatusName: 'Proposto', toStatusName: 'Aprovado', reason: 'Aprovado pelo gestor' },
      { id: 'aud-2', timestamp: '2025-04-16 09:00', userName: 'RH Admin', fromStatusName: 'Aprovado', toStatusName: 'Gozado', reason: 'Período concluído' }
    ]
  },
  {
    id: 'vac-2',
    collaboratorId: 'collab-5',
    teamId: 'team-infra',
    startDate: '2026-06-01',
    endDate: '2026-06-20',
    totalDays: 20,
    businessDays: 14,
    typeId: 'type-ferias',
    statusId: 'status-aprov',
    referenceYear: 2026,
    notes: 'Férias aprovadas junho',
    avisoEnviado: true,
    avisoEnviadoEm: '2025-01-15',
    auditHistory: [
      { id: 'aud-3', timestamp: '2025-01-15 11:00', userName: 'RH Admin', fromStatusName: 'Proposto', toStatusName: 'Aprovado', reason: 'Escala OK' }
    ]
  },
  {
    id: 'vac-3',
    collaboratorId: 'collab-7',
    teamId: 'team-dev',
    startDate: '2026-08-01',
    endDate: '2026-08-15',
    totalDays: 15,
    businessDays: 11,
    typeId: 'type-ferias',
    statusId: 'status-prop',
    referenceYear: 2026,
    notes: 'Proposta de férias agosto',
    avisoEnviado: false,
    auditHistory: [
      { id: 'aud-4', timestamp: '2026-05-01 14:00', userName: 'Juliana Dias', fromStatusName: '-', toStatusName: 'Proposto', reason: 'Solicitação inicial' }
    ]
  }
];

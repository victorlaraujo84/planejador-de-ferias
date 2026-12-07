export type UserRole = 'admin' | 'manager' | 'employee';

export interface JobRole {
  id: string;
  name: string;
  description: string;
  active: boolean;
}

export interface ServiceAdherenceLevel {
  id: string;
  name: string; // e.g. "Alta", "Média", "Baixa"
  description: string;
  weight: number; // e.g. 3, 2, 1
  color: 'rose' | 'amber' | 'indigo' | 'emerald';
  active: boolean;
}

export interface Team {
  id: string;
  name: string;
  description: string;
  adherenceLevelId: string;
  maxSimultaneousAbsences: number;
  managerName: string;
  active: boolean;
}

export interface PeriodStatus {
  id: string;
  name: string; // e.g. "Proposto", "Aprovado", "Gozado", "Cancelado", "Rejeitado"
  isFinal: boolean;
  consumesBalance: boolean; // Zero-hardcode: controls if periods with this status deduct from balance
  blocksOverlap: boolean; // Zero-hardcode: controls if periods with this status occupy calendar / block overlap
  order: number;
  active: boolean;
}

export interface StatusTransition {
  fromStatusId: string;
  toStatusId: string;
  allowed: boolean;
}

export interface PeriodType {
  id: string;
  name: string; // "Férias", "Abono", "Licença"
  consumesBalance: boolean;
  active: boolean;
}

export interface VacationPolicy {
  id: string;
  teamId?: string; // undefined = global rule
  effectiveFrom?: string; // YYYY-MM-DD
  daysPerCycle: number; // 30
  minDuration: number; // 5
  maxDuration: number; // 30
  maxFractions: number; // 3
  minDaysPerFraction: number; // 5
  minDaysForMainFraction: number; // 14
  minAdvanceNoticeDays: number; // 30
  minIntervalBetweenPeriodsDays: number; // 30
  allowStartFriday: boolean; // false
  allowStartWeekend: boolean; // false
  concessiveDeadlineDays: number; // 335
}

export interface Holiday {
  id: string;
  date: string; // YYYY-MM-DD
  name: string;
  scope: 'nacional' | 'estadual' | 'municipal' | 'empresa';
  stateUf?: string;
  municipality?: string;
  recurrent: boolean;
  active: boolean;
}

export interface Collaborator {
  id: string;
  name: string;
  email: string;
  avatar: string;
  jobId: string;
  teamId: string;
  hireDate: string; // YYYY-MM-DD
  active: boolean;
  dismissalDate?: string;
  avisoEnviado?: boolean;
  avisoEnviadoEm?: string;
}

export interface StatusAuditLog {
  id: string;
  timestamp: string;
  userName: string;
  fromStatusName: string;
  toStatusName: string;
  reason?: string;
}

export interface VacationPeriod {
  id: string;
  collaboratorId: string;
  teamId: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  totalDays: number;
  businessDays: number;
  typeId: string;
  statusId: string;
  referenceYear: number;
  notes?: string;
  avisoEnviado?: boolean;
  avisoEnviadoEm?: string;
  auditHistory: StatusAuditLog[];
}

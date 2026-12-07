import { 
  Holiday, 
  VacationPeriod, 
  Collaborator, 
  VacationPolicy, 
  Team, 
  PeriodStatus,
  PeriodType,
  StatusTransition
} from '../types';

export function formatDate(dateStr: string): string {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-');
  if (!year || !month || !day) return dateStr;
  return `${day}/${month}/${year}`;
}

export function parseDate(dateStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function dateToString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

/**
 * Resolves the effective VacationPolicy for a given team (team-specific active override, or global rule).
 */
export function resolveEffectivePolicy(
  policies: VacationPolicy[],
  teamId?: string,
  referenceDate: Date = new Date()
): VacationPolicy {
  const refStr = dateToString(referenceDate);
  if (teamId) {
    const teamPolicies = policies
      .filter(p => p.teamId === teamId && (!p.effectiveFrom || p.effectiveFrom <= refStr))
      .sort((a, b) => (b.effectiveFrom || '').localeCompare(a.effectiveFrom || ''));
    if (teamPolicies.length > 0) {
      return teamPolicies[0];
    }
  }
  const globalPolicy = policies.find(p => !p.teamId);
  return globalPolicy || policies[0];
}

export interface CollabVacationCalculations {
  inicioGozoStr: string;
  dataLimiteStr: string;
  situacao: 'Férias não vencidas' | 'Dentro do Prazo' | 'Férias em Dobro';
  anosCompletos: number;
  direitoTotal: number;
  saldoConsolidado: number;
}

export function calculateCollabVacationStatus(
  collaborator: Collaborator,
  vacationPeriods: VacationPeriod[],
  periodStatuses: PeriodStatus[],
  periodTypes: PeriodType[],
  policies: VacationPolicy[] | VacationPolicy,
  currentDate: Date = new Date()
): CollabVacationCalculations {
  const policyList = Array.isArray(policies) ? policies : [policies];
  const policy = resolveEffectivePolicy(policyList, collaborator.teamId, currentDate);

  const hireDate = parseDate(collaborator.hireDate);
  const today = new Date(currentDate);
  today.setHours(0, 0, 0, 0);
  hireDate.setHours(0, 0, 0, 0);

  const diffTime = today.getTime() - hireDate.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  const anosCompletos = Math.max(0, Math.floor(diffDays / 365));

  const direitoTotal = anosCompletos * policy.daysPerCycle;

  // Início do Gozo (Período Aquisitivo) = Admissão + 365 dias
  const inicioGozo = addDays(hireDate, 365);
  inicioGozo.setHours(0, 0, 0, 0);

  // Data Limite (Período Concessivo) = Início do Gozo + dias_concessivo
  const dataLimite = addDays(inicioGozo, policy.concessiveDeadlineDays);
  dataLimite.setHours(0, 0, 0, 0);

  // Zero-hardcode balance consumption: status.consumesBalance AND type.consumesBalance
  const consumingStatusIds = new Set(
    periodStatuses.filter(s => s.consumesBalance).map(s => s.id)
  );
  const consumingTypeIds = new Set(
    periodTypes.filter(t => t.consumesBalance).map(t => t.id)
  );

  const collabPeriods = vacationPeriods.filter(
    p =>
      p.collaboratorId === collaborator.id &&
      consumingStatusIds.has(p.statusId) &&
      consumingTypeIds.has(p.typeId)
  );
  const totalDaysUsed = collabPeriods.reduce((acc, p) => acc + p.totalDays, 0);
  const saldoConsolidado = Math.max(0, direitoTotal - totalDaysUsed);

  let situacao: 'Férias não vencidas' | 'Dentro do Prazo' | 'Férias em Dobro' = 'Dentro do Prazo';
  if (today < inicioGozo) {
    situacao = 'Férias não vencidas';
  } else if (today > dataLimite && saldoConsolidado > 0) {
    situacao = 'Férias em Dobro';
  } else {
    situacao = 'Dentro do Prazo';
  }

  return {
    inicioGozoStr: dateToString(inicioGozo),
    dataLimiteStr: dateToString(dataLimite),
    situacao,
    anosCompletos,
    direitoTotal,
    saldoConsolidado
  };
}

export function getDaysBetween(startDateStr: string, endDateStr: string): number {
  if (!startDateStr || !endDateStr) return 0;
  const start = parseDate(startDateStr);
  const end = parseDate(endDateStr);
  if (start > end) return 0;
  const diffTime = Math.abs(end.getTime() - start.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // Inclusive
}

export function calculateBusinessDays(
  startDateStr: string,
  endDateStr: string,
  holidays: Holiday[]
): { totalDays: number; businessDays: number } {
  if (!startDateStr || !endDateStr) return { totalDays: 0, businessDays: 0 };
  const start = parseDate(startDateStr);
  const end = parseDate(endDateStr);

  if (start > end) return { totalDays: 0, businessDays: 0 };

  let totalDays = 0;
  let businessDays = 0;

  const activeHolidays = holidays.filter(h => h.active);
  const exactHolidayDates = new Set(activeHolidays.map(h => h.date));
  const recurrentMonthDays = new Set(
    activeHolidays.filter(h => h.recurrent).map(h => h.date.slice(5)) // MM-DD
  );

  const curr = new Date(start.getTime());

  while (curr <= end) {
    totalDays++;
    const dayOfWeek = curr.getDay(); // 0 = Sunday, 6 = Saturday
    const dateStr = dateToString(curr);
    const monthDay = dateStr.slice(5);

    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const isHoliday = exactHolidayDates.has(dateStr) || recurrentMonthDays.has(monthDay);

    if (!isWeekend && !isHoliday) {
      businessDays++;
    }

    curr.setDate(curr.getDate() + 1);
  }

  return { totalDays, businessDays };
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export function validateVacationRequest(
  collaboratorId: string,
  teamId: string,
  startDateStr: string,
  endDateStr: string,
  typeId: string,
  statusId: string,
  existingPeriods: VacationPeriod[],
  collaborators: Collaborator[],
  periodStatuses: PeriodStatus[],
  periodTypes: PeriodType[],
  policies: VacationPolicy[] | VacationPolicy,
  teams: Team[],
  editingPeriodId?: string,
  currentDate: Date = new Date()
): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  const collab = collaborators.find(c => c.id === collaboratorId);
  if (!collab) {
    errors.push('Colaborador não encontrado.');
    return { isValid: false, errors, warnings };
  }
  if (!collab.active) {
    errors.push('Não é permitido lançar férias para colaboradores desligados/inativos.');
    return { isValid: false, errors, warnings };
  }

  if (!startDateStr || !endDateStr) {
    errors.push('Informe as datas de início e término.');
    return { isValid: false, errors, warnings };
  }

  const start = parseDate(startDateStr);
  const end = parseDate(endDateStr);
  const today = new Date(currentDate);
  today.setHours(0, 0, 0, 0);

  if (start > end) {
    errors.push('A data de início não pode ser posterior à data de término.');
    return { isValid: false, errors, warnings };
  }

  const policyList = Array.isArray(policies) ? policies : [policies];
  const policy = resolveEffectivePolicy(policyList, teamId, today);
  const requestedDays = getDaysBetween(startDateStr, endDateStr);

  // Duration checks
  if (requestedDays < policy.minDuration) {
    errors.push(`A duração mínima permitida pela regra vigente é de ${policy.minDuration} dias.`);
  }
  if (requestedDays > policy.maxDuration) {
    errors.push(`A duração máxima permitida pela regra vigente é de ${policy.maxDuration} dias.`);
  }

  // Start day checks (Friday & Weekend)
  const startDay = start.getDay(); // 0=Sun, 5=Fri, 6=Sat
  if (!policy.allowStartWeekend && (startDay === 0 || startDay === 6)) {
    errors.push('A regra vigente não permite início das férias em fins de semana (sábado/domingo).');
  }
  if (!policy.allowStartFriday && startDay === 5) {
    errors.push('A regra vigente não permite início das férias às sextas-feiras.');
  }

  // Advance notice check (warning for operational awareness)
  const diffDaysToStart = Math.ceil((start.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDaysToStart >= 0 && diffDaysToStart < policy.minAdvanceNoticeDays) {
    warnings.push(`Antecedência de ${diffDaysToStart} dias está abaixo do mínimo recomendado de ${policy.minAdvanceNoticeDays} dias.`);
  }

  // Check if selected type and status consume balance
  const selectedStatus = periodStatuses.find(s => s.id === statusId);
  const selectedType = periodTypes.find(t => t.id === typeId);
  const willConsumeBalance = Boolean(selectedStatus?.consumesBalance && selectedType?.consumesBalance);

  if (willConsumeBalance) {
    const calc = calculateCollabVacationStatus(collab, existingPeriods, periodStatuses, periodTypes, policyList, today);
    if (requestedDays > calc.saldoConsolidado) {
      errors.push(`Saldo insuficiente. Dias solicitados (${requestedDays}), saldo consolidado disponível (${calc.saldoConsolidado} dias).`);
    }
  }

  // Zero-hardcode overlap check: exclude statuses where blocksOverlap === false
  const overlapBlockingStatusIds = new Set(
    periodStatuses.filter(s => s.blocksOverlap).map(s => s.id)
  );

  const collabActivePeriods = existingPeriods.filter(
    p => p.collaboratorId === collaboratorId && p.id !== editingPeriodId && overlapBlockingStatusIds.has(p.statusId)
  );

  const overlappingForCollab = collabActivePeriods.some(p => {
    const pStart = parseDate(p.startDate);
    const pEnd = parseDate(p.endDate);
    return start <= pEnd && end >= pStart;
  });

  if (overlappingForCollab) {
    errors.push('O colaborador já possui período de férias cadastrado ou sobreposto nestas datas.');
  }

  // Fractions & interval checks for the same reference year
  const sameYearPeriods = collabActivePeriods.filter(p => p.referenceYear === start.getFullYear());
  if (sameYearPeriods.length + 1 > policy.maxFractions) {
    errors.push(`Limite máximo de ${policy.maxFractions} fracionamentos no ano atingido.`);
  }

  if (requestedDays < policy.minDaysPerFraction) {
    errors.push(`Cada fração deve ter no mínimo ${policy.minDaysPerFraction} dias.`);
  }

  // Interval between periods check
  if (policy.minIntervalBetweenPeriodsDays > 0 && !overlappingForCollab) {
    const violatesInterval = collabActivePeriods.some(p => {
      const pStart = parseDate(p.startDate);
      const pEnd = parseDate(p.endDate);
      const gapAfter = Math.floor((start.getTime() - pEnd.getTime()) / (1000 * 60 * 60 * 24)) - 1;
      const gapBefore = Math.floor((pStart.getTime() - end.getTime()) / (1000 * 60 * 60 * 24)) - 1;
      return (gapAfter >= 0 && gapAfter < policy.minIntervalBetweenPeriodsDays) ||
             (gapBefore >= 0 && gapBefore < policy.minIntervalBetweenPeriodsDays);
    });
    if (violatesInterval) {
      warnings.push(`Intervalo entre períodos inferior ao mínimo configurado de ${policy.minIntervalBetweenPeriodsDays} dias.`);
    }
  }

  // Coverage check against team max simultaneous absences
  const team = teams.find(t => t.id === teamId);
  const maxSimultaneous = team ? team.maxSimultaneousAbsences : 2;

  const overlappingTeamPeriods = existingPeriods.filter(p => {
    if (p.teamId !== teamId || p.collaboratorId === collaboratorId || p.id === editingPeriodId) return false;
    if (!overlapBlockingStatusIds.has(p.statusId)) return false;

    const pStart = parseDate(p.startDate);
    const pEnd = parseDate(p.endDate);
    return start <= pEnd && end >= pStart;
  });

  const absentCollabsSet = new Set(overlappingTeamPeriods.map(p => p.collaboratorId));
  if (absentCollabsSet.size >= maxSimultaneous) {
    const absentNames = Array.from(absentCollabsSet)
      .map(id => collaborators.find(c => c.id === id)?.name)
      .filter(Boolean)
      .join(', ');
    warnings.push(`Conflito de Cobertura: ultrapassa o limite de ${maxSimultaneous} ausências simultâneas na equipe ${team?.name || ''}. Já ausentes: ${absentNames}.`);
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings
  };
}

/**
 * Checks whether transitioning from fromStatusId to toStatusId is permitted in the transition matrix.
 */
export function getAllowedTargetStatuses(
  fromStatusId: string,
  periodStatuses: PeriodStatus[],
  statusTransitions: StatusTransition[],
  isAdmin: boolean
): PeriodStatus[] {
  const activeStatuses = periodStatuses.filter(s => s.active).sort((a, b) => a.order - b.order);
  if (isAdmin) {
    return activeStatuses;
  }
  const allowedIds = new Set(
    statusTransitions
      .filter(t => t.fromStatusId === fromStatusId && t.allowed)
      .map(t => t.toStatusId)
  );
  return activeStatuses.filter(s => s.id === fromStatusId || allowedIds.has(s.id));
}

export function exportToCSV(filename: string, rows: object[]): void {
  if (!rows || !rows.length) return;
  const separator = ',';
  const keys = Object.keys(rows[0]);
  const csvContent =
    'data:text/csv;charset=utf-8,' +
    [keys.join(separator), ...rows.map(row => keys.map(k => {
      let cell = (row as any)[k] === null || (row as any)[k] === undefined ? '' : (row as any)[k];
      cell = cell instanceof Date ? cell.toLocaleString() : cell.toString().replace(/"/g, '""');
      if (cell.search(/("|,|\n)/g) >= 0) cell = `"${cell}"`;
      return cell;
    }).join(separator))]
    .join('\n');

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

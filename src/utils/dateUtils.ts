import { 
  Holiday, 
  VacationPeriod, 
  Collaborator, 
  VacationPolicy, 
  Team, 
  PeriodStatus 
} from '../types';

export function formatDate(dateStr: string): string {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-');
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
  policy: VacationPolicy,
  currentDate: Date = new Date()
): CollabVacationCalculations {
  const hireDate = parseDate(collaborator.hireDate);
  
  const diffTime = currentDate.getTime() - hireDate.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  const anosCompletos = Math.max(0, Math.floor(diffDays / 365));
  
  const direitoTotal = Math.max(policy.daysPerCycle, anosCompletos * policy.daysPerCycle);

  // Início do Gozo (Período Aquisitivo) = Admissão + 365 dias
  const inicioGozo = addDays(hireDate, 365);
  // Data Limite (Período Concessivo) = Inicio do Gozo + dias_concessivo
  const dataLimite = addDays(inicioGozo, policy.concessiveDeadlineDays);

  currentDate.setHours(0, 0, 0, 0);
  inicioGozo.setHours(0, 0, 0, 0);
  dataLimite.setHours(0, 0, 0, 0);

  let situacao: 'Férias não vencidas' | 'Dentro do Prazo' | 'Férias em Dobro' = 'Dentro do Prazo';
  if (currentDate < inicioGozo) {
    situacao = 'Férias não vencidas';
  } else if (currentDate > dataLimite) {
    situacao = 'Férias em Dobro';
  } else {
    situacao = 'Dentro do Prazo';
  }

  // Sum days for statuses whose name is 'Aprovado' or 'Gozado' (consumes balance effective)
  const effectiveStatusIds = new Set(
    periodStatuses
      .filter(s => s.name === 'Aprovado' || s.name === 'Gozado' || s.isFinal)
      .map(s => s.id)
  );

  const collabPeriods = vacationPeriods.filter(
    p => p.collaboratorId === collaborator.id && effectiveStatusIds.has(p.statusId)
  );
  const totalDaysUsed = collabPeriods.reduce((acc, p) => acc + p.totalDays, 0);

  const saldoConsolidado = Math.max(0, direitoTotal - totalDaysUsed);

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
  const start = parseDate(startDateStr);
  const end = parseDate(endDateStr);
  if (start > end) return 0;
  const diffTime = Math.abs(end.getTime() - start.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // Inclusive
  return diffDays;
}

export function calculateBusinessDays(
  startDateStr: string,
  endDateStr: string,
  holidays: Holiday[]
): { totalDays: number; businessDays: number } {
  const start = parseDate(startDateStr);
  const end = parseDate(endDateStr);
  
  if (start > end) return { totalDays: 0, businessDays: 0 };

  let totalDays = 0;
  let businessDays = 0;
  
  const holidayDates = new Set(holidays.filter(h => h.active).map(h => h.date));
  const curr = new Date(start.getTime());

  while (curr <= end) {
    totalDays++;
    const dayOfWeek = curr.getDay(); // 0 = Sunday, 6 = Saturday
    const dateStr = dateToString(curr);
    
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const isHoliday = holidayDates.has(dateStr);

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
  existingPeriods: VacationPeriod[],
  collaborators: Collaborator[],
  periodStatuses: PeriodStatus[],
  policy: VacationPolicy,
  teams: Team[],
  editingPeriodId?: string
): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  const start = parseDate(startDateStr);
  const end = parseDate(endDateStr);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (start > end) {
    errors.push('A data de início não pode ser posterior à data de término.');
    return { isValid: false, errors, warnings };
  }

  const requestedDays = getDaysBetween(startDateStr, endDateStr);

  // Min / Max duration check
  if (requestedDays < policy.minDuration) {
    errors.push(`A duração mínima permitida é de ${policy.minDuration} dias.`);
  }
  if (requestedDays > policy.maxDuration) {
    errors.push(`A duração máxima permitida é de ${policy.maxDuration} dias.`);
  }

  // Balance check
  const collab = collaborators.find(c => c.id === collaboratorId);
  if (collab) {
    const calc = calculateCollabVacationStatus(collab, existingPeriods, periodStatuses, policy);
    if (requestedDays > calc.saldoConsolidado) {
      errors.push(`Saldo insuficiente. Dias solicitados (${requestedDays}), saldo consolidado disponível (${calc.saldoConsolidado} dias).`);
    }
  }

  // Overlap check for same collaborator (except Cancelado or Rejeitado)
  const cancelledOrRejectedIds = new Set(
    periodStatuses.filter(s => s.name === 'Cancelado' || s.name === 'Rejeitado').map(s => s.id)
  );

  const overlappingForCollab = existingPeriods.some(p => {
    if (p.collaboratorId !== collaboratorId || p.id === editingPeriodId) return false;
    if (cancelledOrRejectedIds.has(p.statusId)) return false;

    const pStart = parseDate(p.startDate);
    const pEnd = parseDate(p.endDate);
    return start <= pEnd && end >= pStart;
  });

  if (overlappingForCollab) {
    errors.push('O colaborador já possui período de férias cadastrado ou sobreposto nestas datas.');
  }

  // Coverage check against team max simultaneous absences
  const team = teams.find(t => t.id === teamId);
  const maxSimultaneous = team ? team.maxSimultaneousAbsences : 2;

  const overlappingTeamPeriods = existingPeriods.filter(p => {
    if (p.teamId !== teamId || p.collaboratorId === collaboratorId || p.id === editingPeriodId) return false;
    if (cancelledOrRejectedIds.has(p.statusId)) return false;

    const pStart = parseDate(p.startDate);
    const pEnd = parseDate(p.endDate);
    return start <= pEnd && end >= pStart;
  });

  const absentCollabsSet = new Set(overlappingTeamPeriods.map(p => p.collaboratorId));
  if (absentCollabsSet.size >= maxSimultaneous) {
    warnings.push(`Atenção: A inserção destas férias ultrapassa o limite de ${maxSimultaneous} ausências simultâneas configurado para o time ${team?.name || ''}.`);
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings
  };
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

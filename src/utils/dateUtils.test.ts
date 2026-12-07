import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCollabVacationStatus,
  getDaysBetween,
  calculateBusinessDays,
  validateVacationRequest,
  getAllowedTargetStatuses,
  resolveEffectivePolicy
} from './dateUtils';
import {
  INITIAL_HOLIDAYS,
  INITIAL_PERIOD_STATUSES,
  INITIAL_PERIOD_TYPES,
  INITIAL_POLICIES,
  INITIAL_TRANSITIONS
} from '../mockData';
import { Collaborator, Team, VacationPeriod, VacationPolicy } from '../types';

const TEST_TEAMS: Team[] = [
  {
    id: 'team-sup',
    name: 'Equipe A',
    description: 'Teste A',
    adherenceLevelId: 'adh-alta',
    maxSimultaneousAbsences: 2,
    managerName: 'Gestor A',
    active: true
  },
  {
    id: 'team-dev',
    name: 'Equipe B',
    description: 'Teste B',
    adherenceLevelId: 'adh-media',
    maxSimultaneousAbsences: 2,
    managerName: 'Gestor B',
    active: true
  }
];

const TEST_COLLABORATORS: Collaborator[] = [
  { id: 'collab-1', name: 'Colab Prazo', email: 'c1@test.local', avatar: '', jobId: 'job-1', teamId: 'team-sup', hireDate: '2025-03-10', active: true },
  { id: 'collab-2', name: 'Colab Dobro', email: 'c2@test.local', avatar: '', jobId: 'job-1', teamId: 'team-sup', hireDate: '2022-01-15', active: true },
  { id: 'collab-3', name: 'Colab Novo', email: 'c3@test.local', avatar: '', jobId: 'job-4', teamId: 'team-sup', hireDate: '2026-04-15', active: true }
];

const TEST_PERIODS: VacationPeriod[] = [
  {
    id: 'vac-1',
    collaboratorId: 'collab-1',
    teamId: 'team-sup',
    startDate: '2026-04-06',
    endDate: '2026-04-20',
    totalDays: 15,
    businessDays: 11,
    typeId: 'type-ferias',
    statusId: 'status-goz',
    referenceYear: 2026,
    auditHistory: []
  }
];

test('getDaysBetween computes inclusive calendar days accurately', () => {
  assert.equal(getDaysBetween('2026-07-01', '2026-07-15'), 15);
  assert.equal(getDaysBetween('2026-07-01', '2026-07-01'), 1);
  assert.equal(getDaysBetween('2026-07-15', '2026-07-01'), 0);
});

test('calculateBusinessDays excludes weekends and active holidays (including recurrent)', () => {
  const res = calculateBusinessDays('2026-04-01', '2026-04-07', INITIAL_HOLIDAYS);
  assert.equal(res.totalDays, 7);
  assert.equal(res.businessDays, 4);
});

test('calculateCollabVacationStatus identifies Férias não vencidas, Dentro do Prazo, and Férias em Dobro', () => {
  const refDate = new Date(2026, 11, 7);

  const novo = TEST_COLLABORATORS.find(c => c.id === 'collab-3')!;
  const novoCalc = calculateCollabVacationStatus(
    novo,
    TEST_PERIODS,
    INITIAL_PERIOD_STATUSES,
    INITIAL_PERIOD_TYPES,
    INITIAL_POLICIES,
    refDate
  );
  assert.equal(novoCalc.situacao, 'Férias não vencidas');
  assert.equal(novoCalc.direitoTotal, 0);
  assert.equal(novoCalc.saldoConsolidado, 0);

  const prazo = TEST_COLLABORATORS.find(c => c.id === 'collab-1')!;
  const prazoCalc = calculateCollabVacationStatus(
    prazo,
    TEST_PERIODS,
    INITIAL_PERIOD_STATUSES,
    INITIAL_PERIOD_TYPES,
    INITIAL_POLICIES,
    refDate
  );
  assert.equal(prazoCalc.situacao, 'Dentro do Prazo');
  assert.equal(prazoCalc.direitoTotal, 30);
  assert.equal(prazoCalc.saldoConsolidado, 15);

  const dobro = TEST_COLLABORATORS.find(c => c.id === 'collab-2')!;
  const dobroCalc = calculateCollabVacationStatus(
    dobro,
    TEST_PERIODS,
    INITIAL_PERIOD_STATUSES,
    INITIAL_PERIOD_TYPES,
    INITIAL_POLICIES,
    refDate
  );
  assert.equal(dobroCalc.situacao, 'Férias em Dobro');
  assert.equal(dobroCalc.saldoConsolidado, 120);
});

test('cancelled and rejected periods do not consume balance and do not block overlap', () => {
  const refDate = new Date(2026, 11, 7);
  const c1 = TEST_COLLABORATORS.find(c => c.id === 'collab-1')!;
  const extraCancelled: VacationPeriod[] = [
    ...TEST_PERIODS,
    {
      id: 'vac-canc',
      collaboratorId: 'collab-1',
      teamId: 'team-sup',
      startDate: '2026-12-14',
      endDate: '2026-12-28',
      totalDays: 15,
      businessDays: 10,
      typeId: 'type-ferias',
      statusId: 'status-canc',
      referenceYear: 2026,
      auditHistory: []
    }
  ];

  const c1Calc = calculateCollabVacationStatus(
    c1,
    extraCancelled,
    INITIAL_PERIOD_STATUSES,
    INITIAL_PERIOD_TYPES,
    INITIAL_POLICIES,
    refDate
  );
  assert.equal(c1Calc.saldoConsolidado, 15);

  const validation = validateVacationRequest(
    'collab-1',
    'team-sup',
    '2026-12-14',
    '2026-12-28',
    'type-ferias',
    'status-aprov',
    extraCancelled,
    TEST_COLLABORATORS,
    INITIAL_PERIOD_STATUSES,
    INITIAL_PERIOD_TYPES,
    INITIAL_POLICIES,
    TEST_TEAMS,
    undefined,
    refDate
  );
  assert.equal(validation.isValid, true);
});

test('validateVacationRequest blocks Friday/weekend starts when policy forbids them and detects overlap/balance errors', () => {
  const refDate = new Date(2026, 11, 7);

  const fridayRes = validateVacationRequest(
    'collab-2',
    'team-sup',
    '2026-12-11',
    '2026-12-20',
    'type-ferias',
    'status-aprov',
    TEST_PERIODS,
    TEST_COLLABORATORS,
    INITIAL_PERIOD_STATUSES,
    INITIAL_PERIOD_TYPES,
    INITIAL_POLICIES,
    TEST_TEAMS,
    undefined,
    refDate
  );
  assert.equal(fridayRes.isValid, false);
  assert.ok(fridayRes.errors.some(e => e.includes('sextas-feiras')));

  const weekendRes = validateVacationRequest(
    'collab-2',
    'team-sup',
    '2026-12-12',
    '2026-12-20',
    'type-ferias',
    'status-aprov',
    TEST_PERIODS,
    TEST_COLLABORATORS,
    INITIAL_PERIOD_STATUSES,
    INITIAL_PERIOD_TYPES,
    INITIAL_POLICIES,
    TEST_TEAMS,
    undefined,
    refDate
  );
  assert.equal(weekendRes.isValid, false);
  assert.ok(weekendRes.errors.some(e => e.includes('fins de semana')));

  const balanceRes = validateVacationRequest(
    'collab-3',
    'team-sup',
    '2027-01-04',
    '2027-01-13',
    'type-ferias',
    'status-aprov',
    TEST_PERIODS,
    TEST_COLLABORATORS,
    INITIAL_PERIOD_STATUSES,
    INITIAL_PERIOD_TYPES,
    INITIAL_POLICIES,
    TEST_TEAMS,
    undefined,
    refDate
  );
  assert.equal(balanceRes.isValid, false);
  assert.ok(balanceRes.errors.some(e => e.includes('Saldo insuficiente')));
});

test('resolveEffectivePolicy picks team-specific policy over global when active', () => {
  const teamOverride: VacationPolicy = {
    ...INITIAL_POLICIES[0],
    id: 'policy-sup',
    teamId: 'team-sup',
    effectiveFrom: '2026-01-01',
    concessiveDeadlineDays: 300
  };
  const resolved = resolveEffectivePolicy([...INITIAL_POLICIES, teamOverride], 'team-sup', new Date(2026, 11, 7));
  assert.equal(resolved.concessiveDeadlineDays, 300);

  const fallback = resolveEffectivePolicy([...INITIAL_POLICIES, teamOverride], 'team-dev', new Date(2026, 11, 7));
  assert.equal(fallback.concessiveDeadlineDays, 335);
});

test('getAllowedTargetStatuses respects Transition Matrix for non-admins', () => {
  const allowedFromProp = getAllowedTargetStatuses('status-prop', INITIAL_PERIOD_STATUSES, INITIAL_TRANSITIONS, false);
  assert.deepEqual(
    allowedFromProp.map(s => s.id),
    ['status-prop', 'status-aprov', 'status-rej']
  );

  const allowedAdmin = getAllowedTargetStatuses('status-prop', INITIAL_PERIOD_STATUSES, INITIAL_TRANSITIONS, true);
  assert.equal(allowedAdmin.length, INITIAL_PERIOD_STATUSES.length);
});

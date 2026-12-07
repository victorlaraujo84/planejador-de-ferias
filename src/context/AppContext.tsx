import React, { createContext, useContext, useState, useEffect } from 'react';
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
  VacationPeriod,
  UserRole 
} from '../types';
import { 
  INITIAL_JOB_ROLES, 
  INITIAL_ADHERENCE_LEVELS, 
  INITIAL_TEAMS, 
  INITIAL_PERIOD_STATUSES, 
  INITIAL_TRANSITIONS, 
  INITIAL_PERIOD_TYPES, 
  INITIAL_POLICIES, 
  INITIAL_HOLIDAYS, 
  INITIAL_COLLABORATORS, 
  INITIAL_VACATION_PERIODS 
} from '../mockData';
import { validateVacationRequest, getDaysBetween, calculateBusinessDays } from '../utils/dateUtils';

const STORAGE_VERSION = 'v3';

function loadOrInit<T>(key: string, fallback: T): T {
  try {
    const ver = localStorage.getItem('cfc_version');
    if (ver !== STORAGE_VERSION) {
      return fallback;
    }
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
}

interface AppContextType {
  role: UserRole;
  setRole: (role: UserRole) => void;
  activeManagerTeamId: string;
  setActiveManagerTeamId: (teamId: string) => void;
  activeEmployeeId: string;
  setActiveEmployeeId: (collabId: string) => void;

  // Entities
  jobRoles: JobRole[];
  adherenceLevels: ServiceAdherenceLevel[];
  teams: Team[];
  periodStatuses: PeriodStatus[];
  statusTransitions: StatusTransition[];
  periodTypes: PeriodType[];
  policies: VacationPolicy[];
  policy: VacationPolicy; // Global rule convenience accessor
  holidays: Holiday[];
  collaborators: Collaborator[];
  vacationPeriods: VacationPeriod[];

  // Actions
  resetToDefaultSeed: () => void;

  // CRUD for Adherence
  addAdherenceLevel: (item: Omit<ServiceAdherenceLevel, 'id'>) => void;
  updateAdherenceLevel: (id: string, item: Partial<ServiceAdherenceLevel>) => void;
  deleteAdherenceLevel: (id: string) => boolean;

  // CRUD for Teams
  addTeam: (item: Omit<Team, 'id'>) => void;
  updateTeam: (id: string, item: Partial<Team>) => void;
  deleteTeam: (id: string) => boolean;

  // CRUD for Job Roles
  addJobRole: (item: Omit<JobRole, 'id'>) => void;
  updateJobRole: (id: string, item: Partial<JobRole>) => void;
  deleteJobRole: (id: string) => boolean;

  // CRUD for Period Statuses & Transitions
  addPeriodStatus: (item: Omit<PeriodStatus, 'id'>) => void;
  updatePeriodStatus: (id: string, item: Partial<PeriodStatus>) => void;
  deletePeriodStatus: (id: string) => boolean;
  updateTransition: (fromStatusId: string, toStatusId: string, allowed: boolean) => void;

  // CRUD for Period Types
  addPeriodType: (item: Omit<PeriodType, 'id'>) => void;
  updatePeriodType: (id: string, item: Partial<PeriodType>) => void;
  deletePeriodType: (id: string) => boolean;

  // Policies (Global + Team overrides)
  updatePolicy: (policy: VacationPolicy) => void;
  addTeamPolicy: (policy: Omit<VacationPolicy, 'id'>) => void;
  deleteTeamPolicy: (id: string) => void;

  // Holidays
  addHoliday: (item: Omit<Holiday, 'id'>) => void;
  updateHoliday: (id: string, item: Partial<Holiday>) => void;
  deleteHoliday: (id: string) => void;

  // Collaborators
  addCollaborator: (item: Omit<Collaborator, 'id'>) => void;
  updateCollaborator: (id: string, item: Partial<Collaborator>) => void;
  deleteCollaborator: (id: string) => boolean;

  // Vacation Periods
  addVacationPeriod: (item: {
    collaboratorId: string;
    teamId: string;
    startDate: string;
    endDate: string;
    typeId: string;
    statusId: string;
    referenceYear: number;
    notes?: string;
    avisoEnviado?: boolean;
  }) => { success: boolean; errors?: string[]; warnings?: string[] };
  changeVacationStatus: (id: string, newStatusId: string, reason?: string) => { success: boolean; error?: string };
  deleteVacationPeriod: (id: string) => void;

  // Toast
  toasts: ToastMessage[];
  addToast: (message: string, type?: 'success' | 'error' | 'warning' | 'info') => void;
  removeToast: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [role, setRole] = useState<UserRole>('admin');
  const [activeManagerTeamId, setActiveManagerTeamId] = useState<string>('');
  const [activeEmployeeId, setActiveEmployeeId] = useState<string>('');

  const [jobRoles, setJobRoles] = useState<JobRole[]>(() => loadOrInit('cfc_job_roles', INITIAL_JOB_ROLES));
  const [adherenceLevels, setAdherenceLevels] = useState<ServiceAdherenceLevel[]>(() => loadOrInit('cfc_adherence', INITIAL_ADHERENCE_LEVELS));
  const [teams, setTeams] = useState<Team[]>(() => loadOrInit('cfc_teams', INITIAL_TEAMS));
  const [periodStatuses, setPeriodStatuses] = useState<PeriodStatus[]>(() => loadOrInit('cfc_statuses', INITIAL_PERIOD_STATUSES));
  const [statusTransitions, setStatusTransitions] = useState<StatusTransition[]>(() => loadOrInit('cfc_transitions', INITIAL_TRANSITIONS));
  const [periodTypes, setPeriodTypes] = useState<PeriodType[]>(() => loadOrInit('cfc_types', INITIAL_PERIOD_TYPES));
  const [policies, setPolicies] = useState<VacationPolicy[]>(() => loadOrInit('cfc_policies', INITIAL_POLICIES));
  const [holidays, setHolidays] = useState<Holiday[]>(() => loadOrInit('cfc_holidays', INITIAL_HOLIDAYS));
  const [collaborators, setCollaborators] = useState<Collaborator[]>(() => loadOrInit('cfc_collaborators', INITIAL_COLLABORATORS));
  const [vacationPeriods, setVacationPeriods] = useState<VacationPeriod[]>(() => loadOrInit('cfc_vacations', INITIAL_VACATION_PERIODS));

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const policy = policies.find(p => !p.teamId) || policies[0];

  useEffect(() => {
    const activeTeams = teams.filter(t => t.active);
    if (!activeTeams.some(t => t.id === activeManagerTeamId)) {
      setActiveManagerTeamId(activeTeams[0]?.id ?? '');
    }
  }, [teams, activeManagerTeamId]);

  useEffect(() => {
    const activeCollabs = collaborators.filter(c => c.active);
    if (!activeCollabs.some(c => c.id === activeEmployeeId)) {
      setActiveEmployeeId(activeCollabs[0]?.id ?? '');
    }
  }, [collaborators, activeEmployeeId]);

  useEffect(() => {
    localStorage.setItem('cfc_version', STORAGE_VERSION);
    localStorage.setItem('cfc_job_roles', JSON.stringify(jobRoles));
    localStorage.setItem('cfc_adherence', JSON.stringify(adherenceLevels));
    localStorage.setItem('cfc_teams', JSON.stringify(teams));
    localStorage.setItem('cfc_statuses', JSON.stringify(periodStatuses));
    localStorage.setItem('cfc_transitions', JSON.stringify(statusTransitions));
    localStorage.setItem('cfc_types', JSON.stringify(periodTypes));
    localStorage.setItem('cfc_policies', JSON.stringify(policies));
    localStorage.setItem('cfc_holidays', JSON.stringify(holidays));
    localStorage.setItem('cfc_collaborators', JSON.stringify(collaborators));
    localStorage.setItem('cfc_vacations', JSON.stringify(vacationPeriods));
  }, [jobRoles, adherenceLevels, teams, periodStatuses, statusTransitions, periodTypes, policies, holidays, collaborators, vacationPeriods]);

  const addToast = (message: string, type: 'success' | 'error' | 'warning' | 'info' = 'success') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts(prev => [...prev, { id, type, message }]);
    setTimeout(() => removeToast(id), 4500);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const resetToDefaultSeed = () => {
    setJobRoles(INITIAL_JOB_ROLES);
    setAdherenceLevels(INITIAL_ADHERENCE_LEVELS);
    setTeams(INITIAL_TEAMS);
    setPeriodStatuses(INITIAL_PERIOD_STATUSES);
    setStatusTransitions(INITIAL_TRANSITIONS);
    setPeriodTypes(INITIAL_PERIOD_TYPES);
    setPolicies(INITIAL_POLICIES);
    setHolidays(INITIAL_HOLIDAYS);
    setCollaborators(INITIAL_COLLABORATORS);
    setVacationPeriods(INITIAL_VACATION_PERIODS);
    addToast('Base limpa e padrões CLT restaurados com sucesso!', 'success');
  };

  // CRUD Adherence
  const addAdherenceLevel = (item: Omit<ServiceAdherenceLevel, 'id'>) => {
    if (role !== 'admin') return;
    const id = 'adh-' + Math.random().toString(36).substring(2, 9);
    setAdherenceLevels(prev => [...prev, { ...item, id }]);
    addToast('Classificação de aderência adicionada.');
  };
  const updateAdherenceLevel = (id: string, item: Partial<ServiceAdherenceLevel>) => {
    if (role !== 'admin') return;
    setAdherenceLevels(prev => prev.map(x => x.id === id ? { ...x, ...item } : x));
    addToast('Classificação de aderência atualizada.');
  };
  const deleteAdherenceLevel = (id: string) => {
    if (role !== 'admin') return false;
    if (teams.some(t => t.active && t.adherenceLevelId === id)) {
      addToast('Existem equipes ativas vinculadas a esta aderência. Inative-a em vez de excluir.', 'error');
      return false;
    }
    setAdherenceLevels(prev => prev.filter(x => x.id !== id));
    addToast('Classificação removida.', 'info');
    return true;
  };

  // CRUD Teams
  const addTeam = (item: Omit<Team, 'id'>) => {
    if (role !== 'admin') return;
    const id = 'team-' + Math.random().toString(36).substring(2, 9);
    setTeams(prev => [...prev, { ...item, id }]);
    addToast('Equipe adicionada.');
  };
  const updateTeam = (id: string, item: Partial<Team>) => {
    if (role !== 'admin') return;
    setTeams(prev => prev.map(x => x.id === id ? { ...x, ...item } : x));
    addToast('Equipe atualizada.');
  };
  const deleteTeam = (id: string) => {
    if (role !== 'admin') return false;
    if (collaborators.some(c => c.active && c.teamId === id)) {
      addToast('Existem colaboradores ativos nesta equipe. Inative a equipe ou realoque os membros.', 'error');
      return false;
    }
    setTeams(prev => prev.filter(x => x.id !== id));
    addToast('Equipe removida.', 'info');
    return true;
  };

  // CRUD Job Roles
  const addJobRole = (item: Omit<JobRole, 'id'>) => {
    if (role !== 'admin') return;
    const id = 'job-' + Math.random().toString(36).substring(2, 9);
    setJobRoles(prev => [...prev, { ...item, id }]);
    addToast('Cargo adicionado.');
  };
  const updateJobRole = (id: string, item: Partial<JobRole>) => {
    if (role !== 'admin') return;
    setJobRoles(prev => prev.map(x => x.id === id ? { ...x, ...item } : x));
    addToast('Cargo atualizado.');
  };
  const deleteJobRole = (id: string) => {
    if (role !== 'admin') return false;
    if (collaborators.some(c => c.active && c.jobId === id)) {
      addToast('Existem colaboradores ativos vinculados a este cargo. Inative-o em vez de excluir.', 'error');
      return false;
    }
    setJobRoles(prev => prev.filter(x => x.id !== id));
    addToast('Cargo removido.', 'info');
    return true;
  };

  // CRUD Statuses & Transitions
  const addPeriodStatus = (item: Omit<PeriodStatus, 'id'>) => {
    if (role !== 'admin') return;
    const id = 'status-' + Math.random().toString(36).substring(2, 9);
    setPeriodStatuses(prev => [...prev, { ...item, id }]);
    addToast('Status adicionado.');
  };
  const updatePeriodStatus = (id: string, item: Partial<PeriodStatus>) => {
    if (role !== 'admin') return;
    setPeriodStatuses(prev => prev.map(x => x.id === id ? { ...x, ...item } : x));
    addToast('Status atualizado.');
  };
  const deletePeriodStatus = (id: string) => {
    if (role !== 'admin') return false;
    if (vacationPeriods.some(p => p.statusId === id)) {
      addToast('Existem lançamentos vinculados a este status. Inative-o em vez de excluir.', 'error');
      return false;
    }
    setPeriodStatuses(prev => prev.filter(x => x.id !== id));
    addToast('Status removido.', 'info');
    return true;
  };

  const updateTransition = (fromStatusId: string, toStatusId: string, allowed: boolean) => {
    if (role !== 'admin') return;
    setStatusTransitions(prev => {
      const existing = prev.find(t => t.fromStatusId === fromStatusId && t.toStatusId === toStatusId);
      if (existing) {
        return prev.map(t => t.fromStatusId === fromStatusId && t.toStatusId === toStatusId ? { ...t, allowed } : t);
      }
      return [...prev, { fromStatusId, toStatusId, allowed }];
    });
    addToast('Matriz de transições atualizada.');
  };

  // CRUD Types
  const addPeriodType = (item: Omit<PeriodType, 'id'>) => {
    if (role !== 'admin') return;
    const id = 'type-' + Math.random().toString(36).substring(2, 9);
    setPeriodTypes(prev => [...prev, { ...item, id }]);
    addToast('Tipo de período adicionado.');
  };
  const updatePeriodType = (id: string, item: Partial<PeriodType>) => {
    if (role !== 'admin') return;
    setPeriodTypes(prev => prev.map(x => x.id === id ? { ...x, ...item } : x));
    addToast('Tipo de período atualizado.');
  };
  const deletePeriodType = (id: string) => {
    if (role !== 'admin') return false;
    if (vacationPeriods.some(p => p.typeId === id)) {
      addToast('Existem lançamentos com este tipo de período. Inative-o em vez de excluir.', 'error');
      return false;
    }
    setPeriodTypes(prev => prev.filter(x => x.id !== id));
    addToast('Tipo de período removido.', 'info');
    return true;
  };

  // Policies
  const updatePolicy = (newPolicy: VacationPolicy) => {
    if (role !== 'admin') return;
    setPolicies(prev => prev.map(p => p.id === newPolicy.id ? newPolicy : p));
    addToast('Regra de férias atualizada.');
  };
  const addTeamPolicy = (item: Omit<VacationPolicy, 'id'>) => {
    if (role !== 'admin') return;
    const id = 'policy-' + Math.random().toString(36).substring(2, 9);
    setPolicies(prev => [...prev, { ...item, id }]);
    addToast('Regra específica de equipe cadastrada.');
  };
  const deleteTeamPolicy = (id: string) => {
    if (role !== 'admin') return;
    setPolicies(prev => prev.filter(p => p.id !== id));
    addToast('Regra específica removida.', 'info');
  };

  // Holidays
  const addHoliday = (item: Omit<Holiday, 'id'>) => {
    if (role !== 'admin') return;
    const id = 'hol-' + Math.random().toString(36).substring(2, 9);
    setHolidays(prev => [...prev, { ...item, id }]);
    addToast('Feriado adicionado.');
  };
  const updateHoliday = (id: string, item: Partial<Holiday>) => {
    if (role !== 'admin') return;
    setHolidays(prev => prev.map(x => x.id === id ? { ...x, ...item } : x));
    addToast('Feriado atualizado.');
  };
  const deleteHoliday = (id: string) => {
    if (role !== 'admin') return;
    setHolidays(prev => prev.filter(x => x.id !== id));
    addToast('Feriado removido.', 'info');
  };

  // Collaborators
  const addCollaborator = (item: Omit<Collaborator, 'id'>) => {
    if (role === 'employee') return;
    if (role === 'manager' && item.teamId !== activeManagerTeamId) {
      addToast('Gestores só podem cadastrar colaboradores na própria equipe.', 'error');
      return;
    }
    const id = 'collab-' + Math.random().toString(36).substring(2, 9);
    setCollaborators(prev => [...prev, { ...item, id }]);
    addToast('Colaborador cadastrado.');
  };
  const updateCollaborator = (id: string, item: Partial<Collaborator>) => {
    const target = collaborators.find(c => c.id === id);
    if (!target) return;
    if (role === 'manager' && target.teamId !== activeManagerTeamId) {
      addToast('Sem permissão para editar colaborador de outra equipe.', 'error');
      return;
    }
    if (role === 'employee' && id !== activeEmployeeId) {
      addToast('Sem permissão para editar outro colaborador.', 'error');
      return;
    }
    setCollaborators(prev => prev.map(x => x.id === id ? { ...x, ...item } : x));
    addToast('Colaborador atualizado.');
  };
  const deleteCollaborator = (id: string) => {
    if (role !== 'admin') {
      addToast('Apenas administradores podem desligar colaboradores.', 'error');
      return false;
    }
    setCollaborators(prev => prev.map(x => x.id === id ? { ...x, active: false, dismissalDate: new Date().toISOString().substring(0, 10) } : x));
    addToast('Colaborador desligado com histórico preservado.', 'info');
    return true;
  };

  // Vacation Periods
  const addVacationPeriod = (item: {
    collaboratorId: string;
    teamId: string;
    startDate: string;
    endDate: string;
    typeId: string;
    statusId: string;
    referenceYear: number;
    notes?: string;
    avisoEnviado?: boolean;
  }) => {
    if (role === 'manager' && item.teamId !== activeManagerTeamId) {
      return { success: false, errors: ['Gestores só podem lançar férias para sua própria equipe.'] };
    }
    if (role === 'employee' && item.collaboratorId !== activeEmployeeId) {
      return { success: false, errors: ['Colaboradores só podem solicitar férias para si mesmos.'] };
    }

    const validation = validateVacationRequest(
      item.collaboratorId,
      item.teamId,
      item.startDate,
      item.endDate,
      item.typeId,
      item.statusId,
      vacationPeriods,
      collaborators,
      periodStatuses,
      periodTypes,
      policies,
      teams
    );

    if (!validation.isValid) {
      return { success: false, errors: validation.errors, warnings: validation.warnings };
    }

    const totalDays = getDaysBetween(item.startDate, item.endDate);
    const { businessDays } = calculateBusinessDays(item.startDate, item.endDate, holidays);
    const id = 'vac-' + Math.random().toString(36).substring(2, 9);
    const now = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const initialStatusObj = periodStatuses.find(s => s.id === item.statusId);

    const newPeriod: VacationPeriod = {
      ...item,
      id,
      totalDays,
      businessDays,
      avisoEnviadoEm: item.avisoEnviado ? now.slice(0, 10) : undefined,
      auditHistory: [
        {
          id: 'aud-' + Math.random().toString(36).substring(2, 9),
          timestamp: now,
          userName: role === 'admin' ? 'Administrador' : role === 'manager' ? 'Gestor' : 'Colaborador',
          fromStatusName: '-',
          toStatusName: initialStatusObj?.name || 'Proposto',
          reason: 'Solicitação inicial cadastrada'
        }
      ]
    };

    setVacationPeriods(prev => [newPeriod, ...prev]);
    if (validation.warnings.length > 0) {
      addToast(`Férias lançadas com alerta: ${validation.warnings[0]}`, 'warning');
    } else {
      addToast('Férias lançadas com sucesso!', 'success');
    }
    return { success: true, warnings: validation.warnings };
  };

  const changeVacationStatus = (id: string, newStatusId: string, reason?: string) => {
    const period = vacationPeriods.find(p => p.id === id);
    if (!period) return { success: false, error: 'Período não encontrado.' };

    const currentStatus = periodStatuses.find(s => s.id === period.statusId);
    const newStatus = periodStatuses.find(s => s.id === newStatusId);

    if (!currentStatus || !newStatus) return { success: false, error: 'Status inválido.' };

    if (role !== 'admin' && period.statusId !== newStatusId) {
      const allowedTransition = statusTransitions.find(
        t => t.fromStatusId === period.statusId && t.toStatusId === newStatusId && t.allowed
      );
      if (!allowedTransition) {
        return { success: false, error: `Transição de ${currentStatus.name} para ${newStatus.name} não é permitida pela matriz de governança.` };
      }
    }

    const now = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const userName = role === 'admin' ? 'Administrador' : role === 'manager' ? 'Gestor' : 'Colaborador';

    setVacationPeriods(prev => prev.map(p => {
      if (p.id !== id) return p;
      return {
        ...p,
        statusId: newStatusId,
        auditHistory: [
          {
            id: 'aud-' + Math.random().toString(36).substring(2, 9),
            timestamp: now,
            userName,
            fromStatusName: currentStatus.name,
            toStatusName: newStatus.name,
            reason: reason || 'Atualização de status'
          },
          ...p.auditHistory
        ]
      };
    }));

    addToast(`Status alterado para ${newStatus.name}`, 'info');
    return { success: true };
  };

  const deleteVacationPeriod = (id: string) => {
    if (role !== 'admin') {
      addToast('Apenas administradores podem excluir lançamentos.', 'error');
      return;
    }
    setVacationPeriods(prev => prev.filter(p => p.id !== id));
    addToast('Lançamento removido e saldo estornado.', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        role,
        setRole,
        activeManagerTeamId,
        setActiveManagerTeamId,
        activeEmployeeId,
        setActiveEmployeeId,
        jobRoles,
        adherenceLevels,
        teams,
        periodStatuses,
        statusTransitions,
        periodTypes,
        policies,
        policy,
        holidays,
        collaborators,
        vacationPeriods,
        resetToDefaultSeed,
        addAdherenceLevel,
        updateAdherenceLevel,
        deleteAdherenceLevel,
        addTeam,
        updateTeam,
        deleteTeam,
        addJobRole,
        updateJobRole,
        deleteJobRole,
        addPeriodStatus,
        updatePeriodStatus,
        deletePeriodStatus,
        updateTransition,
        addPeriodType,
        updatePeriodType,
        deletePeriodType,
        updatePolicy,
        addTeamPolicy,
        deleteTeamPolicy,
        addHoliday,
        updateHoliday,
        deleteHoliday,
        addCollaborator,
        updateCollaborator,
        deleteCollaborator,
        addVacationPeriod,
        changeVacationStatus,
        deleteVacationPeriod,
        toasts,
        addToast,
        removeToast
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

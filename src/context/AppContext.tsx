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
  INITIAL_POLICY, 
  INITIAL_HOLIDAYS, 
  INITIAL_COLLABORATORS, 
  INITIAL_VACATION_PERIODS 
} from '../mockData';
import { validateVacationRequest, getDaysBetween, calculateBusinessDays } from '../utils/dateUtils';

interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
}

interface AppContextType {
  role: UserRole;
  setRole: (role: UserRole) => void;
  activeManagerTeamId: string; // for manager role simulation (e.g. 'team-sup')
  setActiveManagerTeamId: (teamId: string) => void;
  activeEmployeeId: string; // for employee role simulation (e.g. 'collab-1')
  setActiveEmployeeId: (collabId: string) => void;

  // Entities
  jobRoles: JobRole[];
  adherenceLevels: ServiceAdherenceLevel[];
  teams: Team[];
  periodStatuses: PeriodStatus[];
  statusTransitions: StatusTransition[];
  periodTypes: PeriodType[];
  policy: VacationPolicy;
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

  // Policy
  updatePolicy: (policy: VacationPolicy) => void;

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
  }) => { success: boolean; errors?: string[] };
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
  const [activeManagerTeamId, setActiveManagerTeamId] = useState<string>('team-sup');
  const [activeEmployeeId, setActiveEmployeeId] = useState<string>('collab-1');

  const [jobRoles, setJobRoles] = useState<JobRole[]>(() => {
    const saved = localStorage.getItem('cfc_job_roles');
    return saved ? JSON.parse(saved) : INITIAL_JOB_ROLES;
  });

  const [adherenceLevels, setAdherenceLevels] = useState<ServiceAdherenceLevel[]>(() => {
    const saved = localStorage.getItem('cfc_adherence');
    return saved ? JSON.parse(saved) : INITIAL_ADHERENCE_LEVELS;
  });

  const [teams, setTeams] = useState<Team[]>(() => {
    const saved = localStorage.getItem('cfc_teams');
    return saved ? JSON.parse(saved) : INITIAL_TEAMS;
  });

  const [periodStatuses, setPeriodStatuses] = useState<PeriodStatus[]>(() => {
    const saved = localStorage.getItem('cfc_statuses');
    return saved ? JSON.parse(saved) : INITIAL_PERIOD_STATUSES;
  });

  const [statusTransitions, setStatusTransitions] = useState<StatusTransition[]>(() => {
    const saved = localStorage.getItem('cfc_transitions');
    return saved ? JSON.parse(saved) : INITIAL_TRANSITIONS;
  });

  const [periodTypes, setPeriodTypes] = useState<PeriodType[]>(() => {
    const saved = localStorage.getItem('cfc_types');
    return saved ? JSON.parse(saved) : INITIAL_PERIOD_TYPES;
  });

  const [policy, setPolicy] = useState<VacationPolicy>(() => {
    const saved = localStorage.getItem('cfc_policy');
    return saved ? JSON.parse(saved) : INITIAL_POLICY;
  });

  const [holidays, setHolidays] = useState<Holiday[]>(() => {
    const saved = localStorage.getItem('cfc_holidays');
    return saved ? JSON.parse(saved) : INITIAL_HOLIDAYS;
  });

  const [collaborators, setCollaborators] = useState<Collaborator[]>(() => {
    const saved = localStorage.getItem('cfc_collaborators');
    return saved ? JSON.parse(saved) : INITIAL_COLLABORATORS;
  });

  const [vacationPeriods, setVacationPeriods] = useState<VacationPeriod[]>(() => {
    const saved = localStorage.getItem('cfc_vacations');
    return saved ? JSON.parse(saved) : INITIAL_VACATION_PERIODS;
  });

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    localStorage.setItem('cfc_job_roles', JSON.stringify(jobRoles));
    localStorage.setItem('cfc_adherence', JSON.stringify(adherenceLevels));
    localStorage.setItem('cfc_teams', JSON.stringify(teams));
    localStorage.setItem('cfc_statuses', JSON.stringify(periodStatuses));
    localStorage.setItem('cfc_transitions', JSON.stringify(statusTransitions));
    localStorage.setItem('cfc_types', JSON.stringify(periodTypes));
    localStorage.setItem('cfc_policy', JSON.stringify(policy));
    localStorage.setItem('cfc_holidays', JSON.stringify(holidays));
    localStorage.setItem('cfc_collaborators', JSON.stringify(collaborators));
    localStorage.setItem('cfc_vacations', JSON.stringify(vacationPeriods));
  }, [jobRoles, adherenceLevels, teams, periodStatuses, statusTransitions, periodTypes, policy, holidays, collaborators, vacationPeriods]);

  const addToast = (message: string, type: 'success' | 'error' | 'warning' | 'info' = 'success') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts(prev => [...prev, { id, type, message }]);
    setTimeout(() => removeToast(id), 4000);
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
    setPolicy(INITIAL_POLICY);
    setHolidays(INITIAL_HOLIDAYS);
    setCollaborators(INITIAL_COLLABORATORS);
    setVacationPeriods(INITIAL_VACATION_PERIODS);
    localStorage.clear();
    addToast('Seed de dados restaurado com sucesso!', 'success');
  };

  // CRUD Adherence
  const addAdherenceLevel = (item: Omit<ServiceAdherenceLevel, 'id'>) => {
    const id = 'adh-' + Math.random().toString(36).substring(2, 9);
    setAdherenceLevels(prev => [...prev, { ...item, id }]);
    addToast('Classificação de aderência adicionada.');
  };
  const updateAdherenceLevel = (id: string, item: Partial<ServiceAdherenceLevel>) => {
    setAdherenceLevels(prev => prev.map(x => x.id === id ? { ...x, ...item } : x));
    addToast('Classificação de aderência atualizada.');
  };
  const deleteAdherenceLevel = (id: string) => {
    if (teams.some(t => t.active && t.adherenceLevelId === id)) {
      addToast('Não é possível excluir: existem equipes vinculadas a esta aderência.', 'error');
      return false;
    }
    setAdherenceLevels(prev => prev.filter(x => x.id !== id));
    addToast('Classificação removida.', 'info');
    return true;
  };

  // CRUD Teams
  const addTeam = (item: Omit<Team, 'id'>) => {
    const id = 'team-' + Math.random().toString(36).substring(2, 9);
    setTeams(prev => [...prev, { ...item, id }]);
    addToast('Equipe adicionada.');
  };
  const updateTeam = (id: string, item: Partial<Team>) => {
    setTeams(prev => prev.map(x => x.id === id ? { ...x, ...item } : x));
    addToast('Equipe atualizada.');
  };
  const deleteTeam = (id: string) => {
    if (collaborators.some(c => c.active && c.teamId === id)) {
      addToast('Não é possível excluir: existem colaboradores ativos nesta equipe.', 'error');
      return false;
    }
    setTeams(prev => prev.filter(x => x.id !== id));
    addToast('Equipe removida.', 'info');
    return true;
  };

  // CRUD Job Roles
  const addJobRole = (item: Omit<JobRole, 'id'>) => {
    const id = 'job-' + Math.random().toString(36).substring(2, 9);
    setJobRoles(prev => [...prev, { ...item, id }]);
    addToast('Cargo adicionado.');
  };
  const updateJobRole = (id: string, item: Partial<JobRole>) => {
    setJobRoles(prev => prev.map(x => x.id === id ? { ...x, ...item } : x));
    addToast('Cargo atualizado.');
  };
  const deleteJobRole = (id: string) => {
    if (collaborators.some(c => c.active && c.jobId === id)) {
      addToast('Não é possível excluir: existem colaboradores vinculados a este cargo.', 'error');
      return false;
    }
    setJobRoles(prev => prev.filter(x => x.id !== id));
    addToast('Cargo removido.', 'info');
    return true;
  };

  // CRUD Statuses & Transitions
  const addPeriodStatus = (item: Omit<PeriodStatus, 'id'>) => {
    const id = 'status-' + Math.random().toString(36).substring(2, 9);
    setPeriodStatuses(prev => [...prev, { ...item, id }]);
    addToast('Status adicionado.');
  };
  const updatePeriodStatus = (id: string, item: Partial<PeriodStatus>) => {
    setPeriodStatuses(prev => prev.map(x => x.id === id ? { ...x, ...item } : x));
    addToast('Status atualizado.');
  };
  const deletePeriodStatus = (id: string) => {
    setPeriodStatuses(prev => prev.filter(x => x.id !== id));
    addToast('Status removido.', 'info');
    return true;
  };

  const updateTransition = (fromStatusId: string, toStatusId: string, allowed: boolean) => {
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
    const id = 'type-' + Math.random().toString(36).substring(2, 9);
    setPeriodTypes(prev => [...prev, { ...item, id }]);
    addToast('Tipo de período adicionado.');
  };
  const updatePeriodType = (id: string, item: Partial<PeriodType>) => {
    setPeriodTypes(prev => prev.map(x => x.id === id ? { ...x, ...item } : x));
    addToast('Tipo de período atualizado.');
  };
  const deletePeriodType = (id: string) => {
    setPeriodTypes(prev => prev.filter(x => x.id !== id));
    addToast('Tipo de período removido.', 'info');
    return true;
  };

  // Policy
  const updatePolicy = (newPolicy: VacationPolicy) => {
    setPolicy(newPolicy);
    addToast('Regra de férias atualizada.');
  };

  // Holidays
  const addHoliday = (item: Omit<Holiday, 'id'>) => {
    const id = 'hol-' + Math.random().toString(36).substring(2, 9);
    setHolidays(prev => [...prev, { ...item, id }]);
    addToast('Feriado adicionado.');
  };
  const updateHoliday = (id: string, item: Partial<Holiday>) => {
    setHolidays(prev => prev.map(x => x.id === id ? { ...x, ...item } : x));
    addToast('Feriado atualizado.');
  };
  const deleteHoliday = (id: string) => {
    setHolidays(prev => prev.filter(x => x.id !== id));
    addToast('Feriado removido.', 'info');
  };

  // Collaborators
  const addCollaborator = (item: Omit<Collaborator, 'id'>) => {
    const id = 'collab-' + Math.random().toString(36).substring(2, 9);
    setCollaborators(prev => [...prev, { ...item, id }]);
    addToast('Colaborador cadastrado.');
  };
  const updateCollaborator = (id: string, item: Partial<Collaborator>) => {
    setCollaborators(prev => prev.map(x => x.id === id ? { ...x, ...item } : x));
    addToast('Colaborador atualizado.');
  };
  const deleteCollaborator = (id: string) => {
    if (role !== 'admin') {
      addToast('Apenas administradores podem desligar colaboradores.', 'error');
      return false;
    }
    setCollaborators(prev => prev.map(x => x.id === id ? { ...x, active: false, dismissalDate: new Date().toISOString().substring(0, 10) } : x));
    addToast('Colaborador desativado/desligado.', 'info');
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
    const validation = validateVacationRequest(
      item.collaboratorId,
      item.teamId,
      item.startDate,
      item.endDate,
      vacationPeriods,
      collaborators,
      periodStatuses,
      policy,
      teams
    );

    if (!validation.isValid) {
      return { success: false, errors: validation.errors };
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
    addToast('Férias lançadas com sucesso!', 'success');
    return { success: true };
  };

  const changeVacationStatus = (id: string, newStatusId: string, reason?: string) => {
    const period = vacationPeriods.find(p => p.id === id);
    if (!period) return { success: false, error: 'Período não encontrado.' };

    const currentStatus = periodStatuses.find(s => s.id === period.statusId);
    const newStatus = periodStatuses.find(s => s.id === newStatusId);

    if (!currentStatus || !newStatus) return { success: false, error: 'Status inválido.' };

    // Check transition matrix if not admin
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

import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Settings, 
  Users, 
  Shield, 
  Calendar, 
  CheckSquare, 
  Briefcase, 
  Building2, 
  Trash2, 
  CheckCircle2,
  Lock,
  Pencil,
  Check,
  X,
  UserX,
  Plus
} from 'lucide-react';
import {
  JobRole,
  ServiceAdherenceLevel,
  Team,
  PeriodStatus,
  PeriodType,
  Holiday,
  Collaborator
} from '../types';
import { formatDate } from '../utils/dateUtils';

type ConfigSubTab = 'roles' | 'adherence' | 'teams' | 'policy' | 'holidays' | 'statuses' | 'types' | 'collabs';

export const AdminConfigView: React.FC = () => {
  const { 
    role,
    activeManagerTeamId,
    jobRoles, addJobRole, updateJobRole, deleteJobRole,
    adherenceLevels, addAdherenceLevel, updateAdherenceLevel, deleteAdherenceLevel,
    teams, addTeam, updateTeam, deleteTeam,
    periodStatuses, addPeriodStatus, updatePeriodStatus, deletePeriodStatus,
    statusTransitions, updateTransition,
    periodTypes, addPeriodType, updatePeriodType, deletePeriodType,
    policies, policy, updatePolicy, addTeamPolicy, deleteTeamPolicy,
    holidays, addHoliday, updateHoliday, deleteHoliday,
    collaborators, addCollaborator, updateCollaborator, deleteCollaborator
  } = useApp();

  const [subTab, setSubTab] = useState<ConfigSubTab>('roles');
  const isManager = role === 'manager';

  // Managers have NO access to Status & Matriz
  useEffect(() => {
    if (isManager && subTab === 'statuses') {
      setSubTab('roles');
    }
  }, [isManager, subTab]);

  // 1. Roles state
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleDesc, setNewRoleDesc] = useState('');
  const [editingRole, setEditingRole] = useState<JobRole | null>(null);

  // 2. Adherence state
  const [newAdhName, setNewAdhName] = useState('');
  const [newAdhDesc, setNewAdhDesc] = useState('');
  const [newAdhWeight, setNewAdhWeight] = useState(2);
  const [newAdhColor, setNewAdhColor] = useState<'rose' | 'amber' | 'indigo' | 'emerald'>('indigo');
  const [editingAdh, setEditingAdh] = useState<ServiceAdherenceLevel | null>(null);

  // 3. Teams state
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamDesc, setNewTeamDesc] = useState('');
  const [newTeamAdh, setNewTeamAdh] = useState(adherenceLevels[0]?.id || '');
  const [newTeamLimit, setNewTeamLimit] = useState(2);
  const [newTeamManager, setNewTeamManager] = useState('');
  const [editingTeam, setEditingTeam] = useState<Team | null>(null);

  // 4. Policy state
  const [policyForm, setPolicyForm] = useState(policy);
  useEffect(() => {
    setPolicyForm(policy);
  }, [policy]);

  const [newTeamPolicyTeamId, setNewTeamPolicyTeamId] = useState(teams[0]?.id || '');
  const [newTeamPolicyEffectiveFrom, setNewTeamPolicyEffectiveFrom] = useState('2026-01-01');
  const [newTeamPolicyDaysPerCycle, setNewTeamPolicyDaysPerCycle] = useState(30);
  const [newTeamPolicyMinDuration, setNewTeamPolicyMinDuration] = useState(5);
  const [newTeamPolicyMaxDuration, setNewTeamPolicyMaxDuration] = useState(20);
  const [newTeamPolicyMaxFractions, setNewTeamPolicyMaxFractions] = useState(3);
  const [newTeamPolicyAdvanceDays, setNewTeamPolicyAdvanceDays] = useState(45);
  const [newTeamPolicyAllowFriday, setNewTeamPolicyAllowFriday] = useState(false);

  // 5. Holidays state
  const [newHolDate, setNewHolDate] = useState('2026-12-25');
  const [newHolName, setNewHolName] = useState('');
  const [newHolScope, setNewHolScope] = useState<'nacional' | 'estadual' | 'municipal' | 'empresa'>('nacional');
  const [newHolUf, setNewHolUf] = useState('');
  const [newHolMun, setNewHolMun] = useState('');
  const [newHolRecurrent, setNewHolRecurrent] = useState(true);
  const [editingHoliday, setEditingHoliday] = useState<Holiday | null>(null);

  // 6. Statuses state
  const [newStatusName, setNewStatusName] = useState('');
  const [newStatusOrder, setNewStatusOrder] = useState(periodStatuses.length + 1);
  const [newStatusIsFinal, setNewStatusIsFinal] = useState(false);
  const [newStatusConsumes, setNewStatusConsumes] = useState(false);
  const [newStatusBlocks, setNewStatusBlocks] = useState(true);
  const [editingStatus, setEditingStatus] = useState<PeriodStatus | null>(null);

  // 7. Period Types state
  const [newTypeName, setNewTypeName] = useState('');
  const [newTypeConsumes, setNewTypeConsumes] = useState(true);
  const [editingType, setEditingType] = useState<PeriodType | null>(null);

  // 8. Collaborators state
  const [newCollabName, setNewCollabName] = useState('');
  const [newCollabEmail, setNewCollabEmail] = useState('');
  const [newCollabJobId, setNewCollabJobId] = useState(jobRoles[0]?.id || '');
  const [newCollabTeamId, setNewCollabTeamId] = useState(teams[0]?.id || '');
  const [newCollabHireDate, setNewCollabHireDate] = useState('2025-01-15');
  const [editingCollab, setEditingCollab] = useState<Collaborator | null>(null);

  // Sync select defaults whenever reference entities change
  useEffect(() => {
    const activeTeams = teams.filter(t => t.active);
    if (!activeTeams.some(t => t.id === newCollabTeamId)) {
      setNewCollabTeamId(activeTeams[0]?.id || '');
    }
    if (!activeTeams.some(t => t.id === newTeamPolicyTeamId)) {
      setNewTeamPolicyTeamId(activeTeams[0]?.id || '');
    }
  }, [teams, newCollabTeamId, newTeamPolicyTeamId]);

  useEffect(() => {
    const activeJobs = jobRoles.filter(j => j.active);
    if (!activeJobs.some(j => j.id === newCollabJobId)) {
      setNewCollabJobId(activeJobs[0]?.id || '');
    }
  }, [jobRoles, newCollabJobId]);

  useEffect(() => {
    const activeAdhs = adherenceLevels.filter(a => a.active);
    if (!activeAdhs.some(a => a.id === newTeamAdh)) {
      setNewTeamAdh(activeAdhs[0]?.id || '');
    }
  }, [adherenceLevels, newTeamAdh]);

  // Handlers
  const handleAddRole = (e: React.FormEvent) => {
    e.preventDefault();
    if (isManager || !newRoleName.trim()) return;
    addJobRole({ name: newRoleName.trim(), description: newRoleDesc.trim(), active: true });
    setNewRoleName('');
    setNewRoleDesc('');
  };

  const handleAddAdherence = (e: React.FormEvent) => {
    e.preventDefault();
    if (isManager || !newAdhName.trim()) return;
    addAdherenceLevel({
      name: newAdhName.trim(),
      description: newAdhDesc.trim(),
      weight: newAdhWeight,
      color: newAdhColor,
      active: true
    });
    setNewAdhName('');
    setNewAdhDesc('');
  };

  const handleAddTeam = (e: React.FormEvent) => {
    e.preventDefault();
    if (isManager || !newTeamName.trim()) return;
    addTeam({
      name: newTeamName.trim(),
      description: newTeamDesc.trim(),
      adherenceLevelId: newTeamAdh || adherenceLevels[0]?.id,
      maxSimultaneousAbsences: newTeamLimit,
      managerName: newTeamManager.trim() || 'A definir',
      active: true
    });
    setNewTeamName('');
    setNewTeamDesc('');
    setNewTeamManager('');
  };

  const handleSavePolicy = (e: React.FormEvent) => {
    e.preventDefault();
    if (isManager) return;
    updatePolicy(policyForm);
  };

  const handleAddTeamPolicy = (e: React.FormEvent) => {
    e.preventDefault();
    if (isManager || !newTeamPolicyTeamId) return;
    addTeamPolicy({
      ...policy,
      teamId: newTeamPolicyTeamId,
      effectiveFrom: newTeamPolicyEffectiveFrom,
      daysPerCycle: newTeamPolicyDaysPerCycle,
      minDuration: newTeamPolicyMinDuration,
      maxDuration: newTeamPolicyMaxDuration,
      maxFractions: newTeamPolicyMaxFractions,
      minAdvanceNoticeDays: newTeamPolicyAdvanceDays,
      allowStartFriday: newTeamPolicyAllowFriday
    });
  };

  const handleAddHoliday = (e: React.FormEvent) => {
    e.preventDefault();
    if (isManager || !newHolName.trim() || !newHolDate) return;
    addHoliday({
      date: newHolDate,
      name: newHolName.trim(),
      scope: newHolScope,
      stateUf: newHolScope === 'estadual' || newHolScope === 'municipal' ? newHolUf.trim().toUpperCase() : undefined,
      municipality: newHolScope === 'municipal' ? newHolMun.trim() : undefined,
      recurrent: newHolRecurrent,
      active: true
    });
    setNewHolName('');
  };

  const handleAddStatus = (e: React.FormEvent) => {
    e.preventDefault();
    if (isManager || !newStatusName.trim()) return;
    addPeriodStatus({
      name: newStatusName.trim(),
      order: newStatusOrder,
      isFinal: newStatusIsFinal,
      consumesBalance: newStatusConsumes,
      blocksOverlap: newStatusBlocks,
      active: true
    });
    setNewStatusName('');
    setNewStatusOrder(periodStatuses.length + 2);
  };

  const handleAddType = (e: React.FormEvent) => {
    e.preventDefault();
    if (isManager || !newTypeName.trim()) return;
    addPeriodType({ name: newTypeName.trim(), consumesBalance: newTypeConsumes, active: true });
    setNewTypeName('');
  };

  const handleAddCollab = (e: React.FormEvent) => {
    e.preventDefault();
    if (isManager || !newCollabName.trim() || !newCollabEmail.trim()) return;
    addCollaborator({
      name: newCollabName.trim(),
      email: newCollabEmail.trim(),
      avatar: `https://picsum.photos/seed/${encodeURIComponent(newCollabName.trim())}/150/150`,
      jobId: newCollabJobId || jobRoles[0]?.id,
      teamId: newCollabTeamId || teams[0]?.id,
      hireDate: newCollabHireDate,
      active: true,
      avisoEnviado: false
    });
    setNewCollabName('');
    setNewCollabEmail('');
  };

  const tabs: { id: ConfigSubTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'roles', label: 'Cargos', icon: Briefcase },
    { id: 'adherence', label: 'Aderência a Serviços', icon: Shield },
    { id: 'teams', label: 'Equipes', icon: Building2 },
    { id: 'policy', label: 'Regras de Férias', icon: CheckSquare },
    { id: 'holidays', label: 'Feriados', icon: Calendar },
    ...(isManager ? [] : [{ id: 'statuses' as const, label: 'Status & Matriz', icon: CheckCircle2 }]),
    { id: 'types', label: 'Tipos de Período', icon: CheckSquare },
    { id: 'collabs', label: 'Colaboradores', icon: Users }
  ];

  const sortedAdherence = [...adherenceLevels].sort((a, b) => b.weight - a.weight);
  const sortedStatuses = [...periodStatuses].sort((a, b) => a.order - b.order);
  const teamPolicies = policies.filter(p => Boolean(p.teamId));
  const visibleCollaborators = isManager
    ? collaborators.filter(c => c.teamId === activeManagerTeamId)
    : collaborators;

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900/90 p-5 sm:p-6 rounded-2xl border border-slate-800 shadow-xl">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-400 shrink-0">
            <Settings className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Módulo de Configurações & Parametrização</h3>
            <p className="text-xs text-slate-400">Gestão 100% dinâmica das entidades relacionais e regras do sistema</p>
          </div>
        </div>
        {isManager && (
          <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-xl text-xs font-semibold">
            <Lock className="w-4 h-4" />
            <span>Modo Somente Leitura (Gestor)</span>
          </div>
        )}
      </div>

      {/* Sub-tabs */}
      <div className="flex flex-wrap gap-2 bg-slate-900/80 p-2 rounded-2xl border border-slate-800">
        {tabs.map(tab => {
          const Icon = tab.icon;
          const isActive = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. Cargos */}
      {subTab === 'roles' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          <h4 className="font-bold text-white text-base">Cargos ({jobRoles.length})</h4>
          {!isManager && (
            <form onSubmit={handleAddRole} className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-slate-950 p-4 rounded-xl border border-slate-800">
              <input
                type="text"
                required
                placeholder="Nome do cargo (ex: Analista Sênior)"
                aria-label="Nome do novo cargo"
                value={newRoleName}
                onChange={(e) => setNewRoleName(e.target.value)}
                className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                placeholder="Descrição..."
                aria-label="Descrição do novo cargo"
                value={newRoleDesc}
                onChange={(e) => setNewRoleDesc(e.target.value)}
                className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
              />
              <button type="submit" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5">
                <Plus className="w-4 h-4" />
                <span>Adicionar Cargo</span>
              </button>
            </form>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {jobRoles.map(j => {
              const isEditing = editingRole?.id === j.id;
              return (
                <div key={j.id} className={`bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3 ${!j.active ? 'opacity-60' : ''}`}>
                  {isEditing ? (
                    <div className="space-y-2">
                      <input
                        type="text"
                        aria-label="Editar nome do cargo"
                        value={editingRole.name}
                        onChange={(e) => setEditingRole({ ...editingRole, name: e.target.value })}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                      />
                      <input
                        type="text"
                        aria-label="Editar descrição do cargo"
                        value={editingRole.description}
                        onChange={(e) => setEditingRole({ ...editingRole, description: e.target.value })}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                      />
                      <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => setEditingRole(null)} aria-label="Cancelar edição" className="p-1.5 rounded bg-slate-800 text-slate-300"><X className="w-3.5 h-3.5" /></button>
                        <button
                          type="button"
                          onClick={() => { updateJobRole(j.id, editingRole); setEditingRole(null); }}
                          aria-label="Salvar cargo"
                          className="p-1.5 rounded bg-emerald-600 text-white"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-white text-sm">{j.name}</div>
                        <div className="text-xs text-slate-400">{j.description}</div>
                      </div>
                      {!isManager && (
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => updateJobRole(j.id, { active: !j.active })}
                            className={`px-2 py-0.5 rounded text-[10px] font-bold border ${j.active ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' : 'bg-slate-800 text-slate-400 border-slate-700'}`}
                          >
                            {j.active ? 'Ativo' : 'Inativo'}
                          </button>
                          <button type="button" onClick={() => setEditingRole(j)} aria-label={`Editar cargo ${j.name}`} className="p-1 text-slate-400 hover:text-white"><Pencil className="w-3.5 h-3.5" /></button>
                          <button type="button" onClick={() => deleteJobRole(j.id)} aria-label={`Excluir cargo ${j.name}`} className="p-1 text-slate-500 hover:text-rose-400"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. Adherence Levels */}
      {subTab === 'adherence' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          <h4 className="font-bold text-white text-base">Classificações de Aderência a Serviços ({adherenceLevels.length})</h4>
          {!isManager && (
            <form onSubmit={handleAddAdherence} className="grid grid-cols-1 md:grid-cols-5 gap-3 bg-slate-950 p-4 rounded-xl border border-slate-800">
              <input
                type="text"
                required
                placeholder="Nome (ex: Crítica)"
                aria-label="Nome da classificação de aderência"
                value={newAdhName}
                onChange={(e) => setNewAdhName(e.target.value)}
                className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                placeholder="Descrição..."
                aria-label="Descrição da aderência"
                value={newAdhDesc}
                onChange={(e) => setNewAdhDesc(e.target.value)}
                className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
              />
              <input
                type="number"
                min={1}
                placeholder="Peso"
                aria-label="Peso da aderência"
                value={newAdhWeight}
                onChange={(e) => setNewAdhWeight(Number(e.target.value))}
                className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
              />
              <select
                value={newAdhColor}
                aria-label="Cor da aderência"
                onChange={(e) => setNewAdhColor(e.target.value as 'rose' | 'amber' | 'indigo' | 'emerald')}
                className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
              >
                <option value="rose">Vermelho (rose)</option>
                <option value="amber">Âmbar (amber)</option>
                <option value="indigo">Azul (indigo)</option>
                <option value="emerald">Verde (emerald)</option>
              </select>
              <button type="submit" className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold py-2">Adicionar</button>
            </form>
          )}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {sortedAdherence.map(a => {
              const isEditing = editingAdh?.id === a.id;
              return (
                <div key={a.id} className={`bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-3 ${!a.active ? 'opacity-60' : ''}`}>
                  {isEditing ? (
                    <div className="space-y-2 text-xs">
                      <input
                        type="text"
                        aria-label="Editar nome da aderência"
                        value={editingAdh.name}
                        onChange={(e) => setEditingAdh({ ...editingAdh, name: e.target.value })}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
                      />
                      <input
                        type="text"
                        aria-label="Editar descrição da aderência"
                        value={editingAdh.description}
                        onChange={(e) => setEditingAdh({ ...editingAdh, description: e.target.value })}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="number"
                          min={1}
                          aria-label="Editar peso"
                          value={editingAdh.weight}
                          onChange={(e) => setEditingAdh({ ...editingAdh, weight: Number(e.target.value) })}
                          className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
                        />
                        <select
                          aria-label="Editar cor"
                          value={editingAdh.color}
                          onChange={(e) => setEditingAdh({ ...editingAdh, color: e.target.value as ServiceAdherenceLevel['color'] })}
                          className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-white"
                        >
                          <option value="rose">Vermelho</option>
                          <option value="amber">Âmbar</option>
                          <option value="indigo">Azul</option>
                          <option value="emerald">Verde</option>
                        </select>
                      </div>
                      <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => setEditingAdh(null)} aria-label="Cancelar" className="p-1.5 rounded bg-slate-800 text-slate-300"><X className="w-3.5 h-3.5" /></button>
                        <button type="button" onClick={() => { updateAdherenceLevel(a.id, editingAdh); setEditingAdh(null); }} aria-label="Salvar" className="p-1.5 rounded bg-emerald-600 text-white"><Check className="w-3.5 h-3.5" /></button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex justify-between items-center gap-2">
                        <span className="font-bold text-white text-sm">{a.name}</span>
                        <div className="flex items-center gap-1.5">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/20 text-indigo-300">Peso {a.weight}</span>
                          {!isManager && (
                            <>
                              <button
                                type="button"
                                onClick={() => updateAdherenceLevel(a.id, { active: !a.active })}
                                className={`px-2 py-0.5 rounded text-[10px] font-bold border ${a.active ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' : 'bg-slate-800 text-slate-400 border-slate-700'}`}
                              >
                                {a.active ? 'Ativo' : 'Inativo'}
                              </button>
                              <button type="button" onClick={() => setEditingAdh(a)} aria-label={`Editar aderência ${a.name}`} className="p-1 text-slate-400 hover:text-white"><Pencil className="w-3.5 h-3.5" /></button>
                              <button type="button" onClick={() => deleteAdherenceLevel(a.id)} aria-label={`Excluir aderência ${a.name}`} className="p-1 text-slate-500 hover:text-rose-400"><Trash2 className="w-3.5 h-3.5" /></button>
                            </>
                          )}
                        </div>
                      </div>
                      <p className="text-xs text-slate-400">{a.description}</p>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. Teams */}
      {subTab === 'teams' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          <h4 className="font-bold text-white text-base">Equipes ({teams.length})</h4>
          {!isManager && (
            <form onSubmit={handleAddTeam} className="grid grid-cols-1 md:grid-cols-6 gap-3 bg-slate-950 p-4 rounded-xl border border-slate-800">
              <input
                type="text"
                required
                placeholder="Nome da Equipe"
                aria-label="Nome da nova equipe"
                value={newTeamName}
                onChange={(e) => setNewTeamName(e.target.value)}
                className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                placeholder="Descrição"
                aria-label="Descrição da nova equipe"
                value={newTeamDesc}
                onChange={(e) => setNewTeamDesc(e.target.value)}
                className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
              />
              <select
                value={newTeamAdh}
                aria-label="Aderência da equipe"
                onChange={(e) => setNewTeamAdh(e.target.value)}
                className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
              >
                {adherenceLevels.filter(a => a.active).map(a => (
                  <option key={a.id} value={a.id}>Aderência: {a.name}</option>
                ))}
              </select>
              <input
                type="number"
                min={1}
                placeholder="Limite Simultâneo"
                aria-label="Limite de ausências simultâneas"
                value={newTeamLimit}
                onChange={(e) => setNewTeamLimit(Number(e.target.value))}
                className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                placeholder="Nome do Gestor"
                aria-label="Nome do gestor da equipe"
                value={newTeamManager}
                onChange={(e) => setNewTeamManager(e.target.value)}
                className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
              />
              <button type="submit" className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold py-2">Adicionar</button>
            </form>
          )}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {teams.map(t => {
              const adh = adherenceLevels.find(a => a.id === t.adherenceLevelId);
              const isEditing = editingTeam?.id === t.id;
              return (
                <div key={t.id} className={`bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-3 ${!t.active ? 'opacity-60' : ''}`}>
                  {isEditing ? (
                    <div className="space-y-2 text-xs">
                      <input
                        type="text"
                        aria-label="Editar nome da equipe"
                        value={editingTeam.name}
                        onChange={(e) => setEditingTeam({ ...editingTeam, name: e.target.value })}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
                      />
                      <input
                        type="text"
                        aria-label="Editar gestor da equipe"
                        value={editingTeam.managerName}
                        onChange={(e) => setEditingTeam({ ...editingTeam, managerName: e.target.value })}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          aria-label="Editar aderência da equipe"
                          value={editingTeam.adherenceLevelId}
                          onChange={(e) => setEditingTeam({ ...editingTeam, adherenceLevelId: e.target.value })}
                          className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-white"
                        >
                          {adherenceLevels.map(a => (
                            <option key={a.id} value={a.id}>{a.name}</option>
                          ))}
                        </select>
                        <input
                          type="number"
                          min={1}
                          aria-label="Editar limite simultâneo"
                          value={editingTeam.maxSimultaneousAbsences}
                          onChange={(e) => setEditingTeam({ ...editingTeam, maxSimultaneousAbsences: Number(e.target.value) })}
                          className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => setEditingTeam(null)} aria-label="Cancelar" className="p-1.5 rounded bg-slate-800 text-slate-300"><X className="w-3.5 h-3.5" /></button>
                        <button type="button" onClick={() => { updateTeam(t.id, editingTeam); setEditingTeam(null); }} aria-label="Salvar equipe" className="p-1.5 rounded bg-emerald-600 text-white"><Check className="w-3.5 h-3.5" /></button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex justify-between items-center gap-2">
                        <span className="font-bold text-white text-sm">{t.name}</span>
                        <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-400">Máx: {t.maxSimultaneousAbsences}</span>
                      </div>
                      <div className="text-xs text-indigo-300">Aderência: {adh?.name}</div>
                      <div className="text-xs text-slate-400">Gestor: {t.managerName}</div>
                      {!isManager && (
                        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800/70">
                          <button
                            type="button"
                            onClick={() => updateTeam(t.id, { active: !t.active })}
                            className={`px-2 py-0.5 rounded text-[10px] font-bold border ${t.active ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' : 'bg-slate-800 text-slate-400 border-slate-700'}`}
                          >
                            {t.active ? 'Ativa' : 'Inativa'}
                          </button>
                          <button type="button" onClick={() => setEditingTeam(t)} aria-label={`Editar equipe ${t.name}`} className="p-1 text-slate-400 hover:text-white"><Pencil className="w-3.5 h-3.5" /></button>
                          <button type="button" onClick={() => deleteTeam(t.id)} aria-label={`Excluir equipe ${t.name}`} className="p-1 text-slate-500 hover:text-rose-400"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. Policy (Global + Team Overrides) */}
      {subTab === 'policy' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
            <h4 className="font-bold text-white text-base">Regra Global de Férias</h4>
            <form onSubmit={handleSavePolicy} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label htmlFor="pol-days" className="text-xs text-slate-300">Dias de Direito por Ano</label>
                  <input id="pol-days" type="number" disabled={isManager} value={policyForm.daysPerCycle} onChange={(e) => setPolicyForm({ ...policyForm, daysPerCycle: Number(e.target.value) })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white" />
                </div>
                <div className="space-y-1">
                  <label htmlFor="pol-conc" className="text-xs text-slate-300">Dias do Prazo Concessivo</label>
                  <input id="pol-conc" type="number" disabled={isManager} value={policyForm.concessiveDeadlineDays} onChange={(e) => setPolicyForm({ ...policyForm, concessiveDeadlineDays: Number(e.target.value) })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white" />
                </div>
                <div className="space-y-1">
                  <label htmlFor="pol-min" className="text-xs text-slate-300">Duração Mínima (dias)</label>
                  <input id="pol-min" type="number" disabled={isManager} value={policyForm.minDuration} onChange={(e) => setPolicyForm({ ...policyForm, minDuration: Number(e.target.value) })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white" />
                </div>
                <div className="space-y-1">
                  <label htmlFor="pol-max" className="text-xs text-slate-300">Duração Máxima (dias)</label>
                  <input id="pol-max" type="number" disabled={isManager} value={policyForm.maxDuration} onChange={(e) => setPolicyForm({ ...policyForm, maxDuration: Number(e.target.value) })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white" />
                </div>
                <div className="space-y-1">
                  <label htmlFor="pol-frac" className="text-xs text-slate-300">Máximo de Fracionamentos/Ano</label>
                  <input id="pol-frac" type="number" disabled={isManager} value={policyForm.maxFractions} onChange={(e) => setPolicyForm({ ...policyForm, maxFractions: Number(e.target.value) })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white" />
                </div>
                <div className="space-y-1">
                  <label htmlFor="pol-min-frac" className="text-xs text-slate-300">Mínimo por Fração (dias)</label>
                  <input id="pol-min-frac" type="number" disabled={isManager} value={policyForm.minDaysPerFraction} onChange={(e) => setPolicyForm({ ...policyForm, minDaysPerFraction: Number(e.target.value) })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white" />
                </div>
                <div className="space-y-1">
                  <label htmlFor="pol-notice" className="text-xs text-slate-300">Antecedência Mínima (dias)</label>
                  <input id="pol-notice" type="number" disabled={isManager} value={policyForm.minAdvanceNoticeDays} onChange={(e) => setPolicyForm({ ...policyForm, minAdvanceNoticeDays: Number(e.target.value) })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white" />
                </div>
                <div className="space-y-1">
                  <label htmlFor="pol-interval" className="text-xs text-slate-300">Intervalo Mínimo entre Períodos (dias)</label>
                  <input id="pol-interval" type="number" disabled={isManager} value={policyForm.minIntervalBetweenPeriodsDays} onChange={(e) => setPolicyForm({ ...policyForm, minIntervalBetweenPeriodsDays: Number(e.target.value) })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white" />
                </div>
              </div>

              <div className="flex flex-wrap gap-6 pt-2 text-xs text-slate-300">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" disabled={isManager} checked={policyForm.allowStartFriday} onChange={(e) => setPolicyForm({ ...policyForm, allowStartFriday: e.target.checked })} className="rounded border-slate-700 text-indigo-600" />
                  <span>Permitir início às sextas-feiras</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" disabled={isManager} checked={policyForm.allowStartWeekend} onChange={(e) => setPolicyForm({ ...policyForm, allowStartWeekend: e.target.checked })} className="rounded border-slate-700 text-indigo-600" />
                  <span>Permitir início em fins de semana</span>
                </label>
              </div>

              {!isManager && (
                <button type="submit" className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl">
                  Salvar Regra Global
                </button>
              )}
            </form>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
            <h4 className="font-bold text-white text-base">Exceções / Regras por Equipe ({teamPolicies.length})</h4>
            {!isManager && (
              <form onSubmit={handleAddTeamPolicy} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <select aria-label="Equipe da regra específica" value={newTeamPolicyTeamId} onChange={(e) => setNewTeamPolicyTeamId(e.target.value)} className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white">
                    {teams.filter(t => t.active).length === 0 ? (
                      <option value="">Cadastre uma equipe primeiro</option>
                    ) : (
                      teams.filter(t => t.active).map(t => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))
                    )}
                  </select>
                  <input type="date" aria-label="Vigência a partir de" value={newTeamPolicyEffectiveFrom} onChange={(e) => setNewTeamPolicyEffectiveFrom(e.target.value)} className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white" />
                  <input type="number" aria-label="Dias por ciclo" placeholder="Direito/ano" value={newTeamPolicyDaysPerCycle} onChange={(e) => setNewTeamPolicyDaysPerCycle(Number(e.target.value))} className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white" />
                  <input type="number" aria-label="Duração máxima" placeholder="Máx dias" value={newTeamPolicyMaxDuration} onChange={(e) => setNewTeamPolicyMaxDuration(Number(e.target.value))} className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white" />
                  <input type="number" aria-label="Antecedência mínima" placeholder="Antecedência (dias)" value={newTeamPolicyAdvanceDays} onChange={(e) => setNewTeamPolicyAdvanceDays(Number(e.target.value))} className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white" />
                  <label className="flex items-center gap-2 text-slate-300 px-2">
                    <input type="checkbox" checked={newTeamPolicyAllowFriday} onChange={(e) => setNewTeamPolicyAllowFriday(e.target.checked)} />
                    <span>Aceita sexta</span>
                  </label>
                </div>
                <button type="submit" disabled={!newTeamPolicyTeamId} className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl disabled:opacity-40 disabled:cursor-not-allowed">
                  Adicionar Regra para Equipe
                </button>
              </form>
            )}
            <div className="space-y-3">
              {teamPolicies.length === 0 ? (
                <p className="text-xs text-slate-500">Nenhuma exceção por equipe cadastrada. Todas as equipes seguem a regra global.</p>
              ) : (
                teamPolicies.map(tp => {
                  const team = teams.find(t => t.id === tp.teamId);
                  return (
                    <div key={tp.id} className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex items-center justify-between text-xs">
                      <div className="space-y-1">
                        <div className="font-bold text-white">{team?.name || tp.teamId}</div>
                        <div className="text-slate-400">
                          Vigência: {formatDate(tp.effectiveFrom || '')} • Máx: {tp.maxDuration}d • Antecedência: {tp.minAdvanceNoticeDays}d • Sexta: {tp.allowStartFriday ? 'Sim' : 'Não'}
                        </div>
                      </div>
                      {!isManager && (
                        <button type="button" onClick={() => deleteTeamPolicy(tp.id)} aria-label="Excluir regra específica" className="p-1.5 text-slate-500 hover:text-rose-400">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* 5. Holidays */}
      {subTab === 'holidays' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          <h4 className="font-bold text-white text-base">Feriados Cadastrados ({holidays.length})</h4>
          {!isManager && (
            <form onSubmit={handleAddHoliday} className="grid grid-cols-1 md:grid-cols-6 gap-3 bg-slate-950 p-4 rounded-xl border border-slate-800">
              <input type="date" required aria-label="Data do feriado" value={newHolDate} onChange={(e) => setNewHolDate(e.target.value)} className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white" />
              <input type="text" required placeholder="Nome do feriado" aria-label="Nome do feriado" value={newHolName} onChange={(e) => setNewHolName(e.target.value)} className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white md:col-span-2" />
              <select aria-label="Abrangência do feriado" value={newHolScope} onChange={(e) => setNewHolScope(e.target.value as Holiday['scope'])} className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white">
                <option value="nacional">Nacional</option>
                <option value="estadual">Estadual</option>
                <option value="municipal">Municipal</option>
                <option value="empresa">Empresa</option>
              </select>
              <label className="flex items-center gap-2 text-xs text-slate-300 px-2">
                <input type="checkbox" checked={newHolRecurrent} onChange={(e) => setNewHolRecurrent(e.target.checked)} />
                <span>Recorrente</span>
              </label>
              <button type="submit" className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold py-2">Adicionar</button>
              {(newHolScope === 'estadual' || newHolScope === 'municipal') && (
                <>
                  <input type="text" maxLength={2} placeholder="UF (ex: SP)" aria-label="UF do feriado" value={newHolUf} onChange={(e) => setNewHolUf(e.target.value)} className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white" />
                  {newHolScope === 'municipal' && (
                    <input type="text" placeholder="Município" aria-label="Município do feriado" value={newHolMun} onChange={(e) => setNewHolMun(e.target.value)} className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white" />
                  )}
                </>
              )}
            </form>
          )}
          <div className="divide-y divide-slate-800/60 max-h-[420px] overflow-y-auto">
            {holidays.map(h => {
              const isEditing = editingHoliday?.id === h.id;
              return (
                <div key={h.id} className={`py-3 flex flex-wrap justify-between items-center gap-3 text-xs ${!h.active ? 'opacity-60' : ''}`}>
                  {isEditing ? (
                    <div className="flex flex-wrap items-center gap-2 w-full">
                      <input type="date" aria-label="Editar data" value={editingHoliday.date} onChange={(e) => setEditingHoliday({ ...editingHoliday, date: e.target.value })} className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-white" />
                      <input type="text" aria-label="Editar nome" value={editingHoliday.name} onChange={(e) => setEditingHoliday({ ...editingHoliday, name: e.target.value })} className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-white flex-1" />
                      <select aria-label="Editar escopo" value={editingHoliday.scope} onChange={(e) => setEditingHoliday({ ...editingHoliday, scope: e.target.value as Holiday['scope'] })} className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-white">
                        <option value="nacional">Nacional</option>
                        <option value="estadual">Estadual</option>
                        <option value="municipal">Municipal</option>
                        <option value="empresa">Empresa</option>
                      </select>
                      <button type="button" onClick={() => setEditingHoliday(null)} aria-label="Cancelar" className="p-1.5 rounded bg-slate-800 text-slate-300"><X className="w-3.5 h-3.5" /></button>
                      <button type="button" onClick={() => { updateHoliday(h.id, editingHoliday); setEditingHoliday(null); }} aria-label="Salvar feriado" className="p-1.5 rounded bg-emerald-600 text-white"><Check className="w-3.5 h-3.5" /></button>
                    </div>
                  ) : (
                    <>
                      <div>
                        <div className="font-bold text-white">{h.name}</div>
                        <div className="text-slate-400">
                          {formatDate(h.date)} • <span className="uppercase text-indigo-400">{h.scope}</span>
                          {h.stateUf ? ` (${h.stateUf})` : ''}
                          {h.recurrent ? ' • Recorrente anual' : ''}
                        </div>
                      </div>
                      {!isManager && (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => updateHoliday(h.id, { active: !h.active })}
                            className={`px-2 py-0.5 rounded text-[10px] font-bold border ${h.active ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' : 'bg-slate-800 text-slate-400 border-slate-700'}`}
                          >
                            {h.active ? 'Ativo' : 'Inativo'}
                          </button>
                          <button type="button" onClick={() => setEditingHoliday(h)} aria-label={`Editar feriado ${h.name}`} className="p-1 text-slate-400 hover:text-white"><Pencil className="w-3.5 h-3.5" /></button>
                          <button type="button" onClick={() => deleteHoliday(h.id)} aria-label={`Excluir feriado ${h.name}`} className="p-1 text-slate-500 hover:text-rose-400"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 6. Status & Transition Matrix (Admin only) */}
      {subTab === 'statuses' && !isManager && (
        <div className="space-y-6">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
            <h4 className="font-bold text-white text-base">Cadastro de Status de Período ({periodStatuses.length})</h4>
            <form onSubmit={handleAddStatus} className="grid grid-cols-1 md:grid-cols-6 gap-3 bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs">
              <input type="text" required placeholder="Nome do Status" aria-label="Nome do novo status" value={newStatusName} onChange={(e) => setNewStatusName(e.target.value)} className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white" />
              <input type="number" min={1} placeholder="Ordem" aria-label="Ordem de exibição" value={newStatusOrder} onChange={(e) => setNewStatusOrder(Number(e.target.value))} className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white" />
              <label className="flex items-center gap-2 text-slate-300">
                <input type="checkbox" checked={newStatusIsFinal} onChange={(e) => setNewStatusIsFinal(e.target.checked)} />
                <span>Status Final</span>
              </label>
              <label className="flex items-center gap-2 text-slate-300">
                <input type="checkbox" checked={newStatusConsumes} onChange={(e) => setNewStatusConsumes(e.target.checked)} />
                <span>Consome Saldo</span>
              </label>
              <label className="flex items-center gap-2 text-slate-300">
                <input type="checkbox" checked={newStatusBlocks} onChange={(e) => setNewStatusBlocks(e.target.checked)} />
                <span>Bloqueia Sobreposição</span>
              </label>
              <button type="submit" className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold py-2">Adicionar</button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {sortedStatuses.map(s => {
                const isEditing = editingStatus?.id === s.id;
                return (
                  <div key={s.id} className={`bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2 text-xs ${!s.active ? 'opacity-60' : ''}`}>
                    {isEditing ? (
                      <div className="space-y-2">
                        <div className="grid grid-cols-3 gap-2">
                          <input type="text" aria-label="Editar nome status" value={editingStatus.name} onChange={(e) => setEditingStatus({ ...editingStatus, name: e.target.value })} className="col-span-2 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-white" />
                          <input type="number" aria-label="Editar ordem status" value={editingStatus.order} onChange={(e) => setEditingStatus({ ...editingStatus, order: Number(e.target.value) })} className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-white" />
                        </div>
                        <div className="flex flex-wrap gap-3 text-slate-300">
                          <label className="flex items-center gap-1"><input type="checkbox" checked={editingStatus.isFinal} onChange={(e) => setEditingStatus({ ...editingStatus, isFinal: e.target.checked })} /> Final</label>
                          <label className="flex items-center gap-1"><input type="checkbox" checked={editingStatus.consumesBalance} onChange={(e) => setEditingStatus({ ...editingStatus, consumesBalance: e.target.checked })} /> Consome Saldo</label>
                          <label className="flex items-center gap-1"><input type="checkbox" checked={editingStatus.blocksOverlap} onChange={(e) => setEditingStatus({ ...editingStatus, blocksOverlap: e.target.checked })} /> Bloqueia Datas</label>
                        </div>
                        <div className="flex justify-end gap-2">
                          <button type="button" onClick={() => setEditingStatus(null)} aria-label="Cancelar" className="p-1.5 rounded bg-slate-800 text-slate-300"><X className="w-3.5 h-3.5" /></button>
                          <button type="button" onClick={() => { updatePeriodStatus(s.id, editingStatus); setEditingStatus(null); }} aria-label="Salvar status" className="p-1.5 rounded bg-emerald-600 text-white"><Check className="w-3.5 h-3.5" /></button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-white text-sm">#{s.order} {s.name}</span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => updatePeriodStatus(s.id, { active: !s.active })}
                              className={`px-2 py-0.5 rounded text-[10px] font-bold border ${s.active ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' : 'bg-slate-800 text-slate-400 border-slate-700'}`}
                            >
                              {s.active ? 'Ativo' : 'Inativo'}
                            </button>
                            <button type="button" onClick={() => setEditingStatus(s)} aria-label={`Editar status ${s.name}`} className="p-1 text-slate-400 hover:text-white"><Pencil className="w-3.5 h-3.5" /></button>
                            <button type="button" onClick={() => deletePeriodStatus(s.id)} aria-label={`Excluir status ${s.name}`} className="p-1 text-slate-500 hover:text-rose-400"><Trash2 className="w-3.5 h-3.5" /></button>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-1.5 text-[10px]">
                          <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300">Final: {s.isFinal ? 'Sim' : 'Não'}</span>
                          <span className={`px-2 py-0.5 rounded border ${s.consumesBalance ? 'bg-indigo-500/15 border-indigo-500/30 text-indigo-300' : 'bg-slate-900 border-slate-800 text-slate-400'}`}>
                            Consome Saldo: {s.consumesBalance ? 'Sim' : 'Não'}
                          </span>
                          <span className={`px-2 py-0.5 rounded border ${s.blocksOverlap ? 'bg-amber-500/15 border-amber-500/30 text-amber-300' : 'bg-slate-900 border-slate-800 text-slate-400'}`}>
                            Ocupa Agenda: {s.blocksOverlap ? 'Sim' : 'Não'}
                          </span>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <h4 className="font-bold text-white text-base">Matriz de Transições de Status (Origem × Destino)</h4>
            <p className="text-xs text-slate-400">Defina quais mudanças de status são permitidas no sistema para usuários comuns e gestores:</p>

            <div className="overflow-x-auto">
              <table className="w-full text-center text-xs text-slate-300 border-collapse">
                <thead>
                  <tr className="bg-slate-950 text-slate-400">
                    <th className="p-3 text-left border border-slate-800">Origem ↓ / Destino →</th>
                    {sortedStatuses.map(s => (
                      <th key={s.id} className="p-3 border border-slate-800">{s.name}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sortedStatuses.map(from => (
                    <tr key={from.id} className="hover:bg-slate-800/30">
                      <td className="p-3 font-bold text-white text-left border border-slate-800">{from.name}</td>
                      {sortedStatuses.map(to => {
                        const transition = statusTransitions.find(t => t.fromStatusId === from.id && t.toStatusId === to.id);
                        const isAllowed = transition ? transition.allowed : false;

                        return (
                          <td key={to.id} className="p-3 border border-slate-800">
                            <input
                              type="checkbox"
                              disabled={from.id === to.id}
                              aria-label={`Permitir transição de ${from.name} para ${to.name}`}
                              checked={isAllowed}
                              onChange={(e) => updateTransition(from.id, to.id, e.target.checked)}
                              className="w-4 h-4 rounded border-slate-700 text-indigo-600 focus:ring-indigo-500 cursor-pointer disabled:opacity-30"
                            />
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 7. Period Types */}
      {subTab === 'types' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          <h4 className="font-bold text-white text-base">Tipos de Período ({periodTypes.length})</h4>
          {!isManager && (
            <form onSubmit={handleAddType} className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs">
              <input type="text" required placeholder="Nome do tipo (ex: Férias Coletivas)" aria-label="Nome do tipo de período" value={newTypeName} onChange={(e) => setNewTypeName(e.target.value)} className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white" />
              <label className="flex items-center gap-2 text-slate-300 px-2">
                <input type="checkbox" checked={newTypeConsumes} onChange={(e) => setNewTypeConsumes(e.target.checked)} />
                <span>Consome Saldo de Férias</span>
              </label>
              <button type="submit" className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold py-2">Adicionar Tipo</button>
            </form>
          )}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {periodTypes.map(t => {
              const isEditing = editingType?.id === t.id;
              return (
                <div key={t.id} className={`bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 text-xs ${!t.active ? 'opacity-60' : ''}`}>
                  {isEditing ? (
                    <div className="space-y-2">
                      <input type="text" aria-label="Editar nome do tipo" value={editingType.name} onChange={(e) => setEditingType({ ...editingType, name: e.target.value })} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-white" />
                      <label className="flex items-center gap-2 text-slate-300">
                        <input type="checkbox" checked={editingType.consumesBalance} onChange={(e) => setEditingType({ ...editingType, consumesBalance: e.target.checked })} />
                        <span>Consome Saldo</span>
                      </label>
                      <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => setEditingType(null)} aria-label="Cancelar" className="p-1.5 rounded bg-slate-800 text-slate-300"><X className="w-3.5 h-3.5" /></button>
                        <button type="button" onClick={() => { updatePeriodType(t.id, editingType); setEditingType(null); }} aria-label="Salvar tipo" className="p-1.5 rounded bg-emerald-600 text-white"><Check className="w-3.5 h-3.5" /></button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex justify-between items-center gap-2">
                      <div>
                        <div className="font-bold text-white text-sm">{t.name}</div>
                        <div className="text-indigo-400">Consome Saldo: {t.consumesBalance ? 'Sim' : 'Não'}</div>
                      </div>
                      {!isManager && (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => updatePeriodType(t.id, { active: !t.active })}
                            className={`px-2 py-0.5 rounded text-[10px] font-bold border ${t.active ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' : 'bg-slate-800 text-slate-400 border-slate-700'}`}
                          >
                            {t.active ? 'Ativo' : 'Inativo'}
                          </button>
                          <button type="button" onClick={() => setEditingType(t)} aria-label={`Editar tipo ${t.name}`} className="p-1 text-slate-400 hover:text-white"><Pencil className="w-3.5 h-3.5" /></button>
                          <button type="button" onClick={() => deletePeriodType(t.id)} aria-label={`Excluir tipo ${t.name}`} className="p-1 text-slate-500 hover:text-rose-400"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 8. Collaborators */}
      {subTab === 'collabs' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          <h4 className="font-bold text-white text-base">Colaboradores ({visibleCollaborators.length})</h4>
          {!isManager && (
            <form onSubmit={handleAddCollab} className="grid grid-cols-1 md:grid-cols-6 gap-3 bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs">
              <input type="text" required placeholder="Nome completo" aria-label="Nome do colaborador" value={newCollabName} onChange={(e) => setNewCollabName(e.target.value)} className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white" />
              <input type="email" required placeholder="E-mail corporativo" aria-label="E-mail do colaborador" value={newCollabEmail} onChange={(e) => setNewCollabEmail(e.target.value)} className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white" />
              <select aria-label="Cargo do colaborador" value={newCollabJobId} onChange={(e) => setNewCollabJobId(e.target.value)} className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white">
                {jobRoles.filter(j => j.active).map(j => (
                  <option key={j.id} value={j.id}>{j.name}</option>
                ))}
              </select>
              <select aria-label="Equipe do colaborador" value={newCollabTeamId} onChange={(e) => setNewCollabTeamId(e.target.value)} className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white">
                {teams.filter(t => t.active).length === 0 ? (
                  <option value="">Cadastre uma equipe primeiro</option>
                ) : (
                  teams.filter(t => t.active).map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))
                )}
              </select>
              <input type="date" required aria-label="Data de admissão" value={newCollabHireDate} onChange={(e) => setNewCollabHireDate(e.target.value)} className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white" />
              <button type="submit" disabled={!newCollabTeamId || !newCollabJobId} className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold py-2 disabled:opacity-40 disabled:cursor-not-allowed">Cadastrar</button>
            </form>
          )}
          <div className="divide-y divide-slate-800/60">
            {visibleCollaborators.length === 0 && (
              <p className="py-6 text-center text-xs text-slate-500">
                Nenhum colaborador cadastrado. {teams.length === 0 ? 'Cadastre uma equipe na aba Equipes antes de adicionar colaboradores.' : ''}
              </p>
            )}
            {visibleCollaborators.map(c => {
              const team = teams.find(t => t.id === c.teamId);
              const job = jobRoles.find(j => j.id === c.jobId);
              const isEditing = editingCollab?.id === c.id;

              return (
                <div key={c.id} className="py-3 flex flex-wrap justify-between items-center gap-3 text-xs">
                  {isEditing ? (
                    <div className="grid grid-cols-1 md:grid-cols-6 gap-2 w-full">
                      <input type="text" aria-label="Editar nome" value={editingCollab.name} onChange={(e) => setEditingCollab({ ...editingCollab, name: e.target.value })} className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 text-white" />
                      <input type="email" aria-label="Editar email" value={editingCollab.email} onChange={(e) => setEditingCollab({ ...editingCollab, email: e.target.value })} className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 text-white" />
                      <select aria-label="Editar cargo" value={editingCollab.jobId} onChange={(e) => setEditingCollab({ ...editingCollab, jobId: e.target.value })} className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 text-white">
                        {jobRoles.map(j => <option key={j.id} value={j.id}>{j.name}</option>)}
                      </select>
                      <select aria-label="Editar equipe" value={editingCollab.teamId} onChange={(e) => setEditingCollab({ ...editingCollab, teamId: e.target.value })} className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 text-white">
                        {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                      </select>
                      <input type="date" aria-label="Editar admissão" value={editingCollab.hireDate} onChange={(e) => setEditingCollab({ ...editingCollab, hireDate: e.target.value })} className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 text-white" />
                      <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => setEditingCollab(null)} aria-label="Cancelar" className="px-3 py-1.5 rounded bg-slate-800 text-slate-300"><X className="w-3.5 h-3.5" /></button>
                        <button type="button" onClick={() => { updateCollaborator(c.id, editingCollab); setEditingCollab(null); }} aria-label="Salvar colaborador" className="px-3 py-1.5 rounded bg-emerald-600 text-white"><Check className="w-3.5 h-3.5" /></button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-3">
                        <img src={c.avatar} alt={c.name} className="w-8 h-8 rounded-full object-cover" />
                        <div>
                          <div className="font-bold text-white">{c.name}</div>
                          <div className="text-slate-400">
                            {job?.name} • {team?.name} • Admissão: {formatDate(c.hireDate)}
                            {!c.active && c.dismissalDate ? ` • Desligado em ${formatDate(c.dismissalDate)}` : ''}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${c.active ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                          {c.active ? 'Ativo' : 'Desligado'}
                        </span>
                        {!isManager && (
                          <>
                            <button type="button" onClick={() => setEditingCollab(c)} aria-label={`Editar colaborador ${c.name}`} className="p-1 text-slate-400 hover:text-white"><Pencil className="w-3.5 h-3.5" /></button>
                            {c.active && (
                              <button type="button" onClick={() => deleteCollaborator(c.id)} aria-label={`Desligar colaborador ${c.name}`} title="Desligar colaborador" className="p-1 text-slate-500 hover:text-rose-400">
                                <UserX className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

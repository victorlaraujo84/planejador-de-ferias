import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Settings, 
  Users, 
  Shield, 
  Calendar, 
  CheckSquare, 
  Briefcase, 
  Building2, 
  Plus, 
  Trash2, 
  CheckCircle2,
  Lock
} from 'lucide-react';
import { JobRole, ServiceAdherenceLevel, Team, PeriodStatus, PeriodType, Holiday, Collaborator } from '../types';

export const AdminConfigView: React.FC = () => {
  const { 
    role,
    jobRoles, addJobRole, updateJobRole, deleteJobRole,
    adherenceLevels, addAdherenceLevel, updateAdherenceLevel, deleteAdherenceLevel,
    teams, addTeam, updateTeam, deleteTeam,
    periodStatuses, addPeriodStatus, updatePeriodStatus, deletePeriodStatus,
    statusTransitions, updateTransition,
    periodTypes, addPeriodType, updatePeriodType, deletePeriodType,
    policy, updatePolicy,
    holidays, addHoliday, updateHoliday, deleteHoliday,
    collaborators, addCollaborator, updateCollaborator, deleteCollaborator
  } = useApp();

  const [subTab, setSubTab] = useState<'roles' | 'adherence' | 'teams' | 'policy' | 'holidays' | 'statuses' | 'types' | 'collabs'>('roles');

  const isManager = role === 'manager';

  // Local forms state
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleDesc, setNewRoleDesc] = useState('');

  const [newAdhName, setNewAdhName] = useState('');
  const [newAdhDesc, setNewAdhDesc] = useState('');
  const [newAdhWeight, setNewAdhWeight] = useState(2);
  const [newAdhColor, setNewAdhColor] = useState('indigo');

  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamDesc, setNewTeamDesc] = useState('');
  const [newTeamAdh, setNewTeamAdh] = useState(adherenceLevels[0]?.id || '');
  const [newTeamLimit, setNewTeamLimit] = useState(2);
  const [newTeamManager, setNewTeamManager] = useState('');

  const [policyForm, setPolicyForm] = useState(policy);

  const handleAddRole = (e: React.FormEvent) => {
    e.preventDefault();
    if (isManager) return;
    if (!newRoleName) return;
    addJobRole({ name: newRoleName, description: newRoleDesc, active: true });
    setNewRoleName('');
    setNewRoleDesc('');
  };

  const handleAddAdherence = (e: React.FormEvent) => {
    e.preventDefault();
    if (isManager) return;
    if (!newAdhName) return;
    addAdherenceLevel({ name: newAdhName, description: newAdhDesc, weight: newAdhWeight, color: newAdhColor, active: true });
    setNewAdhName('');
    setNewAdhDesc('');
  };

  const handleAddTeam = (e: React.FormEvent) => {
    e.preventDefault();
    if (isManager) return;
    if (!newTeamName) return;
    addTeam({ name: newTeamName, description: newTeamDesc, adherenceLevelId: newTeamAdh || adherenceLevels[0]?.id, maxSimultaneousAbsences: newTeamLimit, managerName: newTeamManager, active: true });
    setNewTeamName('');
    setNewTeamDesc('');
  };

  const handleSavePolicy = (e: React.FormEvent) => {
    e.preventDefault();
    if (isManager) return;
    updatePolicy(policyForm);
  };

  return (
    <div className="p-8 space-y-8 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between bg-slate-900/90 p-6 rounded-2xl border border-slate-800 shadow-xl">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-400">
            <Settings className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Módulo de Configurações & Parametrização</h3>
            <p className="text-xs text-slate-400">Gestão 100% dinâmica das 7 entidades relacionais do sistema</p>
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
        {[
          { id: 'roles', label: 'Cargos', icon: Briefcase },
          { id: 'adherence', label: 'Aderência a Serviços', icon: Shield },
          { id: 'teams', label: 'Equipes', icon: Building2 },
          { id: 'policy', label: 'Regras de Férias', icon: CheckSquare },
          { id: 'holidays', label: 'Feriados', icon: Calendar },
          { id: 'statuses', label: 'Status & Matriz', icon: CheckCircle2 },
          { id: 'types', label: 'Tipos de Período', icon: CheckSquare },
          { id: 'collabs', label: 'Colaboradores', icon: Users }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = subTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setSubTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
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
            <form onSubmit={handleAddRole} className="flex gap-3 bg-slate-950 p-4 rounded-xl border border-slate-800">
              <input
                type="text"
                placeholder="Nome do cargo (ex: Analista Sênior)"
                value={newRoleName}
                onChange={(e) => setNewRoleName(e.target.value)}
                className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white flex-1"
              />
              <input
                type="text"
                placeholder="Descrição..."
                value={newRoleDesc}
                onChange={(e) => setNewRoleDesc(e.target.value)}
                className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white flex-1"
              />
              <button type="submit" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl">Adicionar</button>
            </form>
          )}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {jobRoles.map(j => (
              <div key={j.id} className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
                <div>
                  <div className="font-bold text-white text-sm">{j.name}</div>
                  <div className="text-xs text-slate-400">{j.description}</div>
                </div>
                {!isManager && (
                  <button onClick={() => deleteJobRole(j.id)} className="text-slate-500 hover:text-rose-400"><Trash2 className="w-4 h-4" /></button>
                )}
              </div>
            ))}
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
                placeholder="Nome (ex: Crítica)"
                value={newAdhName}
                onChange={(e) => setNewAdhName(e.target.value)}
                className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                placeholder="Descrição..."
                value={newAdhDesc}
                onChange={(e) => setNewAdhDesc(e.target.value)}
                className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
              />
              <input
                type="number"
                placeholder="Peso"
                value={newAdhWeight}
                onChange={(e) => setNewAdhWeight(Number(e.target.value))}
                className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
              />
              <select
                value={newAdhColor}
                onChange={(e) => setNewAdhColor(e.target.value)}
                className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
              >
                <option value="rose">Vermelho (rose)</option>
                <option value="amber">Âmbar (amber)</option>
                <option value="indigo">Azul (indigo)</option>
              </select>
              <button type="submit" className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold">Adicionar</button>
            </form>
          )}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {adherenceLevels.map(a => (
              <div key={a.id} className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-white text-sm">{a.name}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/20 text-indigo-300">Peso {a.weight}</span>
                </div>
                <p className="text-xs text-slate-400">{a.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. Teams */}
      {subTab === 'teams' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          <h4 className="font-bold text-white text-base">Equipes ({teams.length})</h4>
          {!isManager && (
            <form onSubmit={handleAddTeam} className="grid grid-cols-1 md:grid-cols-5 gap-3 bg-slate-950 p-4 rounded-xl border border-slate-800">
              <input
                type="text"
                placeholder="Nome da Equipe"
                value={newTeamName}
                onChange={(e) => setNewTeamName(e.target.value)}
                className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                placeholder="Descrição"
                value={newTeamDesc}
                onChange={(e) => setNewTeamDesc(e.target.value)}
                className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
              />
              <select
                value={newTeamAdh}
                onChange={(e) => setNewTeamAdh(e.target.value)}
                className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
              >
                {adherenceLevels.map(a => (
                  <option key={a.id} value={a.id}>Aderência: {a.name}</option>
                ))}
              </select>
              <input
                type="number"
                placeholder="Limite Simultâneo"
                value={newTeamLimit}
                onChange={(e) => setNewTeamLimit(Number(e.target.value))}
                className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
              />
              <button type="submit" className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold">Adicionar</button>
            </form>
          )}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {teams.map(t => {
              const adh = adherenceLevels.find(a => a.id === t.adherenceLevelId);
              return (
                <div key={t.id} className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-white text-sm">{t.name}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-400">Máx: {t.maxSimultaneousAbsences}</span>
                  </div>
                  <div className="text-xs text-indigo-300">Aderência: {adh?.name}</div>
                  <div className="text-xs text-slate-400">Gestor: {t.managerName}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. Policy */}
      {subTab === 'policy' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6 max-w-2xl">
          <h4 className="font-bold text-white text-base">Regra Global de Férias</h4>
          <form onSubmit={handleSavePolicy} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-slate-300">Dias de Direito por Ano</label>
                <input
                  type="number"
                  disabled={isManager}
                  value={policyForm.daysPerCycle}
                  onChange={(e) => setPolicyForm({ ...policyForm, daysPerCycle: Number(e.target.value) })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-slate-300">Dias do Prazo Concessivo</label>
                <input
                  type="number"
                  disabled={isManager}
                  value={policyForm.concessiveDeadlineDays}
                  onChange={(e) => setPolicyForm({ ...policyForm, concessiveDeadlineDays: Number(e.target.value) })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
            </div>
            {!isManager && (
              <button type="submit" className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl">Salvar Regra</button>
            )}
          </form>
        </div>
      )}

      {/* 5. Holidays */}
      {subTab === 'holidays' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          <h4 className="font-bold text-white text-base">Feriados Cadastrados ({holidays.length})</h4>
          <div className="divide-y divide-slate-800/60 max-h-96 overflow-y-auto">
            {holidays.map(h => (
              <div key={h.id} className="py-3 flex justify-between items-center text-xs">
                <div>
                  <div className="font-bold text-white">{h.name}</div>
                  <div className="text-slate-400">{h.date} • <span className="uppercase text-indigo-400">{h.scope}</span></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. Status & Transition Matrix */}
      {subTab === 'statuses' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          <h4 className="font-bold text-white text-base">Matriz de Transições de Status (Origem × Destino)</h4>
          <p className="text-xs text-slate-400">Defina quais mudanças de status são permitidas no sistema para usuários comuns/gestores:</p>

          <div className="overflow-x-auto">
            <table className="w-full text-center text-xs text-slate-300 border-collapse">
              <thead>
                <tr className="bg-slate-950 text-slate-400">
                  <th className="p-3 text-left border border-slate-800">Origem ↓ / Destino →</th>
                  {periodStatuses.map(s => (
                    <th key={s.id} className="p-3 border border-slate-800">{s.name}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {periodStatuses.map(from => (
                  <tr key={from.id} className="hover:bg-slate-800/30">
                    <td className="p-3 font-bold text-white text-left border border-slate-800">{from.name}</td>
                    {periodStatuses.map(to => {
                      const transition = statusTransitions.find(t => t.fromStatusId === from.id && t.toStatusId === to.id);
                      const isAllowed = transition ? transition.allowed : false;

                      return (
                        <td key={to.id} className="p-3 border border-slate-800">
                          <input
                            type="checkbox"
                            disabled={isManager}
                            checked={isAllowed}
                            onChange={(e) => updateTransition(from.id, to.id, e.target.checked)}
                            className="w-4 h-4 rounded border-slate-700 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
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
      )}

      {/* 7. Period Types */}
      {subTab === 'types' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          <h4 className="font-bold text-white text-base">Tipos de Período</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {periodTypes.map(t => (
              <div key={t.id} className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex justify-between items-center text-xs">
                <span className="font-bold text-white">{t.name}</span>
                <span className="text-indigo-400">Consome Saldo: {t.consumesBalance ? 'Sim' : 'Não'}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 8. Collaborators */}
      {subTab === 'collabs' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          <h4 className="font-bold text-white text-base">Colaboradores ({collaborators.length})</h4>
          <div className="divide-y divide-slate-800/60">
            {collaborators.map(c => {
              const team = teams.find(t => t.id === c.teamId);
              return (
                <div key={c.id} className="py-3 flex justify-between items-center text-xs">
                  <div className="flex items-center gap-3">
                    <img src={c.avatar} alt={c.name} className="w-8 h-8 rounded-full object-cover" />
                    <div>
                      <div className="font-bold text-white">{c.name}</div>
                      <div className="text-slate-400">{team?.name} • Admissão: {c.hireDate}</div>
                    </div>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${c.active ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                    {c.active ? 'Ativo' : 'Desligado'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

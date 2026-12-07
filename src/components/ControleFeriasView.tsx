import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { calculateCollabVacationStatus, formatDate, exportToCSV } from '../utils/dateUtils';
import { 
  Users, 
  AlertTriangle, 
  CheckCircle2, 
  ShieldAlert, 
  Download, 
  Search, 
  FileSpreadsheet, 
  Send,
  History,
  X
} from 'lucide-react';
import { Collaborator } from '../types';

interface ControleFeriasViewProps {
  onOpenModalForCollab?: (collabId: string) => void;
}

const ADHERENCE_BADGE_COLORS: Record<string, string> = {
  rose: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  amber: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  indigo: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
  emerald: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
};

export const ControleFeriasView: React.FC<ControleFeriasViewProps> = ({ onOpenModalForCollab }) => {
  const { 
    collaborators, 
    teams, 
    jobRoles, 
    adherenceLevels, 
    vacationPeriods, 
    periodStatuses,
    periodTypes,
    policies, 
    updateCollaborator, 
    role, 
    activeManagerTeamId, 
    activeEmployeeId 
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [filterJob, setFilterJob] = useState('all');
  const [filterTeam, setFilterTeam] = useState('all');
  const [filterAdherence, setFilterAdherence] = useState('all');
  const [filterSituation, setFilterSituation] = useState('all');
  const [filterAviso, setFilterAviso] = useState('all');
  const [onlyDobro, setOnlyDobro] = useState(false);
  const [showInactive, setShowInactive] = useState(false);

  const [historyCollab, setHistoryCollab] = useState<Collaborator | null>(null);

  // Apply RBAC scope filtering
  let scopedCollabs = collaborators;
  if (role === 'manager') {
    scopedCollabs = collaborators.filter(c => c.teamId === activeManagerTeamId);
  } else if (role === 'employee') {
    scopedCollabs = collaborators.filter(c => c.id === activeEmployeeId);
  }

  const visibleScopedCollabs = showInactive ? scopedCollabs : scopedCollabs.filter(c => c.active);

  const collabItems = visibleScopedCollabs.map(c => {
    const calc = calculateCollabVacationStatus(c, vacationPeriods, periodStatuses, periodTypes, policies);
    const team = teams.find(t => t.id === c.teamId);
    const job = jobRoles.find(j => j.id === c.jobId);
    const adherence = team ? adherenceLevels.find(a => a.id === team.adherenceLevelId) : null;
    return { collab: c, calc, team, job, adherence };
  });

  const filtered = collabItems.filter(({ collab, calc, team }) => {
    const matchSearch = collab.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                        collab.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchJob = filterJob === 'all' || collab.jobId === filterJob;
    const matchTeam = filterTeam === 'all' || collab.teamId === filterTeam;
    const matchAdherence = filterAdherence === 'all' || (team && team.adherenceLevelId === filterAdherence);
    const matchSituation = filterSituation === 'all' || calc.situacao === filterSituation;
    const matchAviso = filterAviso === 'all' || (filterAviso === 'yes' ? collab.avisoEnviado : !collab.avisoEnviado);
    const matchDobro = !onlyDobro || calc.situacao === 'Férias em Dobro';

    return matchSearch && matchJob && matchTeam && matchAdherence && matchSituation && matchAviso && matchDobro;
  });

  // KPIs in active scope
  const activeItems = collabItems.filter(x => x.collab.active);
  const totalActive = activeItems.length;
  const dobrosCount = activeItems.filter(x => x.calc.situacao === 'Férias em Dobro').length;
  const dentroPrazoCount = activeItems.filter(x => x.calc.situacao === 'Dentro do Prazo').length;
  const naoVencidasCount = activeItems.filter(x => x.calc.situacao === 'Férias não vencidas').length;

  const handleToggleAviso = (collabId: string, currentVal?: boolean) => {
    if (role === 'employee') return;
    updateCollaborator(collabId, {
      avisoEnviado: !currentVal,
      avisoEnviadoEm: !currentVal ? new Date().toISOString().substring(0, 10) : undefined
    });
  };

  const handleExportCSV = () => {
    const rows = filtered.map(({ collab, calc, team, job, adherence }) => ({
      Colaborador: collab.name,
      Cargo: job?.name || '',
      Equipe: team?.name || '',
      Aderencia: adherence?.name || '',
      DataContratacao: collab.hireDate,
      InicioGozo: calc.inicioGozoStr,
      DataLimite: calc.dataLimiteStr,
      Situacao: calc.situacao,
      SaldoDias: calc.saldoConsolidado,
      AvisoEnviado: collab.avisoEnviado ? 'Sim' : 'Não'
    }));
    exportToCSV(`controle-ferias-${role}.csv`, rows);
  };

  const historyPeriods = historyCollab
    ? vacationPeriods.filter(p => p.collaboratorId === historyCollab.id)
    : [];

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-[1600px] mx-auto">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400">Colaboradores no Escopo</span>
            <div className="text-3xl font-black text-white">{totalActive}</div>
            <div className="text-[10px] text-indigo-400 font-medium uppercase">Papel: {role}</div>
          </div>
          <div className="p-3.5 rounded-2xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30">
            <Users className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400">Férias em Dobro (Crítico)</span>
            <div className="text-3xl font-black text-rose-400">{dobrosCount}</div>
            <div className="text-[10px] text-rose-300 font-medium">Prazo concessivo vencido</div>
          </div>
          <div className="p-3.5 rounded-2xl bg-rose-600/20 text-rose-400 border border-rose-500/30">
            <ShieldAlert className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400">Dentro do Prazo</span>
            <div className="text-3xl font-black text-emerald-400">{dentroPrazoCount}</div>
            <div className="text-[10px] text-emerald-300 font-medium">Conformidade regular</div>
          </div>
          <div className="p-3.5 rounded-2xl bg-emerald-600/20 text-emerald-400 border border-emerald-500/30">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400">Não Vencidas</span>
            <div className="text-3xl font-black text-slate-300">{naoVencidasCount}</div>
            <div className="text-[10px] text-slate-400 font-medium">Ciclo em andamento</div>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-800 text-slate-300 border border-slate-700">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <FileSpreadsheet className="w-5 h-5 text-indigo-400 shrink-0" />
            <h3 className="font-bold text-white text-base">Controle Consolidado de Férias</h3>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {role !== 'employee' && (
              <label className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showInactive}
                  onChange={(e) => setShowInactive(e.target.checked)}
                  className="rounded border-slate-700 text-indigo-600"
                />
                <span>Mostrar desligados</span>
              </label>
            )}
            <button
              type="button"
              onClick={() => setOnlyDobro(!onlyDobro)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all whitespace-nowrap ${
                onlyDobro ? 'bg-rose-600 text-white border-rose-500 shadow' : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700'
              }`}
            >
              Somente Férias em Dobro
            </button>
            <button
              type="button"
              onClick={handleExportCSV}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow transition-all whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>Exportar CSV</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 pt-1">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar colaborador..."
              aria-label="Buscar colaborador por nome ou e-mail"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white"
            />
          </div>

          <select
            value={filterJob}
            onChange={(e) => setFilterJob(e.target.value)}
            aria-label="Filtrar por cargo"
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
          >
            <option value="all">Todos os Cargos</option>
            {jobRoles.filter(j => j.active).map(j => (
              <option key={j.id} value={j.id}>{j.name}</option>
            ))}
          </select>

          {role === 'admin' && (
            <select
              value={filterTeam}
              onChange={(e) => setFilterTeam(e.target.value)}
              aria-label="Filtrar por equipe"
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
            >
              <option value="all">Todas as Equipes</option>
              {teams.filter(t => t.active).map(t => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          )}

          <select
            value={filterAdherence}
            onChange={(e) => setFilterAdherence(e.target.value)}
            aria-label="Filtrar por aderência a serviços"
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
          >
            <option value="all">Todas Aderências</option>
            {adherenceLevels.filter(a => a.active).map(a => (
              <option key={a.id} value={a.id}>{a.name} (Peso {a.weight})</option>
            ))}
          </select>

          <select
            value={filterSituation}
            onChange={(e) => setFilterSituation(e.target.value)}
            aria-label="Filtrar por situação de férias"
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
          >
            <option value="all">Todas as Situações</option>
            <option value="Férias não vencidas">Férias não vencidas</option>
            <option value="Dentro do Prazo">Dentro do Prazo</option>
            <option value="Férias em Dobro">Férias em Dobro</option>
          </select>

          <select
            value={filterAviso}
            onChange={(e) => setFilterAviso(e.target.value)}
            aria-label="Filtrar por status do aviso"
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
          >
            <option value="all">Status do Aviso</option>
            <option value="yes">Aviso Enviado</option>
            <option value="no">Aviso Pendente</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 uppercase font-semibold text-[10px] border-b border-slate-800">
              <tr>
                <th className="px-3 py-3.5 whitespace-nowrap">Colaborador</th>
                <th className="px-3 py-3.5 whitespace-nowrap">Cargo / Equipe</th>
                <th className="px-3 py-3.5 whitespace-nowrap">Aderência</th>
                <th className="px-3 py-3.5 whitespace-nowrap">Admissão</th>
                <th className="px-3 py-3.5 whitespace-nowrap">Gozo / Limite</th>
                <th className="px-3 py-3.5 whitespace-nowrap">Situação</th>
                <th className="px-3 py-3.5 text-center whitespace-nowrap">Saldo</th>
                <th className="px-3 py-3.5 text-center whitespace-nowrap">Aviso</th>
                <th className="px-3 py-3.5 text-right whitespace-nowrap">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-6 py-12 text-center text-slate-400">
                    {collaborators.length === 0
                      ? 'Nenhum colaborador cadastrado. Acesse Configurações & Matriz para cadastrar equipes e colaboradores.'
                      : 'Nenhum colaborador encontrado para os filtros aplicados.'}
                  </td>
                </tr>
              ) : (
                filtered.map(({ collab, calc, team, job, adherence }) => {
                  const isDobro = calc.situacao === 'Férias em Dobro';
                  const adhStyle = adherence ? (ADHERENCE_BADGE_COLORS[adherence.color] || ADHERENCE_BADGE_COLORS.indigo) : '';

                  return (
                    <tr key={collab.id} className={`hover:bg-slate-800/40 transition-colors ${isDobro ? 'bg-rose-950/20' : ''} ${!collab.active ? 'opacity-60' : ''}`}>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-2.5">
                          <img src={collab.avatar} alt={collab.name} className="w-8 h-8 rounded-full object-cover border border-slate-700 shrink-0" />
                          <div className="min-w-0">
                            <div className="font-bold text-white text-xs whitespace-nowrap">
                              {collab.name} {!collab.active && <span className="text-[10px] text-rose-400">(Desligado)</span>}
                            </div>
                            <div className="text-slate-400 text-[10px] truncate max-w-[140px]">{collab.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <div className="font-medium text-white">{job?.name || '-'}</div>
                        <div className="text-[10px] text-slate-400">{team?.name || '-'}</div>
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        {adherence && (
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border whitespace-nowrap ${adhStyle}`}>
                            {adherence.name} (P{adherence.weight})
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-3 text-slate-300 whitespace-nowrap">{formatDate(collab.hireDate)}</td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <div className="text-indigo-400 font-medium">Gozo: {formatDate(calc.inicioGozoStr)}</div>
                        <div className="text-[10px] text-slate-400">Limite: {formatDate(calc.dataLimiteStr)}</div>
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border whitespace-nowrap ${
                          calc.situacao === 'Férias em Dobro' 
                            ? 'bg-rose-600/20 text-rose-400 border-rose-500/40'
                            : calc.situacao === 'Dentro do Prazo'
                            ? 'bg-emerald-600/20 text-emerald-400 border-emerald-500/40'
                            : 'bg-slate-800 text-slate-300 border-slate-700'
                        }`}>
                          {calc.situacao}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-center font-black text-white text-sm whitespace-nowrap">
                        {calc.saldoConsolidado}d
                      </td>
                      <td className="px-3 py-3 text-center whitespace-nowrap">
                        <button
                          type="button"
                          disabled={role === 'employee'}
                          onClick={() => handleToggleAviso(collab.id, collab.avisoEnviado)}
                          title={role === 'employee' ? 'Apenas Gestor/Admin pode alterar o aviso' : 'Alternar status do aviso de férias'}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all border whitespace-nowrap ${
                            collab.avisoEnviado
                              ? 'bg-emerald-600/20 text-emerald-400 border-emerald-500/40'
                              : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                          } disabled:cursor-default`}
                        >
                          {collab.avisoEnviado ? (
                            <span className="leading-tight block">
                              <span>Enviado</span>
                              {collab.avisoEnviadoEm && (
                                <span className="block text-[9px] text-emerald-300/80">{formatDate(collab.avisoEnviadoEm)}</span>
                              )}
                            </span>
                          ) : 'Pendente'}
                        </button>
                      </td>
                      <td className="px-3 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setHistoryCollab(collab)}
                            aria-label={`Ver histórico de ${collab.name}`}
                            title="Ver Histórico de Períodos"
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-all"
                          >
                            <History className="w-3.5 h-3.5" />
                          </button>
                          {onOpenModalForCollab && collab.active && (
                            <button
                              type="button"
                              onClick={() => onOpenModalForCollab(collab.id)}
                              className="px-2.5 py-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white text-xs font-semibold transition-all border border-indigo-500/30 inline-flex items-center gap-1"
                            >
                              <Send className="w-3.5 h-3.5" />
                              <span>Lançar</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Collaborator Vacation History Modal */}
      {historyCollab && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-slate-950 border border-slate-800 w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="px-6 py-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center">
                  <History className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-white">Histórico de Férias — {historyCollab.name}</h4>
                  <p className="text-xs text-slate-400">Admissão: {formatDate(historyCollab.hireDate)}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setHistoryCollab(null)}
                aria-label="Fechar histórico"
                className="text-slate-400 hover:text-white p-2"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-3 text-xs">
              {historyPeriods.length === 0 ? (
                <div className="text-center py-8 text-slate-500">Nenhum período de férias lançado para este colaborador.</div>
              ) : (
                historyPeriods.map(p => {
                  const typeObj = periodTypes.find(t => t.id === p.typeId);
                  const statusObj = periodStatuses.find(s => s.id === p.statusId);
                  return (
                    <div key={p.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="font-bold text-white">
                          {formatDate(p.startDate)} a {formatDate(p.endDate)} ({p.totalDays}d / {p.businessDays} úteis)
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300">{typeObj?.name}</span>
                          <span className="px-2 py-0.5 rounded bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 font-semibold">
                            {statusObj?.name}
                          </span>
                        </div>
                      </div>
                      {p.notes && <p className="text-slate-400">{p.notes}</p>}
                      {p.auditHistory.length > 0 && (
                        <div className="pt-2 border-t border-slate-800/70 text-[11px] text-slate-400">
                          Última auditoria: {p.auditHistory[0].userName} ({p.auditHistory[0].fromStatusName} → {p.auditHistory[0].toStatusName}) em {p.auditHistory[0].timestamp}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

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
  Send 
} from 'lucide-react';

interface ControleFeriasViewProps {
  onOpenModalForCollab?: (collabId: string) => void;
}

export const ControleFeriasView: React.FC<ControleFeriasViewProps> = ({ onOpenModalForCollab }) => {
  const { 
    collaborators, 
    teams, 
    jobRoles, 
    adherenceLevels, 
    vacationPeriods, 
    periodStatuses, 
    policy, 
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

  // Apply RBAC scope filtering
  let scopedCollabs = collaborators;
  if (role === 'manager') {
    scopedCollabs = collaborators.filter(c => c.teamId === activeManagerTeamId);
  } else if (role === 'employee') {
    scopedCollabs = collaborators.filter(c => c.id === activeEmployeeId);
  }

  const collabItems = scopedCollabs.map(c => {
    const calc = calculateCollabVacationStatus(c, vacationPeriods, periodStatuses, policy);
    const team = teams.find(t => t.id === c.teamId);
    const job = jobRoles.find(j => j.id === c.jobId);
    const adherence = team ? adherenceLevels.find(a => a.id === team.adherenceLevelId) : null;
    return { collab: c, calc, team, job, adherence };
  });

  const filtered = collabItems.filter(({ collab, calc, team, job, adherence }) => {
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

  // KPIs in scope
  const totalActive = scopedCollabs.filter(c => c.active).length;
  const dobrosCount = collabItems.filter(x => x.calc.situacao === 'Férias em Dobro').length;
  const dentroPrazoCount = collabItems.filter(x => x.calc.situacao === 'Dentro do Prazo').length;
  const naoVencidasCount = collabItems.filter(x => x.calc.situacao === 'Férias não vencidas').length;

  const handleToggleAviso = (collabId: string, currentVal?: boolean) => {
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

  return (
    <div className="p-8 space-y-8 max-w-[1600px] mx-auto">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400">Colaboradores no Escopo</span>
            <div className="text-3xl font-black text-white">{totalActive}</div>
            <div className="text-[10px] text-indigo-400 font-medium uppercase">Papel: {role}</div>
          </div>
          <div className="p-4 rounded-2xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30">
            <Users className="w-7 h-7" />
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400">Férias em Dobro (Crítico)</span>
            <div className="text-3xl font-black text-rose-400">{dobrosCount}</div>
            <div className="text-[10px] text-rose-300 font-medium">Prazo concessivo vencido</div>
          </div>
          <div className="p-4 rounded-2xl bg-rose-600/20 text-rose-400 border border-rose-500/30">
            <ShieldAlert className="w-7 h-7" />
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400">Dentro do Prazo</span>
            <div className="text-3xl font-black text-emerald-400">{dentroPrazoCount}</div>
            <div className="text-[10px] text-emerald-300 font-medium">Conformidade regular</div>
          </div>
          <div className="p-4 rounded-2xl bg-emerald-600/20 text-emerald-400 border border-emerald-500/30">
            <CheckCircle2 className="w-7 h-7" />
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400">Não Vencidas</span>
            <div className="text-3xl font-black text-slate-300">{naoVencidasCount}</div>
            <div className="text-[10px] text-slate-400 font-medium">Ciclo em andamento</div>
          </div>
          <div className="p-4 rounded-2xl bg-slate-800 text-slate-300 border border-slate-700">
            <AlertTriangle className="w-7 h-7" />
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <FileSpreadsheet className="w-5 h-5 text-indigo-400" />
            <h3 className="font-bold text-white text-base">Controle Consolidado de Férias</h3>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setOnlyDobro(!onlyDobro)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                onlyDobro ? 'bg-rose-600 text-white border-rose-500 shadow' : 'bg-slate-950 text-slate-300 border-slate-800'
              }`}
            >
              ⚠️ Somente Férias em Dobro
            </button>
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow transition-all"
            >
              <Download className="w-4 h-4" />
              <span>Exportar CSV</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 pt-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar colaborador..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white"
            />
          </div>

          <select
            value={filterJob}
            onChange={(e) => setFilterJob(e.target.value)}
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
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
            >
              <option value="all">Todas as Equipes</option>
              {teams.filter(t => t.active).map(t => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          )}

          <select
            value={filterSituation}
            onChange={(e) => setFilterSituation(e.target.value)}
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
                <th className="px-6 py-4">Colaborador</th>
                <th className="px-6 py-4">Cargo / Equipe</th>
                <th className="px-6 py-4">Aderência (Peso)</th>
                <th className="px-6 py-4">Data Contratação</th>
                <th className="px-6 py-4">Início do Gozo</th>
                <th className="px-6 py-4">Data Limite</th>
                <th className="px-6 py-4">Situação</th>
                <th className="px-6 py-4 text-center">Saldo Consolidado</th>
                <th className="px-6 py-4 text-center">Aviso de Férias</th>
                <th className="px-6 py-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filtered.map(({ collab, calc, team, job, adherence }) => {
                const isDobro = calc.situacao === 'Férias em Dobro';

                return (
                  <tr key={collab.id} className={`hover:bg-slate-800/40 transition-colors ${isDobro ? 'bg-rose-950/25' : ''}`}>
                    <td className="px-6 py-4 flex items-center gap-3">
                      <img src={collab.avatar} alt={collab.name} className="w-9 h-9 rounded-full object-cover border border-slate-700" />
                      <div>
                        <div className="font-bold text-white text-sm">{collab.name}</div>
                        <div className="text-slate-400 text-[10px]">{collab.email}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-white">{job?.name}</div>
                      <div className="text-[10px] text-slate-400">{team?.name}</div>
                    </td>
                    <td className="px-6 py-4">
                      {adherence && (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                          {adherence.name} (Peso {adherence.weight})
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-slate-300">{formatDate(collab.hireDate)}</td>
                    <td className="px-6 py-4 text-indigo-400 font-medium">{formatDate(calc.inicioGozoStr)}</td>
                    <td className="px-6 py-4 text-slate-300">{formatDate(calc.dataLimiteStr)}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                        calc.situacao === 'Férias em Dobro' 
                          ? 'bg-rose-600/20 text-rose-400 border-rose-500/40 animate-pulse'
                          : calc.situacao === 'Dentro do Prazo'
                          ? 'bg-emerald-600/20 text-emerald-400 border-emerald-500/40'
                          : 'bg-slate-800 text-slate-300 border-slate-700'
                      }`}>
                        {calc.situacao}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center font-black text-white text-sm">
                      {calc.saldoConsolidado}d
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button
                        onClick={() => handleToggleAviso(collab.id, collab.avisoEnviado)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border ${
                          collab.avisoEnviado
                            ? 'bg-emerald-600/20 text-emerald-400 border-emerald-500/40'
                            : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                        }`}
                      >
                        {collab.avisoEnviado ? `Enviado (${formatDate(collab.avisoEnviadoEm || '')})` : 'Pendente'}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {onOpenModalForCollab && (
                        <button
                          onClick={() => onOpenModalForCollab(collab.id)}
                          className="px-3 py-1.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white text-xs font-semibold transition-all border border-indigo-500/30 flex items-center gap-1 ml-auto"
                        >
                          <Send className="w-3.5 h-3.5" />
                          Lançar
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

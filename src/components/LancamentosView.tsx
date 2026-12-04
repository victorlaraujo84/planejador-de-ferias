import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { calculateCollabVacationStatus, getDaysBetween, calculateBusinessDays, formatDate } from '../utils/dateUtils';
import { Send, History, Trash2, ShieldCheck, AlertTriangle } from 'lucide-react';
import { AuditHistoryModal } from './AuditHistoryModal';
import { StatusAuditLog } from '../types';

interface LancamentosViewProps {
  initialCollabId?: string;
}

export const LancamentosView: React.FC<LancamentosViewProps> = ({ initialCollabId }) => {
  const { 
    collaborators, 
    teams, 
    periodStatuses, 
    statusTransitions,
    periodTypes, 
    policy, 
    holidays, 
    vacationPeriods, 
    addVacationPeriod, 
    changeVacationStatus, 
    deleteVacationPeriod,
    role,
    activeManagerTeamId,
    activeEmployeeId,
    addToast 
  } = useApp();

  // Scope collabs
  let scopedCollabs = collaborators.filter(c => c.active);
  if (role === 'manager') {
    scopedCollabs = collaborators.filter(c => c.active && c.teamId === activeManagerTeamId);
  } else if (role === 'employee') {
    scopedCollabs = collaborators.filter(c => c.active && c.id === activeEmployeeId);
  }

  const [collaboratorId, setCollaboratorId] = useState<string>(initialCollabId || (scopedCollabs[0]?.id ?? ''));
  const [startDate, setStartDate] = useState<string>('2026-07-01');
  const [endDate, setEndDate] = useState<string>('2026-07-15');
  const [typeId, setTypeId] = useState<string>(periodTypes[0]?.id ?? '');
  const [statusId, setStatusId] = useState<string>(periodStatuses[0]?.id ?? '');
  const [referenceYear, setReferenceYear] = useState<number>(2026);
  const [notes, setNotes] = useState<string>('');
  const [avisoEnviado, setAvisoEnviado] = useState<boolean>(false);

  // Audit modal state
  const [auditModalOpen, setAuditModalOpen] = useState(false);
  const [selectedAuditHistory, setSelectedAuditHistory] = useState<StatusAuditLog[]>([]);
  const [selectedPeriodTitle, setSelectedPeriodTitle] = useState('');

  // Status change modal state for row status dropdown
  const selectedCollab = collaborators.find(c => c.id === collaboratorId);
  const selectedTeam = selectedCollab ? teams.find(t => t.id === selectedCollab.teamId) : null;
  
  const calc = selectedCollab 
    ? calculateCollabVacationStatus(selectedCollab, vacationPeriods, periodStatuses, policy)
    : { saldoConsolidado: 0 };

  const totalDays = getDaysBetween(startDate, endDate);
  const { businessDays } = calculateBusinessDays(startDate, endDate, holidays);
  const projectedBalance = Math.max(0, calc.saldoConsolidado - totalDays);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCollab || !selectedTeam) return;

    const res = addVacationPeriod({
      collaboratorId,
      teamId: selectedCollab.teamId,
      startDate,
      endDate,
      typeId,
      statusId,
      referenceYear,
      notes,
      avisoEnviado
    });

    if (res.success) {
      setNotes('');
    } else if (res.errors) {
      addToast(res.errors.join(' '), 'error');
    }
  };

  const handleStatusChangeAttempt = (periodId: string, currentStatusId: string, newStatusId: string) => {
    const res = changeVacationStatus(periodId, newStatusId, 'Atualizado via painel operacional');
    if (!res.success && res.error) {
      addToast(res.error, 'error');
    }
  };

  const filteredPeriods = vacationPeriods.filter(p => {
    const c = collaborators.find(x => x.id === p.collaboratorId);
    if (!c) return false;
    if (role === 'manager') return c.teamId === activeManagerTeamId;
    if (role === 'employee') return c.id === activeEmployeeId;
    return true;
  });

  return (
    <div className="p-8 space-y-8 max-w-[1600px] mx-auto">
      <div className="flex items-center gap-4 bg-slate-900/90 p-6 rounded-2xl border border-slate-800 shadow-xl">
        <div className="p-3 rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-400">
          <Send className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-white">Lançamento de Férias & Matriz de Transições</h3>
          <p className="text-xs text-slate-400">Validação rigorosa de saldo, sobreposição e transições de status auditadas por RBAC</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          <h4 className="font-bold text-white text-base border-b border-slate-800 pb-3">Novo Lançamento</h4>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300">Colaborador</label>
              <select
                value={collaboratorId}
                onChange={(e) => setCollaboratorId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white"
              >
                {scopedCollabs.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            {selectedCollab && selectedTeam && (
              <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Equipe:</span>
                  <strong className="text-white">{selectedTeam.name}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Saldo Consolidado:</span>
                  <strong className="text-emerald-400">{calc.saldoConsolidado} dias</strong>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Data Início</label>
                <input
                  type="date"
                  required
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Data Fim</label>
                <input
                  type="date"
                  required
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Tipo</label>
                <select
                  value={typeId}
                  onChange={(e) => setTypeId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                >
                  {periodTypes.map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Status Inicial</label>
                <select
                  value={statusId}
                  onChange={(e) => setStatusId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                >
                  {periodStatuses.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Preview Box */}
            <div className="bg-indigo-950/40 border border-indigo-500/30 p-4 rounded-xl space-y-1 text-xs">
              <div className="font-bold text-indigo-300">Preview em Tempo Real:</div>
              <div className="flex justify-between text-slate-300">
                <span>Duração:</span>
                <strong className="text-white">{totalDays} dias ({businessDays} úteis)</strong>
              </div>
              <div className="flex justify-between text-slate-300 pt-1 border-t border-indigo-500/20">
                <span>Novo Saldo Projetado:</span>
                <strong className={projectedBalance < 0 ? 'text-rose-400 font-black' : 'text-emerald-400 font-black'}>
                  {projectedBalance} dias
                </strong>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300">Observações</label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Observações..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-indigo-600 to-emerald-600 text-white font-semibold rounded-xl text-xs shadow-lg hover:from-indigo-500 hover:to-emerald-500 transition-all"
            >
              Confirmar Lançamento
            </button>
          </form>
        </div>

        {/* History List */}
        <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h4 className="font-bold text-white text-base">Lançamentos no Escopo ({filteredPeriods.length})</h4>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 text-slate-400 uppercase font-semibold text-[10px] border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3">Colaborador</th>
                  <th className="px-4 py-3">Período</th>
                  <th className="px-4 py-3">Duração</th>
                  <th className="px-4 py-3">Tipo / Status</th>
                  <th className="px-4 py-3 text-right">Auditoria / Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredPeriods.map(p => {
                  const collab = collaborators.find(c => c.id === p.collaboratorId);
                  const typeObj = periodTypes.find(t => t.id === p.typeId);
                  const statusObj = periodStatuses.find(s => s.id === p.statusId);

                  return (
                    <tr key={p.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-4 py-3.5 font-bold text-white">{collab?.name}</td>
                      <td className="px-4 py-3.5">{formatDate(p.startDate)} a {formatDate(p.endDate)}</td>
                      <td className="px-4 py-3.5"><strong className="text-white">{p.totalDays}d</strong> ({p.businessDays} úteis)</td>
                      <td className="px-4 py-3.5 space-y-1">
                        <div className="text-slate-300">{typeObj?.name}</div>
                        <select
                          value={p.statusId}
                          onChange={(e) => handleStatusChangeAttempt(p.id, p.statusId, e.target.value)}
                          className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-[10px] text-white font-medium cursor-pointer"
                        >
                          {periodStatuses.map(s => (
                            <option key={s.id} value={s.id}>{s.name}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3.5 text-right space-x-2">
                        <button
                          onClick={() => {
                            setSelectedAuditHistory(p.auditHistory);
                            setSelectedPeriodTitle(`${collab?.name} (${formatDate(p.startDate)} - ${formatDate(p.endDate)})`);
                            setAuditModalOpen(true);
                          }}
                          className="px-2.5 py-1.5 rounded bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white transition-all border border-indigo-500/30 font-semibold"
                          title="Ver Histórico de Auditoria"
                        >
                          <History className="w-3.5 h-3.5 inline" />
                        </button>
                        {role === 'admin' && (
                          <button
                            onClick={() => deleteVacationPeriod(p.id)}
                            className="p-1.5 rounded bg-rose-600/10 hover:bg-rose-600 text-rose-400 hover:text-white transition-all"
                            title="Excluir Lançamento"
                          >
                            <Trash2 className="w-3.5 h-3.5 inline" />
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

      <AuditHistoryModal
        isOpen={auditModalOpen}
        onClose={() => setAuditModalOpen(false)}
        auditHistory={selectedAuditHistory}
        periodTitle={selectedPeriodTitle}
      />
    </div>
  );
};

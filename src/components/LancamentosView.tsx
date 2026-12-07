import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  calculateCollabVacationStatus,
  getDaysBetween,
  calculateBusinessDays,
  formatDate,
  validateVacationRequest,
  getAllowedTargetStatuses
} from '../utils/dateUtils';
import { Send, History, Trash2, AlertTriangle, AlertCircle, X } from 'lucide-react';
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
    policies, 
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

  const activeTypes = periodTypes.filter(t => t.active);
  const activeStatuses = [...periodStatuses.filter(s => s.active)].sort((a, b) => a.order - b.order);

  const [collaboratorId, setCollaboratorId] = useState<string>(initialCollabId || (scopedCollabs[0]?.id ?? ''));
  const [startDate, setStartDate] = useState<string>('2027-02-01');
  const [endDate, setEndDate] = useState<string>('2027-02-15');
  const [typeId, setTypeId] = useState<string>(activeTypes[0]?.id ?? '');
  const [statusId, setStatusId] = useState<string>(activeStatuses[0]?.id ?? '');
  const [referenceYear, setReferenceYear] = useState<number>(2027);
  const [notes, setNotes] = useState<string>('');
  const [avisoEnviado, setAvisoEnviado] = useState<boolean>(false);

  // Sync collaborator when role/scope changes
  useEffect(() => {
    if (!scopedCollabs.some(c => c.id === collaboratorId)) {
      setCollaboratorId(scopedCollabs[0]?.id ?? '');
    }
  }, [role, activeManagerTeamId, activeEmployeeId, collaborators]);

  useEffect(() => {
    if (!activeTypes.some(t => t.id === typeId)) {
      setTypeId(activeTypes[0]?.id ?? '');
    }
    if (!activeStatuses.some(s => s.id === statusId)) {
      setStatusId(activeStatuses[0]?.id ?? '');
    }
  }, [periodTypes, periodStatuses]);

  // Audit modal state
  const [auditModalOpen, setAuditModalOpen] = useState(false);
  const [selectedAuditHistory, setSelectedAuditHistory] = useState<StatusAuditLog[]>([]);
  const [selectedPeriodTitle, setSelectedPeriodTitle] = useState('');

  // Status transition confirmation modal with reason
  const [pendingTransition, setPendingTransition] = useState<{
    periodId: string;
    fromStatusName: string;
    toStatusId: string;
    toStatusName: string;
    reason: string;
  } | null>(null);

  const selectedCollab = collaborators.find(c => c.id === collaboratorId);
  const selectedTeam = selectedCollab ? teams.find(t => t.id === selectedCollab.teamId) : null;
  const selectedTypeObj = periodTypes.find(t => t.id === typeId);
  const selectedStatusObj = periodStatuses.find(s => s.id === statusId);

  const calc = selectedCollab 
    ? calculateCollabVacationStatus(selectedCollab, vacationPeriods, periodStatuses, periodTypes, policies)
    : { saldoConsolidado: 0 };

  const totalDays = getDaysBetween(startDate, endDate);
  const { businessDays } = calculateBusinessDays(startDate, endDate, holidays);
  const consumesNow = Boolean(selectedTypeObj?.consumesBalance && selectedStatusObj?.consumesBalance);
  const projectedBalance = consumesNow ? calc.saldoConsolidado - totalDays : calc.saldoConsolidado;

  const validation = selectedCollab && selectedTeam
    ? validateVacationRequest(
        collaboratorId,
        selectedCollab.teamId,
        startDate,
        endDate,
        typeId,
        statusId,
        vacationPeriods,
        collaborators,
        periodStatuses,
        periodTypes,
        policies,
        teams
      )
    : { isValid: false, errors: ['Selecione um colaborador ativo.'], warnings: [] };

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
      setAvisoEnviado(false);
    } else if (res.errors) {
      addToast(res.errors.join(' '), 'error');
    }
  };

  const handleStatusSelectChange = (periodId: string, currentStatusId: string, newStatusId: string) => {
    if (currentStatusId === newStatusId) return;
    const fromStatus = periodStatuses.find(s => s.id === currentStatusId);
    const toStatus = periodStatuses.find(s => s.id === newStatusId);
    setPendingTransition({
      periodId,
      fromStatusName: fromStatus?.name || '',
      toStatusId: newStatusId,
      toStatusName: toStatus?.name || '',
      reason: ''
    });
  };

  const confirmStatusTransition = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingTransition) return;
    const res = changeVacationStatus(
      pendingTransition.periodId,
      pendingTransition.toStatusId,
      pendingTransition.reason.trim() || 'Atualizado via painel operacional'
    );
    if (!res.success && res.error) {
      addToast(res.error, 'error');
    }
    setPendingTransition(null);
  };

  const filteredPeriods = vacationPeriods.filter(p => {
    const c = collaborators.find(x => x.id === p.collaboratorId);
    if (!c) return false;
    if (role === 'manager') return c.teamId === activeManagerTeamId;
    if (role === 'employee') return c.id === activeEmployeeId;
    return true;
  });

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1600px] mx-auto">
      <div className="flex items-center gap-4 bg-slate-900/90 p-5 sm:p-6 rounded-2xl border border-slate-800 shadow-xl">
        <div className="p-3 rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-400 shrink-0">
          <Send className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-white">Lançamento de Férias & Matriz de Transições</h3>
          <p className="text-xs text-slate-400">Validação rigorosa de saldo, sobreposição e transições de status auditadas por RBAC</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        {/* Form */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
          <h4 className="font-bold text-white text-base border-b border-slate-800 pb-3">Novo Lançamento</h4>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label htmlFor="lanc-collab" className="text-xs font-semibold text-slate-300">Colaborador</label>
              <select
                id="lanc-collab"
                value={collaboratorId}
                onChange={(e) => setCollaboratorId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white"
              >
                {scopedCollabs.length === 0 ? (
                  <option value="">Nenhum colaborador ativo cadastrado</option>
                ) : (
                  scopedCollabs.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))
                )}
              </select>
            </div>

            {selectedCollab && selectedTeam && (
              <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 space-y-1.5 text-xs">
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

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label htmlFor="lanc-start" className="text-xs font-semibold text-slate-300">Data Início</label>
                <input
                  id="lanc-start"
                  type="date"
                  required
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    if (e.target.value) setReferenceYear(Number(e.target.value.slice(0, 4)));
                  }}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="lanc-end" className="text-xs font-semibold text-slate-300">Data Fim</label>
                <input
                  id="lanc-end"
                  type="date"
                  required
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label htmlFor="lanc-type" className="text-xs font-semibold text-slate-300">Tipo</label>
                <select
                  id="lanc-type"
                  value={typeId}
                  onChange={(e) => setTypeId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                >
                  {activeTypes.map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label htmlFor="lanc-status" className="text-xs font-semibold text-slate-300">Status Inicial</label>
                <select
                  id="lanc-status"
                  value={statusId}
                  onChange={(e) => setStatusId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                >
                  {activeStatuses.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Preview Box */}
            <div className="bg-indigo-950/40 border border-indigo-500/30 p-3.5 rounded-xl space-y-1.5 text-xs">
              <div className="font-bold text-indigo-300">Preview em Tempo Real</div>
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

            {/* Real-time Validation Errors & Warnings */}
            {validation.errors.length > 0 && (
              <div className="bg-rose-950/50 border border-rose-500/40 rounded-xl p-3 space-y-1 text-xs text-rose-300">
                <div className="font-bold flex items-center gap-1.5 text-rose-400">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>Bloqueios de Regra</span>
                </div>
                {validation.errors.map((err, i) => (
                  <p key={i}>• {err}</p>
                ))}
              </div>
            )}

            {validation.warnings.length > 0 && (
              <div className="bg-amber-950/50 border border-amber-500/40 rounded-xl p-3 space-y-1 text-xs text-amber-200">
                <div className="font-bold flex items-center gap-1.5 text-amber-400">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>Alertas Operacionais</span>
                </div>
                {validation.warnings.map((w, i) => (
                  <p key={i}>• {w}</p>
                ))}
              </div>
            )}

            <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={avisoEnviado}
                onChange={(e) => setAvisoEnviado(e.target.checked)}
                className="rounded border-slate-700 text-indigo-600"
              />
              <span>Aviso de férias já enviado ao colaborador</span>
            </label>

            <div className="space-y-1">
              <label htmlFor="lanc-notes" className="text-xs font-semibold text-slate-300">Observações</label>
              <textarea
                id="lanc-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Observações..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={!validation.isValid}
              className="w-full py-3 bg-gradient-to-r from-indigo-600 to-emerald-600 text-white font-semibold rounded-xl text-xs shadow-lg hover:from-indigo-500 hover:to-emerald-500 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Confirmar Lançamento
            </button>
          </form>
        </div>

        {/* History List */}
        <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h4 className="font-bold text-white text-base">Lançamentos no Escopo ({filteredPeriods.length})</h4>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 text-slate-400 uppercase font-semibold text-[10px] border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3 whitespace-nowrap">Colaborador</th>
                  <th className="px-4 py-3 whitespace-nowrap">Período</th>
                  <th className="px-4 py-3 whitespace-nowrap">Duração</th>
                  <th className="px-4 py-3 whitespace-nowrap">Tipo / Status</th>
                  <th className="px-4 py-3 text-right whitespace-nowrap">Auditoria / Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredPeriods.map(p => {
                  const collab = collaborators.find(c => c.id === p.collaboratorId);
                  const typeObj = periodTypes.find(t => t.id === p.typeId);
                  const allowedTargets = getAllowedTargetStatuses(
                    p.statusId,
                    periodStatuses,
                    statusTransitions,
                    role === 'admin'
                  );

                  return (
                    <tr key={p.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-4 py-3.5 font-bold text-white whitespace-nowrap">{collab?.name}</td>
                      <td className="px-4 py-3.5 whitespace-nowrap">{formatDate(p.startDate)} a {formatDate(p.endDate)}</td>
                      <td className="px-4 py-3.5 whitespace-nowrap"><strong className="text-white">{p.totalDays}d</strong> ({p.businessDays} úteis)</td>
                      <td className="px-4 py-3.5 space-y-1 whitespace-nowrap">
                        <div className="text-slate-300">{typeObj?.name}</div>
                        <select
                          value={p.statusId}
                          aria-label={`Alterar status de ${collab?.name || 'período'}`}
                          onChange={(e) => handleStatusSelectChange(p.id, p.statusId, e.target.value)}
                          className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-[10px] text-white font-medium cursor-pointer"
                        >
                          {allowedTargets.map(s => (
                            <option key={s.id} value={s.id}>{s.name}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap space-x-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedAuditHistory(p.auditHistory);
                            setSelectedPeriodTitle(`${collab?.name} (${formatDate(p.startDate)} - ${formatDate(p.endDate)})`);
                            setAuditModalOpen(true);
                          }}
                          className="px-2.5 py-1.5 rounded bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white transition-all border border-indigo-500/30 font-semibold"
                          title="Ver Histórico de Auditoria"
                          aria-label="Ver Histórico de Auditoria"
                        >
                          <History className="w-3.5 h-3.5 inline" />
                        </button>
                        {role === 'admin' && (
                          <button
                            type="button"
                            onClick={() => deleteVacationPeriod(p.id)}
                            className="p-1.5 rounded bg-rose-600/10 hover:bg-rose-600 text-rose-400 hover:text-white transition-all"
                            title="Excluir Lançamento"
                            aria-label="Excluir Lançamento"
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

      {/* Transition Reason Modal */}
      {pendingTransition && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <form onSubmit={confirmStatusTransition} className="bg-slate-950 border border-slate-800 w-full max-w-md rounded-2xl shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-white">Confirmar Mudança de Status</h4>
              <button type="button" onClick={() => setPendingTransition(null)} aria-label="Cancelar" className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-300">
              Transição: <strong>{pendingTransition.fromStatusName}</strong> → <strong className="text-indigo-400">{pendingTransition.toStatusName}</strong>
            </p>
            <div className="space-y-1">
              <label htmlFor="transition-reason" className="text-xs font-semibold text-slate-300">Motivo / Justificativa (Auditoria)</label>
              <input
                id="transition-reason"
                type="text"
                placeholder="Ex: Aprovado pelo gestor da equipe..."
                value={pendingTransition.reason}
                onChange={(e) => setPendingTransition({ ...pendingTransition, reason: e.target.value })}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setPendingTransition(null)} className="px-4 py-2 bg-slate-800 text-slate-300 text-xs rounded-xl">
                Cancelar
              </button>
              <button type="submit" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl">
                Confirmar Alteração
              </button>
            </div>
          </form>
        </div>
      )}

      <AuditHistoryModal
        isOpen={auditModalOpen}
        onClose={() => setAuditModalOpen(false)}
        auditHistory={selectedAuditHistory}
        periodTitle={selectedPeriodTitle}
      />
    </div>
  );
};

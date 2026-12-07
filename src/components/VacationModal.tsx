import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  getDaysBetween,
  calculateBusinessDays,
  calculateCollabVacationStatus,
  validateVacationRequest
} from '../utils/dateUtils';
import { X, Palmtree, AlertCircle, AlertTriangle } from 'lucide-react';

interface VacationModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultCollabId?: string;
}

export const VacationModal: React.FC<VacationModalProps> = ({ isOpen, onClose, defaultCollabId }) => {
  const { 
    collaborators, 
    teams, 
    periodStatuses, 
    periodTypes, 
    policies, 
    holidays, 
    vacationPeriods, 
    addVacationPeriod,
    addToast,
    role,
    activeManagerTeamId,
    activeEmployeeId 
  } = useApp();

  let scopedCollabs = collaborators.filter(c => c.active);
  if (role === 'manager') {
    scopedCollabs = collaborators.filter(c => c.active && c.teamId === activeManagerTeamId);
  } else if (role === 'employee') {
    scopedCollabs = collaborators.filter(c => c.active && c.id === activeEmployeeId);
  }

  const activeTypes = periodTypes.filter(t => t.active);
  const activeStatuses = [...periodStatuses.filter(s => s.active)].sort((a, b) => a.order - b.order);

  const [collaboratorId, setCollaboratorId] = useState<string>(defaultCollabId || (scopedCollabs[0]?.id ?? ''));
  const [startDate, setStartDate] = useState<string>('2027-03-01');
  const [endDate, setEndDate] = useState<string>('2027-03-15');
  const [typeId, setTypeId] = useState<string>(activeTypes[0]?.id ?? '');
  const [statusId, setStatusId] = useState<string>(activeStatuses[0]?.id ?? '');
  const [referenceYear, setReferenceYear] = useState<number>(2027);
  const [notes, setNotes] = useState<string>('');
  const [avisoEnviado, setAvisoEnviado] = useState<boolean>(false);

  // Sync defaultCollabId when modal opens or scope changes
  useEffect(() => {
    if (!isOpen) return;
    if (defaultCollabId && scopedCollabs.some(c => c.id === defaultCollabId)) {
      setCollaboratorId(defaultCollabId);
    } else if (!scopedCollabs.some(c => c.id === collaboratorId)) {
      setCollaboratorId(scopedCollabs[0]?.id ?? '');
    }
    if (!activeTypes.some(t => t.id === typeId)) {
      setTypeId(activeTypes[0]?.id ?? '');
    }
    if (!activeStatuses.some(s => s.id === statusId)) {
      setStatusId(activeStatuses[0]?.id ?? '');
    }
  }, [isOpen, defaultCollabId, role, activeManagerTeamId, activeEmployeeId]);

  if (!isOpen) return null;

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
      onClose();
    } else if (res.errors) {
      addToast(res.errors.join(' '), 'error');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="bg-slate-950 border border-slate-800 w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-6 py-5 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center">
              <Palmtree className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Lançamento de Férias</h3>
              <p className="text-xs text-slate-400">Validação em tempo real e saldo projetado</p>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Fechar modal" className="text-slate-400 hover:text-white p-2">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5 overflow-y-auto flex-1">
          <div className="space-y-1">
            <label htmlFor="modal-collab" className="text-xs font-semibold text-slate-300">Colaborador</label>
            <select
              id="modal-collab"
              value={collaboratorId}
              onChange={(e) => setCollaboratorId(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white font-medium"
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
            <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 flex flex-wrap justify-between gap-2 text-xs">
              <div><span className="text-slate-400">Equipe:</span> <strong className="text-white">{selectedTeam.name}</strong></div>
              <div><span className="text-slate-400">Saldo Atual:</span> <strong className="text-emerald-400">{calc.saldoConsolidado} dias</strong></div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label htmlFor="modal-start" className="text-xs font-semibold text-slate-300">Data Início</label>
              <input
                id="modal-start"
                type="date"
                required
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  if (e.target.value) setReferenceYear(Number(e.target.value.slice(0, 4)));
                }}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="modal-end" className="text-xs font-semibold text-slate-300">Data Fim</label>
              <input
                id="modal-end"
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label htmlFor="modal-type" className="text-xs font-semibold text-slate-300">Tipo</label>
              <select
                id="modal-type"
                value={typeId}
                onChange={(e) => setTypeId(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white"
              >
                {activeTypes.map(t => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label htmlFor="modal-status" className="text-xs font-semibold text-slate-300">Status</label>
              <select
                id="modal-status"
                value={statusId}
                onChange={(e) => setStatusId(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white"
              >
                {activeStatuses.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="bg-indigo-950/40 border border-indigo-500/30 p-4 rounded-xl space-y-1 text-xs">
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

          {validation.errors.length > 0 && (
            <div className="bg-rose-950/50 border border-rose-500/40 rounded-xl p-3.5 space-y-1 text-xs text-rose-300">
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
            <div className="bg-amber-950/50 border border-amber-500/40 rounded-xl p-3.5 space-y-1 text-xs text-amber-200">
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
            <span>Aviso de férias já enviado</span>
          </label>

          <div className="space-y-1">
            <label htmlFor="modal-notes" className="text-xs font-semibold text-slate-300">Observações</label>
            <textarea
              id="modal-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Observações..."
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white resize-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
            <button type="button" onClick={onClose} className="px-5 py-2.5 bg-slate-800 text-slate-300 text-xs rounded-xl">
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!validation.isValid}
              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Confirmar Lançamento
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { getDaysBetween, calculateBusinessDays, calculateCollabVacationStatus } from '../utils/dateUtils';
import { X, Palmtree } from 'lucide-react';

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
    policy, 
    holidays, 
    vacationPeriods, 
    addVacationPeriod,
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

  const [collaboratorId, setCollaboratorId] = useState<string>(defaultCollabId || (scopedCollabs[0]?.id ?? ''));
  const [startDate, setStartDate] = useState<string>('2026-08-01');
  const [endDate, setEndDate] = useState<string>('2026-08-15');
  const [typeId, setTypeId] = useState<string>(periodTypes[0]?.id ?? '');
  const [statusId, setStatusId] = useState<string>(periodStatuses[0]?.id ?? '');
  const [referenceYear, setReferenceYear] = useState<number>(2026);
  const [notes, setNotes] = useState<string>('');
  const [avisoEnviado, setAvisoEnviado] = useState<boolean>(false);

  if (!isOpen) return null;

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
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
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
          <button onClick={onClose} className="text-slate-400 hover:text-white p-2">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6 overflow-y-auto flex-1">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300">Colaborador</label>
            <select
              value={collaboratorId}
              onChange={(e) => setCollaboratorId(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white font-medium"
            >
              {scopedCollabs.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          {selectedCollab && selectedTeam && (
            <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 flex justify-between text-xs">
              <div><span className="text-slate-400">Equipe:</span> <strong className="text-white">{selectedTeam.name}</strong></div>
              <div><span className="text-slate-400">Saldo Atual:</span> <strong className="text-emerald-400">{calc.saldoConsolidado} dias</strong></div>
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
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300">Data Fim</label>
              <input
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300">Tipo</label>
              <select
                value={typeId}
                onChange={(e) => setTypeId(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white"
              >
                {periodTypes.map(t => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300">Status</label>
              <select
                value={statusId}
                onChange={(e) => setStatusId(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white"
              >
                {periodStatuses.map(s => (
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

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
            <button type="button" onClick={onClose} className="px-5 py-2.5 bg-slate-800 text-slate-300 text-xs rounded-xl">Cancelar</button>
            <button type="submit" className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl">Confirmar Lançamento</button>
          </div>
        </form>
      </div>
    </div>
  );
};

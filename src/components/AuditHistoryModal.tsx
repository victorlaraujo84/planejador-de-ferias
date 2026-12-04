import React from 'react';
import { X, History } from 'lucide-react';
import { StatusAuditLog } from '../types';

interface AuditHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  auditHistory: StatusAuditLog[];
  periodTitle: string;
}

export const AuditHistoryModal: React.FC<AuditHistoryModalProps> = ({ isOpen, onClose, auditHistory, periodTitle }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-950 border border-slate-800 w-full max-w-xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        <div className="px-6 py-5 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Histórico de Auditoria de Status</h3>
              <p className="text-xs text-slate-400">{periodTitle}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-2">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4 overflow-y-auto flex-1 text-xs">
          {auditHistory.length === 0 ? (
            <div className="text-center py-8 text-slate-500">Nenhum registro de auditoria.</div>
          ) : (
            <div className="divide-y divide-slate-800/60">
              {auditHistory.map(item => (
                <div key={item.id} className="py-3.5 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">{item.userName}</span>
                    <span className="text-slate-400">{item.timestamp}</span>
                  </div>
                  <div className="flex items-center gap-2 text-indigo-300">
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300">{item.fromStatusName}</span>
                    <span>→</span>
                    <span className="px-2 py-0.5 rounded bg-indigo-600/20 text-indigo-300 border border-indigo-500/30">{item.toStatusName}</span>
                  </div>
                  {item.reason && <div className="text-slate-400 italic">Motivo: "{item.reason}"</div>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

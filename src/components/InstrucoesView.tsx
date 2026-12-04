import React from 'react';
import { useApp } from '../context/AppContext';
import { BookOpen, ShieldCheck, CheckCircle2, AlertTriangle, Settings } from 'lucide-react';

export const InstrucoesView: React.FC = () => {
  const { policy } = useApp();

  return (
    <div className="p-8 space-y-8 max-w-[1400px] mx-auto">
      <div className="flex items-center gap-4 bg-slate-900/90 p-6 rounded-2xl border border-slate-800 shadow-xl">
        <div className="p-3 rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-400">
          <BookOpen className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-white">Instruções & Regras Vigentes (CLT)</h3>
          <p className="text-xs text-slate-400">Documentação oficial e parâmetros ativos do sistema corporativo</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-3">
          <div className="p-3 rounded-xl bg-emerald-600/20 text-emerald-400 w-fit">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <h4 className="font-bold text-white text-sm">Período Aquisitivo</h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            Direito a {policy.daysPerCycle} dias de férias adquirido após 12 meses (Admissão + 365 dias).
          </p>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-3">
          <div className="p-3 rounded-xl bg-amber-600/20 text-amber-400 w-fit">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <h4 className="font-bold text-white text-sm">Férias em Dobro (Art. 137 CLT)</h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            Se o gozo ultrapassar o prazo concessivo de {policy.concessiveDeadlineDays} dias, o sistema sinaliza criticamente em vermelho.
          </p>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-3">
          <div className="p-3 rounded-xl bg-indigo-600/20 text-indigo-400 w-fit">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h4 className="font-bold text-white text-sm">Matriz de Governança RBAC</h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            Permissões segregadas entre Administradores, Gestores por equipe e Colaboradores, garantindo integridade operacional.
          </p>
        </div>
      </div>

      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-8 space-y-6">
        <div className="flex items-center gap-3 border-b border-slate-800 pb-3">
          <Settings className="w-5 h-5 text-indigo-400" />
          <h4 className="text-base font-bold text-white">Parâmetros Ativos</h4>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-xs">
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
            <div className="text-slate-400">Direito Anual</div>
            <div className="text-lg font-black text-white">{policy.daysPerCycle} dias</div>
          </div>
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
            <div className="text-slate-400">Prazo Concessivo</div>
            <div className="text-lg font-black text-white">{policy.concessiveDeadlineDays} dias</div>
          </div>
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
            <div className="text-slate-400">Duração Mínima</div>
            <div className="text-lg font-black text-white">{policy.minDuration} dias</div>
          </div>
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
            <div className="text-slate-400">Duração Máxima</div>
            <div className="text-lg font-black text-white">{policy.maxDuration} dias</div>
          </div>
        </div>
      </div>
    </div>
  );
};

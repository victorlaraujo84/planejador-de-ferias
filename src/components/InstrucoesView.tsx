import React from 'react';
import { useApp } from '../context/AppContext';
import { BookOpen, ShieldCheck, CheckCircle2, AlertTriangle, Settings } from 'lucide-react';
import { formatDate } from '../utils/dateUtils';

export const InstrucoesView: React.FC = () => {
  const { policy, policies, teams } = useApp();
  const teamPolicies = policies.filter(p => Boolean(p.teamId));

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8 max-w-[1400px] mx-auto">
      <div className="flex items-center gap-4 bg-slate-900/90 p-6 rounded-2xl border border-slate-800 shadow-xl">
        <div className="p-3 rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-400 shrink-0">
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
            Direito a {policy.daysPerCycle} dias de férias adquirido após cada ciclo de 12 meses (Admissão + 365 dias). Antes de completar 1 ano, o saldo é 0 e a situação é "Férias não vencidas".
          </p>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-3">
          <div className="p-3 rounded-xl bg-amber-600/20 text-amber-400 w-fit">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <h4 className="font-bold text-white text-sm">Férias em Dobro (Art. 137 CLT)</h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            Se o gozo ultrapassar o prazo concessivo de {policy.concessiveDeadlineDays} dias havendo saldo remanescente, o sistema sinaliza criticamente em vermelho.
          </p>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-3">
          <div className="p-3 rounded-xl bg-indigo-600/20 text-indigo-400 w-fit">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h4 className="font-bold text-white text-sm">Matriz de Governança RBAC</h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            Permissões segregadas entre Administradores, Gestores por equipe e Colaboradores, com transições de status auditadas e controle de cobertura simultânea.
          </p>
        </div>
      </div>

      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-3 border-b border-slate-800 pb-3">
          <Settings className="w-5 h-5 text-indigo-400" />
          <h4 className="text-base font-bold text-white">Parâmetros Ativos (Regra Global)</h4>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 text-xs">
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
            <div className="text-slate-400">Direito Anual</div>
            <div className="text-lg font-black text-white">{policy.daysPerCycle} dias</div>
          </div>
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
            <div className="text-slate-400">Prazo Concessivo</div>
            <div className="text-lg font-black text-white">{policy.concessiveDeadlineDays} dias</div>
          </div>
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
            <div className="text-slate-400">Duração Mínima / Máxima</div>
            <div className="text-lg font-black text-white">{policy.minDuration}d – {policy.maxDuration}d</div>
          </div>
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
            <div className="text-slate-400">Fracionamentos / Ano</div>
            <div className="text-lg font-black text-white">Até {policy.maxFractions}x (mín. {policy.minDaysPerFraction}d)</div>
          </div>
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
            <div className="text-slate-400">Antecedência Recomendada</div>
            <div className="text-lg font-black text-white">{policy.minAdvanceNoticeDays} dias</div>
          </div>
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
            <div className="text-slate-400">Intervalo Entre Períodos</div>
            <div className="text-lg font-black text-white">{policy.minIntervalBetweenPeriodsDays} dias</div>
          </div>
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
            <div className="text-slate-400">Início às Sextas-feiras</div>
            <div className="text-lg font-black text-white">{policy.allowStartFriday ? 'Permitido' : 'Bloqueado'}</div>
          </div>
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
            <div className="text-slate-400">Início em Fins de Semana</div>
            <div className="text-lg font-black text-white">{policy.allowStartWeekend ? 'Permitido' : 'Bloqueado'}</div>
          </div>
        </div>
      </div>

      {teamPolicies.length > 0 && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4">
          <h4 className="text-base font-bold text-white">Regras Específicas por Equipe ({teamPolicies.length})</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {teamPolicies.map(tp => {
              const team = teams.find(t => t.id === tp.teamId);
              return (
                <div key={tp.id} className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-1">
                  <div className="font-bold text-white">{team?.name || tp.teamId}</div>
                  <div className="text-slate-400">
                    Vigência: {formatDate(tp.effectiveFrom || '')} • Duração: {tp.minDuration}–{tp.maxDuration}d • Antecedência: {tp.minAdvanceNoticeDays}d • Sextas: {tp.allowStartFriday ? 'Permitido' : 'Bloqueado'}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

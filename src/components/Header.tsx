import React from 'react';
import { useApp } from '../context/AppContext';
import { ShieldCheck, UserCheck, User, RotateCcw, Plus, Sparkles } from 'lucide-react';

interface HeaderProps {
  onOpenNewVacationModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenNewVacationModal }) => {
  const { 
    role, 
    setRole, 
    resetToDefaultSeed, 
    teams, 
    collaborators, 
    activeManagerTeamId, 
    setActiveManagerTeamId, 
    activeEmployeeId, 
    setActiveEmployeeId 
  } = useApp();

  return (
    <header className="h-20 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 px-8 flex items-center justify-between sticky top-0 z-10">
      <div>
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-bold text-white tracking-tight">Controle de Férias Configurável</h2>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/15 text-indigo-400 border border-indigo-500/30 flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            RBAC + Parametrizável
          </span>
        </div>
        <p className="text-xs text-slate-400">Modelo relacional CLT e matriz de transições de status</p>
      </div>

      <div className="flex items-center gap-4">
        {/* Role Simulator */}
        <div className="flex items-center bg-slate-950 border border-slate-800 rounded-xl p-1 gap-1">
          <button
            onClick={() => setRole('admin')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              role === 'admin' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Admin
          </button>
          <button
            onClick={() => setRole('manager')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              role === 'manager' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            Gestor
          </button>
          <button
            onClick={() => setRole('employee')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              role === 'employee' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            Colaborador
          </button>
        </div>

        {/* Scope selector depending on role */}
        {role === 'manager' && (
          <select
            value={activeManagerTeamId}
            onChange={(e) => setActiveManagerTeamId(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-medium"
            title="Escopo de Equipe do Gestor"
          >
            {teams.map(t => (
              <option key={t.id} value={t.id}>Equipe: {t.name}</option>
            ))}
          </select>
        )}

        {role === 'employee' && (
          <select
            value={activeEmployeeId}
            onChange={(e) => setActiveEmployeeId(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-medium"
            title="Escopo de Colaborador"
          >
            {collaborators.map(c => (
              <option key={c.id} value={c.id}>Colaborador: {c.name}</option>
            ))}
          </select>
        )}

        {/* Restore Seed */}
        <button
          onClick={resetToDefaultSeed}
          title="Restaurar Dados Iniciais / Seed"
          className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-all border border-slate-700/50 flex items-center gap-2 text-xs font-medium"
        >
          <RotateCcw className="w-4 h-4" />
          <span className="hidden md:inline">Restaurar Seed</span>
        </button>

        {/* New Vacation Button */}
        <button
          onClick={onOpenNewVacationModal}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-emerald-600 text-white text-xs font-semibold shadow-lg shadow-indigo-600/25 hover:from-indigo-500 hover:to-emerald-500 transition-all transform active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Lançar Férias</span>
        </button>
      </div>
    </header>
  );
};

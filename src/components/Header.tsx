import React from 'react';
import { useApp } from '../context/AppContext';
import { ShieldCheck, UserCheck, User, RotateCcw, Plus, Sparkles, Menu } from 'lucide-react';

interface HeaderProps {
  onOpenNewVacationModal: () => void;
  onOpenMobileMenu: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenNewVacationModal, onOpenMobileMenu }) => {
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
    <header className="bg-slate-900/80 backdrop-blur-md border-b border-slate-800 px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-10">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Abrir menu de navegação"
          className="lg:hidden p-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 hover:text-white shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base sm:text-xl font-bold text-white tracking-tight truncate">
              Controle de Férias
            </h2>
            <span className="hidden sm:inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/15 text-indigo-400 border border-indigo-500/30 items-center gap-1 shrink-0">
              <Sparkles className="w-3 h-3" />
              RBAC + Parametrizável
            </span>
          </div>
          <p className="text-xs text-slate-400 hidden sm:block">
            Modelo relacional CLT e matriz de transições de status
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full sm:w-auto justify-between sm:justify-end">
        {/* Role Simulator */}
        <div className="flex items-center bg-slate-950 border border-slate-800 rounded-xl p-1 gap-1" role="group" aria-label="Seletor de papel">
          <button
            type="button"
            onClick={() => setRole('admin')}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              role === 'admin' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Admin</span>
          </button>
          <button
            type="button"
            onClick={() => setRole('manager')}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              role === 'manager' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>Gestor</span>
          </button>
          <button
            type="button"
            onClick={() => setRole('employee')}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              role === 'employee' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Colaborador</span>
          </button>
        </div>

        {/* Scope selector depending on role */}
        {role === 'manager' && (
          <select
            value={activeManagerTeamId}
            onChange={(e) => setActiveManagerTeamId(e.target.value)}
            aria-label="Selecionar equipe do gestor"
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-medium max-w-[200px]"
          >
            {teams.filter(t => t.active).length === 0 ? (
              <option value="">Nenhuma equipe cadastrada</option>
            ) : (
              teams.filter(t => t.active).map(t => (
                <option key={t.id} value={t.id}>Equipe: {t.name}</option>
              ))
            )}
          </select>
        )}

        {role === 'employee' && (
          <select
            value={activeEmployeeId}
            onChange={(e) => setActiveEmployeeId(e.target.value)}
            aria-label="Selecionar colaborador ativo"
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-medium max-w-[220px]"
          >
            {collaborators.filter(c => c.active).length === 0 ? (
              <option value="">Nenhum colaborador cadastrado</option>
            ) : (
              collaborators.filter(c => c.active).map(c => (
                <option key={c.id} value={c.id}>Colaborador: {c.name}</option>
              ))
            )}
          </select>
        )}

        <div className="flex items-center gap-2">
          {/* Reset to clean CLT defaults */}
          <button
            type="button"
            onClick={resetToDefaultSeed}
            title="Limpar dados e restaurar padrões CLT"
            aria-label="Limpar dados e restaurar padrões CLT"
            className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-all border border-slate-700/50 flex items-center gap-2 text-xs font-medium"
          >
            <RotateCcw className="w-4 h-4" />
            <span className="hidden xl:inline">Limpar Dados</span>
          </button>

          {/* New Vacation Button */}
          <button
            type="button"
            onClick={onOpenNewVacationModal}
            className="flex items-center gap-1.5 px-3.5 sm:px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-emerald-600 text-white text-xs font-semibold shadow-lg shadow-indigo-600/25 hover:from-indigo-500 hover:to-emerald-500 transition-all active:scale-95 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Lançar Férias</span>
          </button>
        </div>
      </div>
    </header>
  );
};

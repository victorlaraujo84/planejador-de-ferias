import React from 'react';
import { 
  FileSpreadsheet, 
  Send, 
  Settings, 
  BookOpen, 
  Palmtree 
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const { role } = useApp();

  const navItems = [
    { id: 'controle', label: 'Controle de Férias', icon: FileSpreadsheet, roles: ['admin', 'manager', 'employee'] },
    { id: 'lancamentos', label: 'Lançamento de Férias', icon: Send, roles: ['admin', 'manager', 'employee'] },
    { id: 'config', label: 'Configurações & Matriz', icon: Settings, roles: ['admin', 'manager'] }, // Manager has read-only or scoped access
    { id: 'instrucoes', label: 'Instruções & Regras CLT', icon: BookOpen, roles: ['admin', 'manager', 'employee'] }
  ];

  const filteredNav = navItems.filter(item => item.roles.includes(role));

  return (
    <aside className="w-64 bg-slate-950 border-r border-slate-800 flex flex-col h-screen sticky top-0 z-20">
      <div className="p-6 border-b border-slate-800/80 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-emerald-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
          <Palmtree className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="font-bold text-white text-base tracking-tight">Férias Corporativo</h1>
          <p className="text-xs text-slate-400 font-medium">RBAC & Zero-Hardcode</p>
        </div>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
          Menu Principal
        </div>
        {filteredNav.map(item => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </div>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800/80 bg-slate-900/50">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>Modo: {role.toUpperCase()}</span>
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
        </div>
      </div>
    </aside>
  );
};

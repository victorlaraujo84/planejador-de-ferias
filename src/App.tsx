import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { ControleFeriasView } from './components/ControleFeriasView';
import { LancamentosView } from './components/LancamentosView';
import { AdminConfigView } from './components/AdminConfigView';
import { InstrucoesView } from './components/InstrucoesView';
import { VacationModal } from './components/VacationModal';
import { ToastContainer } from './components/Toast';

export function AppContent() {
  const { role } = useApp();
  const [activeTab, setActiveTab] = useState<string>('controle');
  const [isVacationModalOpen, setIsVacationModalOpen] = useState<boolean>(false);
  const [modalCollabId, setModalCollabId] = useState<string | undefined>(undefined);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  useEffect(() => {
    if (role === 'employee' && activeTab === 'config') {
      setActiveTab('controle');
    }
  }, [role, activeTab]);

  const handleOpenModalForCollab = (collabId: string) => {
    setModalCollabId(collabId);
    setIsVacationModalOpen(true);
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500 selection:text-white">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          onOpenNewVacationModal={() => {
            setModalCollabId(undefined);
            setIsVacationModalOpen(true);
          }}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="flex-1 overflow-y-auto">
          {activeTab === 'controle' && (
            <ControleFeriasView onOpenModalForCollab={handleOpenModalForCollab} />
          )}
          {activeTab === 'lancamentos' && <LancamentosView />}
          {activeTab === 'config' && role !== 'employee' && <AdminConfigView />}
          {activeTab === 'instrucoes' && <InstrucoesView />}
        </main>
      </div>

      <VacationModal 
        isOpen={isVacationModalOpen} 
        onClose={() => setIsVacationModalOpen(false)} 
        defaultCollabId={modalCollabId}
      />

      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}


import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { LandingPage } from './components/LandingPage';
import { Dashboard } from './components/Dashboard';
import { CodePreview } from './components/CodePreview';
import { MOCK_TRANSACTIONS } from './constants';
import { Transaction } from './types';

const App: React.FC = () => {
  const [view, setView] = useState<'portal' | 'dashboard' | 'code'>('portal');
  const [transactions, setTransactions] = useState<Transaction[]>(MOCK_TRANSACTIONS);

  const handleNewTransaction = (tx: Transaction) => {
    setTransactions(prev => [tx, ...prev]);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar currentView={view} onViewChange={setView} />
      
      <main className="flex-grow container mx-auto px-4 py-8">
        {view === 'portal' && <LandingPage onTransactionComplete={handleNewTransaction} />}
        {view === 'dashboard' && <Dashboard transactions={transactions} />}
        {view === 'code' && <CodePreview />}
      </main>

      <footer className="bg-white border-t py-6 text-center text-slate-500 text-sm">
        <p>&copy; {new Date().getFullYear()} M-Wifi Hotspot Billing System. Built for Kenya Fintech Market.</p>
      </footer>
    </div>
  );
};

export default App;

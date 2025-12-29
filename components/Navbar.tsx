
import React from 'react';

interface NavbarProps {
  currentView: string;
  onViewChange: (view: 'portal' | 'dashboard' | 'code') => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentView, onViewChange }) => {
  return (
    <nav className="bg-white border-b sticky top-0 z-50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold">M</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-800">M-Wifi</h1>
        </div>
        
        <div className="flex items-center space-x-1">
          <button 
            onClick={() => onViewChange('portal')}
            className={`px-4 py-2 rounded-md transition-colors ${currentView === 'portal' ? 'bg-slate-100 text-slate-900 font-medium' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            Portal
          </button>
          <button 
            onClick={() => onViewChange('dashboard')}
            className={`px-4 py-2 rounded-md transition-colors ${currentView === 'dashboard' ? 'bg-slate-100 text-slate-900 font-medium' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            Admin
          </button>
          <button 
            onClick={() => onViewChange('code')}
            className={`px-4 py-2 rounded-md transition-colors ${currentView === 'code' ? 'bg-slate-100 text-slate-900 font-medium' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            Architecture
          </button>
        </div>
      </div>
    </nav>
  );
};

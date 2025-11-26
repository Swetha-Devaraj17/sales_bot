import React from 'react';
import { ViewState } from '../types';
import { Phone, LayoutDashboard, ShoppingBag, Mic, User, LogOut } from 'lucide-react';
import { AuthService } from '../services/auth';

interface NavbarProps {
  currentView: ViewState;
  setView: (view: ViewState) => void;
  onLogout: () => void;
  userEmail: string;
}

export const Navbar: React.FC<NavbarProps> = ({ currentView, setView, onLogout, userEmail }) => {
  const navItems = [
    { id: ViewState.DASHBOARD, label: 'Overview', icon: LayoutDashboard },
    { id: ViewState.NEGOTIATOR, label: 'Live Agent', icon: Phone },
    { id: ViewState.ORDERS, label: 'Orders', icon: ShoppingBag },
    { id: ViewState.PROFILE, label: 'Profile', icon: User },
  ];

  return (
    <div className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col h-screen fixed left-0 top-0 z-20">
      <div className="p-6 flex items-center gap-3">
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
          <Mic className="text-white w-5 h-5" />
        </div>
        <h1 className="text-xl font-bold text-white tracking-tight">SalesBot AI</h1>
      </div>
      
      <div className="px-6 pb-4">
         <p className="text-xs text-slate-500 uppercase font-semibold tracking-wider">Logged in as</p>
         <p className="text-sm text-slate-300 truncate">{userEmail}</p>
      </div>

      <nav className="flex-1 px-4 space-y-2">
        {navItems.map((item) => {
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setView(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                isActive 
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <button 
          onClick={onLogout}
          className="w-full flex items-center gap-2 text-slate-400 hover:text-red-400 hover:bg-slate-800 p-3 rounded-xl transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
};
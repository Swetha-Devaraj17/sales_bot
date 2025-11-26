import React from 'react';
import { ViewState, Theme } from '../types';
import { Phone, LayoutDashboard, ShoppingBag, Mic, User, LogOut, Sun, Moon, ShieldAlert } from 'lucide-react';
import { AuthService } from '../services/auth';

interface NavbarProps {
  currentView: ViewState;
  setView: (view: ViewState) => void;
  onLogout: () => void;
  userEmail: string;
  theme: Theme;
  toggleTheme: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentView, setView, onLogout, userEmail, theme, toggleTheme }) => {
  const isAdmin = AuthService.getCurrentUser()?.role === 'admin';

  const navItems = [
    { id: ViewState.DASHBOARD, label: 'Overview', icon: LayoutDashboard },
    { id: ViewState.NEGOTIATOR, label: 'Live Agent', icon: Phone },
    { id: ViewState.ORDERS, label: 'Orders', icon: ShoppingBag },
    { id: ViewState.PROFILE, label: 'Profile', icon: User },
  ];

  return (
    <div className="w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col h-screen fixed left-0 top-0 z-20 transition-colors duration-300">
      <div className="p-6 flex items-center gap-3">
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/30">
          <Mic className="text-white w-5 h-5" />
        </div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">SalesBot AI</h1>
      </div>
      
      <div className="px-6 pb-4">
         <p className="text-xs text-slate-500 uppercase font-semibold tracking-wider">Logged in as</p>
         <p className="text-sm text-slate-700 dark:text-slate-300 truncate font-medium">{userEmail}</p>
         {isAdmin && <span className="text-xs text-red-500 font-bold bg-red-100 dark:bg-red-900/30 px-2 py-0.5 rounded mt-1 inline-block">ADMIN</span>}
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
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30' 
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </button>
          );
        })}

        {isAdmin && (
           <button
              onClick={() => setView(ViewState.ADMIN_DASHBOARD)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 mt-6 ${
                currentView === ViewState.ADMIN_DASHBOARD 
                   ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/30' 
                   : 'text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/20'
              }`}
            >
              <ShieldAlert className="w-5 h-5" />
              <span className="font-bold">Admin Panel</span>
            </button>
        )}
      </nav>

      <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
        <button
          onClick={toggleTheme}
          className="w-full flex items-center gap-2 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 p-3 rounded-xl transition-colors"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
        </button>

        <button 
          onClick={onLogout}
          className="w-full flex items-center gap-2 text-slate-600 dark:text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 p-3 rounded-xl transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
};
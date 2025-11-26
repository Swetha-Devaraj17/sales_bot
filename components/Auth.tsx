import React, { useState } from 'react';
import { AuthService } from '../services/auth';
import { Mic, UserPlus, LogIn, ShieldCheck } from 'lucide-react';

interface AuthProps {
  onLoginSuccess: () => void;
}

export const Auth: React.FC<AuthProps> = ({ onLoginSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [isAdminLogin, setIsAdminLogin] = useState(false);
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  // Additional fields for registration
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('Email is required');
      return;
    }

    try {
      if (isLogin) {
        const success = AuthService.login(email, isAdminLogin);
        if (success) {
          onLoginSuccess();
        } else {
          setError(isAdminLogin ? 'Invalid Admin credentials' : 'User not found. Please sign up.');
        }
      } else {
        AuthService.register(email, { fullName: name, phoneNumber: phone });
        onLoginSuccess();
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="bg-slate-800 border border-slate-700 p-8 rounded-2xl shadow-2xl w-full max-w-md relative overflow-hidden">
        {/* Decorative BG */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-emerald-500"></div>

        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-blue-900/50">
            <Mic className="text-white w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold text-white">SalesBot AI</h1>
          <p className="text-slate-400">Conversational Commerce Platform</p>
        </div>

        {!isAdminLogin && (
          <div className="flex gap-2 bg-slate-900 p-1 rounded-xl mb-6">
            <button 
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${isLogin ? 'bg-slate-700 text-white shadow' : 'text-slate-400 hover:text-white'}`}
              onClick={() => { setIsLogin(true); setError(''); }}
            >
              Login
            </button>
            <button 
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${!isLogin ? 'bg-slate-700 text-white shadow' : 'text-slate-400 hover:text-white'}`}
              onClick={() => { setIsLogin(false); setError(''); }}
            >
              Sign Up
            </button>
          </div>
        )}

        {isAdminLogin && (
          <div className="mb-6 text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-purple-500/20 text-purple-300 rounded-full text-sm font-medium border border-purple-500/30">
               <ShieldCheck className="w-4 h-4" /> Admin Portal Access
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-slate-400 text-sm mb-1">Email Address</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition-colors"
              placeholder={isAdminLogin ? "admin@salesbot.com" : "you@company.com"}
            />
          </div>

          {!isLogin && !isAdminLogin && (
            <>
              <div>
                <label className="block text-slate-400 text-sm mb-1">Full Name</label>
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="John Doe"
                />
              </div>
              <div>
                <label className="block text-slate-400 text-sm mb-1">Phone Number (Optional)</label>
                <input 
                  type="tel" 
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="+91 98765 43210"
                />
              </div>
            </>
          )}

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-2 rounded-lg text-sm">
              {error}
            </div>
          )}

          <button 
            type="submit"
            className={`w-full text-white font-bold py-3 rounded-xl shadow-lg flex items-center justify-center gap-2 transition-all transform hover:scale-[1.02] ${
              isAdminLogin 
              ? 'bg-purple-600 hover:bg-purple-500 shadow-purple-900/20' 
              : 'bg-blue-600 hover:bg-blue-500 shadow-blue-900/20'
            }`}
          >
            {isLogin ? <LogIn className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
            {isLogin ? (isAdminLogin ? 'Admin Login' : 'Sign In') : 'Create Account'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button 
            onClick={() => { setIsAdminLogin(!isAdminLogin); setIsLogin(true); setEmail(''); setError(''); }}
            className="text-xs text-slate-500 hover:text-slate-300 transition-colors"
          >
            {isAdminLogin ? 'Back to User Login' : 'Admin Login'}
          </button>
        </div>
      </div>
    </div>
  );
};
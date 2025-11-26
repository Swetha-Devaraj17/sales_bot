import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { OrderList } from './components/OrderList';
import { LiveNegotiator } from './components/LiveNegotiator';
import { Profile } from './components/Profile';
import { OrderForm } from './components/OrderForm';
import { Auth } from './components/Auth';
import { AdminDashboard } from './components/AdminDashboard';
import { ViewState, Order, Theme, VoiceSettings } from './types';
import { MockDB, PRODUCTS } from './services/mockDb';
import { AuthService } from './services/auth';
import { IndianRupee, Package, TrendingUp } from 'lucide-react';

const App: React.FC = () => {
  const [currentView, setView] = useState<ViewState>(ViewState.AUTH);
  const [orders, setOrders] = useState<Order[]>([]);
  const [draftOrder, setDraftOrder] = useState<any>(null);
  const [user, setUser] = useState<any>(null);
  
  // Theme State
  const [theme, setTheme] = useState<Theme>('dark');
  
  // Preference State
  const [voiceSettings, setVoiceSettings] = useState<VoiceSettings>({ name: 'Kore', speed: 'normal' });

  useEffect(() => {
    // Initialize Theme
    document.documentElement.classList.add('dark');
    
    // Check auth status
    const loggedInUser = AuthService.getCurrentUser();
    if (loggedInUser) {
      setUser(loggedInUser);
      setView(ViewState.DASHBOARD);
      setOrders(MockDB.getOrders()); 
    } else {
      setView(ViewState.AUTH);
    }
  }, []);

  const toggleTheme = () => {
    setTheme(prev => {
      const newTheme = prev === 'dark' ? 'light' : 'dark';
      if (newTheme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      return newTheme;
    });
  };

  const handleLoginSuccess = () => {
    const loggedInUser = AuthService.getCurrentUser();
    setUser(loggedInUser);
    setView(ViewState.DASHBOARD);
    setOrders(MockDB.getOrders());
  };

  const handleLogout = () => {
    AuthService.logout();
    setUser(null);
    setView(ViewState.AUTH);
  };

  const handleDraftCreated = (draft: any) => {
    setDraftOrder(draft);
    setView(ViewState.ORDER_FORM);
  };

  const handleOrderConfirmed = (newOrder: Order) => {
    setOrders(prev => [newOrder, ...prev]);
    setView(ViewState.ORDERS);
    setDraftOrder(null);
  };

  // Dashboard Overview Component
  const Dashboard = () => {
    const totalRevenue = orders.reduce((acc, curr) => acc + curr.finalPrice, 0);
    const totalItems = orders.reduce((acc, curr) => acc + curr.quantity, 0);
    
    return (
      <div className="p-8 space-y-8 bg-slate-50 dark:bg-slate-900 min-h-screen transition-colors">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Dashboard Overview</h2>
          <p className="text-slate-500 dark:text-slate-400">Welcome back, {user?.profile?.fullName || user?.email}.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gradient-to-br from-blue-600 to-blue-700 p-6 rounded-2xl shadow-lg shadow-blue-500/20 text-white">
            <div className="flex justify-between items-start mb-4">
              <div className="p-2 bg-white/20 rounded-lg">
                <IndianRupee className="w-6 h-6 text-white" />
              </div>
            </div>
            <h3 className="text-4xl font-bold mb-1">₹{totalRevenue.toLocaleString()}</h3>
            <p className="text-blue-100">Total Purchase Value</p>
          </div>

          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-6 rounded-2xl text-slate-900 dark:text-white shadow-sm">
            <div className="flex justify-between items-start mb-4">
              <div className="p-2 bg-emerald-100 dark:bg-emerald-500/20 rounded-lg">
                <Package className="w-6 h-6 text-emerald-500" />
              </div>
            </div>
            <h3 className="text-4xl font-bold mb-1">{totalItems}</h3>
            <p className="text-slate-500 dark:text-slate-400">Items Purchased</p>
          </div>

          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-6 rounded-2xl text-slate-900 dark:text-white shadow-sm">
            <div className="flex justify-between items-start mb-4">
              <div className="p-2 bg-purple-100 dark:bg-purple-500/20 rounded-lg">
                <TrendingUp className="w-6 h-6 text-purple-500" />
              </div>
            </div>
            <h3 className="text-4xl font-bold mb-1">{orders.length}</h3>
            <p className="text-slate-500 dark:text-slate-400">Total Orders</p>
          </div>
        </div>

        {/* Available Products Table */}
        <div className="bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 shadow-sm">
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Available Products for Negotiation</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 text-sm">
                  <th className="pb-3 pl-2">Product</th>
                  <th className="pb-3">Base Price</th>
                  <th className="pb-3">Target Price</th>
                  <th className="pb-3">Stock</th>
                </tr>
              </thead>
              <tbody className="text-slate-700 dark:text-slate-300">
                {PRODUCTS.map(p => (
                  <tr key={p.id} className="border-b border-slate-200 dark:border-slate-700/50 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                    <td className="py-3 pl-2 font-medium">{p.name}</td>
                    <td className="py-3 text-red-500 dark:text-red-400 font-mono">₹{p.basePrice.toLocaleString()}</td>
                    <td className="py-3 text-emerald-500 dark:text-emerald-400 font-mono">₹{p.targetPrice.toLocaleString()}</td>
                    <td className="py-3">{p.stock} units</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  if (currentView === ViewState.AUTH) {
    return <Auth onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="flex bg-slate-50 dark:bg-slate-900 min-h-screen transition-colors">
      <Navbar 
        currentView={currentView} 
        setView={setView} 
        onLogout={handleLogout}
        userEmail={user?.email || ''} 
        theme={theme}
        toggleTheme={toggleTheme}
      />
      
      <main className="flex-1 ml-64">
        {currentView === ViewState.DASHBOARD && <Dashboard />}
        {currentView === ViewState.ADMIN_DASHBOARD && <AdminDashboard />}
        {currentView === ViewState.NEGOTIATOR && (
          <LiveNegotiator 
            onDraftCreated={handleDraftCreated} 
            initialVoiceSettings={voiceSettings}
          />
        )}
        {currentView === ViewState.ORDER_FORM && draftOrder && (
          <OrderForm 
            draftDetails={draftOrder} 
            onConfirm={handleOrderConfirmed} 
            onCancel={() => setView(ViewState.NEGOTIATOR)}
          />
        )}
        {currentView === ViewState.ORDERS && <OrderList orders={orders} />}
        {currentView === ViewState.PROFILE && <Profile />}
      </main>
    </div>
  );
};

export default App;
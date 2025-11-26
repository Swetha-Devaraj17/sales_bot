import React, { useState, useMemo } from 'react';
import { MockDB, PRODUCTS } from '../services/mockDb';
import { AuthService } from '../services/auth';
import { TimeRange, ChartDataPoint } from '../types';
import { TrendingUp, TrendingDown, DollarSign, Package, Users, ShoppingCart } from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const [timeRange, setTimeRange] = useState<TimeRange>('month');
  
  const stats = useMemo(() => MockDB.getChartData(timeRange), [timeRange]);
  const orders = MockDB.getAllOrders();
  const users = AuthService.getUsers();

  const totalSales = stats.reduce((acc, curr) => acc + curr.sales, 0);
  const totalProfit = stats.reduce((acc, curr) => acc + curr.profit, 0);
  const totalLoss = stats.reduce((acc, curr) => acc + curr.loss, 0);

  // Helper for simple bar charts
  const maxVal = Math.max(...stats.map(s => s.sales));

  return (
    <div className="p-8 space-y-8 bg-slate-50 dark:bg-slate-900 min-h-screen text-slate-900 dark:text-white transition-colors">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold">Admin Dashboard</h2>
          <p className="text-slate-500 dark:text-slate-400">Business Intelligence & Management</p>
        </div>
        <div className="flex bg-slate-200 dark:bg-slate-800 p-1 rounded-lg">
          {(['week', 'month', 'year'] as TimeRange[]).map((r) => (
            <button
              key={r}
              onClick={() => setTimeRange(r)}
              className={`px-4 py-2 rounded-md text-sm font-medium capitalize transition-all ${
                timeRange === r 
                  ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm' 
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
          <div className="flex justify-between mb-4">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <DollarSign className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <span className="text-green-500 flex items-center text-sm font-medium">
              <TrendingUp className="w-4 h-4 mr-1" /> +12%
            </span>
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-sm">Total Sales</p>
          <h3 className="text-2xl font-bold">₹{totalSales.toLocaleString()}</h3>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
           <div className="flex justify-between mb-4">
            <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg">
              <TrendingUp className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            </div>
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-sm">Net Profit</p>
          <h3 className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">₹{totalProfit.toLocaleString()}</h3>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
           <div className="flex justify-between mb-4">
            <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-lg">
              <TrendingDown className="w-6 h-6 text-red-600 dark:text-red-400" />
            </div>
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-sm">Loss / Refunds</p>
          <h3 className="text-2xl font-bold text-red-500">₹{totalLoss.toLocaleString()}</h3>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
           <div className="flex justify-between mb-4">
            <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
              <Users className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-sm">Total Customers</p>
          <h3 className="text-2xl font-bold">{users.length}</h3>
        </div>
      </div>

      {/* Chart Section */}
      <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
        <h3 className="text-xl font-bold mb-6">Financial Overview</h3>
        <div className="h-64 flex items-end justify-between gap-2">
          {stats.map((d, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-2 group relative">
              <div className="w-full flex gap-1 items-end justify-center h-full">
                <div 
                  style={{ height: `${(d.sales / maxVal) * 100}%` }} 
                  className="w-2 bg-blue-500 rounded-t-sm transition-all duration-500 hover:bg-blue-400"
                ></div>
                <div 
                  style={{ height: `${(d.profit / maxVal) * 100}%` }} 
                  className="w-2 bg-emerald-500 rounded-t-sm transition-all duration-500 hover:bg-emerald-400"
                ></div>
                 <div 
                  style={{ height: `${(d.loss / maxVal) * 100}%` }} 
                  className="w-2 bg-red-500 rounded-t-sm transition-all duration-500 hover:bg-red-400"
                ></div>
              </div>
              <span className="text-xs text-slate-400 -rotate-45 origin-left mt-2 truncate w-full text-center">{d.label}</span>
              
              {/* Tooltip */}
              <div className="absolute bottom-full mb-2 hidden group-hover:block bg-slate-900 text-white text-xs p-2 rounded z-10 whitespace-nowrap">
                Sales: ₹{d.sales.toLocaleString()}<br/>
                Profit: ₹{d.profit.toLocaleString()}<br/>
                Loss: ₹{d.loss.toLocaleString()}
              </div>
            </div>
          ))}
        </div>
        <div className="flex justify-center gap-6 mt-8 text-sm">
          <div className="flex items-center gap-2"><div className="w-3 h-3 bg-blue-500 rounded-full"/> Sales</div>
          <div className="flex items-center gap-2"><div className="w-3 h-3 bg-emerald-500 rounded-full"/> Profit</div>
          <div className="flex items-center gap-2"><div className="w-3 h-3 bg-red-500 rounded-full"/> Loss</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Inventory Table */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
          <div className="p-6 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
            <h3 className="font-bold flex items-center gap-2">
              <Package className="w-5 h-5 text-blue-500" /> Inventory Status
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-6 py-3">Product</th>
                  <th className="px-6 py-3">Base Price</th>
                  <th className="px-6 py-3">Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                {PRODUCTS.map(p => (
                  <tr key={p.id}>
                    <td className="px-6 py-4 font-medium">{p.name}</td>
                    <td className="px-6 py-4">₹{p.basePrice.toLocaleString()}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded text-xs ${p.stock < 20 ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400' : 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400'}`}>
                        {p.stock} units
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Customer List */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
          <div className="p-6 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
             <h3 className="font-bold flex items-center gap-2">
              <Users className="w-5 h-5 text-purple-500" /> Registered Clients
            </h3>
          </div>
          <div className="overflow-x-auto">
             <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-6 py-3">Email</th>
                  <th className="px-6 py-3">Joined</th>
                  <th className="px-6 py-3">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                {users.map(u => (
                  <tr key={u.id}>
                    <td className="px-6 py-4 font-medium">{u.email}</td>
                    <td className="px-6 py-4 text-slate-500">{new Date(u.joinedAt).toLocaleDateString()}</td>
                    <td className="px-6 py-4">
                       <span className="capitalize px-2 py-1 bg-slate-100 dark:bg-slate-700 rounded text-xs">{u.role}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
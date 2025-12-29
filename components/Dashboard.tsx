
import React from 'react';
import { Transaction } from '../types';

interface DashboardProps {
  transactions: Transaction[];
}

export const Dashboard: React.FC<DashboardProps> = ({ transactions }) => {
  const routerInfo = {
    model: 'RB750Gr3 (hEX)',
    activeUsers: 42 + (transactions.filter(t => t.status === 'SUCCESS').length),
    cpu: '14%',
    uptime: '12d 4h 22m',
    voltage: '24.1V'
  };

  const totalRevenue = transactions
    .filter(t => t.status === 'SUCCESS')
    .reduce((acc, t) => acc + t.amount, 0);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-slate-900">Admin Overview</h2>
          <p className="text-slate-500">Real-time M-Wifi network and billing performance.</p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2 px-3 py-1.5 bg-green-100 text-green-700 rounded-full text-sm font-medium">
            <span className="w-2 h-2 bg-green-600 rounded-full animate-pulse"></span>
            <span>Router Connected</span>
          </div>
          <button className="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800 transition-colors">
            Reboot Router
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Revenue" value={`KES ${totalRevenue.toLocaleString()}`} change="+12%" subtitle="This Month" />
        <StatCard title="Active Users" value={routerInfo.activeUsers.toString()} change="+5" subtitle="Connected Now" />
        <StatCard title="CPU Load" value={routerInfo.cpu} change="Healthy" subtitle="System Load" />
        <StatCard title="Success Rate" value={`${((transactions.filter(t => t.status === 'SUCCESS').length / (transactions.length || 1)) * 100).toFixed(1)}%`} change="+2.1%" subtitle="STK Completions" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b flex items-center justify-between">
            <h3 className="font-bold text-slate-800">Recent Transactions</h3>
            <button className="text-sm text-green-600 font-medium hover:underline">View All</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-3">Customer</th>
                  <th className="px-6 py-3">Amount</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Receipt</th>
                  <th className="px-6 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-slate-900">{tx.phone_number}</div>
                      <div className="text-xs text-slate-500 uppercase">{tx.mac_address}</div>
                    </td>
                    <td className="px-6 py-4 text-sm font-bold text-slate-700">KES {tx.amount}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                        tx.status === 'SUCCESS' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                      }`}>
                        {tx.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm font-mono text-slate-500">{tx.mpesa_receipt || '---'}</td>
                    <td className="px-6 py-4 text-sm text-slate-500">{new Date(tx.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-6">
          <h3 className="font-bold text-slate-800">Router Health</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-500">Model</span>
              <span className="font-medium text-slate-900">{routerInfo.model}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-500">Firmware</span>
              <span className="font-medium text-slate-900">v7.12.1</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-500">Uptime</span>
              <span className="font-medium text-slate-900">{routerInfo.uptime}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-500">Voltage</span>
              <span className="font-medium text-slate-900">{routerInfo.voltage}</span>
            </div>
          </div>
          
          <div className="pt-6 border-t">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Traffic Usage (24h)</h4>
            <div className="h-32 w-full bg-slate-50 rounded-lg flex items-end justify-between px-2 pb-2 gap-1">
              {[40, 60, 30, 80, 50, 90, 70, 45, 65, 85].map((h, i) => (
                <div key={i} className="w-full bg-green-500/30 rounded-t-sm hover:bg-green-500 transition-colors cursor-help" style={{ height: `${h}%` }}></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard: React.FC<{ title: string; value: string; change: string; subtitle: string }> = ({ title, value, change, subtitle }) => (
  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
    <div className="text-sm font-medium text-slate-500 mb-1">{title}</div>
    <div className="text-2xl font-bold text-slate-900 mb-2">{value}</div>
    <div className="flex items-center space-x-2">
      <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded">{change}</span>
      <span className="text-xs text-slate-400">{subtitle}</span>
    </div>
  </div>
);

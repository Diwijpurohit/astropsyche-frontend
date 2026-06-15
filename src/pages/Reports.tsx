import React, { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  LineChart, Line, PieChart, Pie, Cell, ResponsiveContainer, AreaChart, Area
} from 'recharts';
import { BarChart2, TrendingUp, Users, Calendar, Download, RefreshCw } from 'lucide-react';
import api from '../lib/api';
import toast from 'react-hot-toast';

const COLORS = ['#8b5cf6', '#06b6d4', '#f59e0b', '#10b981', '#ec4899', '#f97316'];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#1e1040] border border-purple-700/50 rounded-lg p-3 shadow-xl">
        <p className="text-purple-300 text-sm font-medium mb-1">{label}</p>
        {payload.map((p: any, i: number) => (
          <p key={i} style={{ color: p.color }} className="text-sm">
            {p.name}: {p.name.includes('₹') || p.name.toLowerCase().includes('amount') || p.name.toLowerCase().includes('paid') || p.name.toLowerCase().includes('pending')
              ? `₹${Number(p.value).toLocaleString('en-IN')}`
              : p.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function Reports() {
  const [monthlyData, setMonthlyData] = useState<any[]>([]);
  const [clientData, setClientData] = useState<any[]>([]);
  const [appointmentTypes, setAppointmentTypes] = useState<any[]>([]);
  const [paymentStatus, setPaymentStatus] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState({ totalRevenue: 0, totalClients: 0, totalAppointments: 0, avgRevenue: 0 });

  const fetchReportData = async () => {
    setLoading(true);
    try {
      const [paymentsRes, clientsRes, appointmentsRes, summaryRes] = await Promise.all([
        api.get('/payments/reports/monthly'),
        api.get('/clients?limit=100'),
        api.get('/appointments'),
        api.get('/payments/summary'),
      ]);

      // Monthly income data (last 6 months, reversed to chronological order)
      const monthlyRaw = (paymentsRes.data || []).reverse().slice(-6);
      const monthly = monthlyRaw.map((m: any) => ({
        month: m.month ? m.month.replace('-', '/') : 'N/A',
        'Paid (₹)': Math.round(m.paid || 0),
        'Pending (₹)': Math.round(m.pending || 0),
        Invoices: m.total_invoices || 0,
      }));
      setMonthlyData(monthly);

      // Client growth - mock data based on actual count
      const total = clientsRes.data.total || 0;
      const now = new Date();
      const growth = Array.from({ length: 6 }).map((_, i) => {
        const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
        return {
          month: d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' }),
          Clients: Math.max(1, Math.round(total * (0.4 + (i * 0.12)))),
        };
      });
      setClientData(growth);

      // Appointment types
      const appts = appointmentsRes.data || [];
      const typeCount: Record<string, number> = {};
      appts.forEach((a: any) => {
        typeCount[a.type] = (typeCount[a.type] || 0) + 1;
      });
      setAppointmentTypes(
        Object.entries(typeCount).map(([name, value]) => ({ name: name.charAt(0).toUpperCase() + name.slice(1), value }))
      );

      // Status breakdown
      const statusCount: Record<string, number> = {};
      appts.forEach((a: any) => {
        statusCount[a.status] = (statusCount[a.status] || 0) + 1;
      });
      setPaymentStatus(
        Object.entries(statusCount).map(([name, value]) => ({ name: name.charAt(0).toUpperCase() + name.slice(1), value }))
      );

      // Summary
      const s = summaryRes.data;
      setSummary({
        totalRevenue: s?.total_paid || 0,
        totalClients: total,
        totalAppointments: appts.length,
        avgRevenue: total > 0 ? Math.round((s?.total_paid || 0) / total) : 0,
      });
    } catch {
      toast.error('Failed to load report data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchReportData(); }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-purple-600/30 border-t-purple-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-purple-100">Reports & Analytics</h2>
          <p className="text-sm text-purple-500">Business performance overview</p>
        </div>
        <div className="flex gap-2">
          <button onClick={fetchReportData} className="flex items-center gap-2 px-3 py-2 border border-purple-700/50 text-purple-400 text-sm rounded-lg hover:text-purple-200 hover:border-purple-600 transition-colors">
            <RefreshCw size={14} />Refresh
          </button>
          <button onClick={() => toast.success('Export feature coming soon!')} className="flex items-center gap-2 px-3 py-2 border border-purple-700/50 text-purple-400 text-sm rounded-lg hover:text-purple-200 hover:border-purple-600 transition-colors">
            <Download size={14} />Export
          </button>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Revenue', value: `₹${summary.totalRevenue.toLocaleString('en-IN')}`, icon: TrendingUp, color: 'text-green-400', bg: 'bg-green-900/20 border-green-800/20' },
          { label: 'Total Clients', value: summary.totalClients, icon: Users, color: 'text-blue-400', bg: 'bg-blue-900/20 border-blue-800/20' },
          { label: 'Total Appointments', value: summary.totalAppointments, icon: Calendar, color: 'text-purple-400', bg: 'bg-purple-900/20 border-purple-800/20' },
          { label: 'Avg Revenue/Client', value: `₹${summary.avgRevenue.toLocaleString('en-IN')}`, icon: BarChart2, color: 'text-yellow-400', bg: 'bg-yellow-900/20 border-yellow-800/20' },
        ].map((kpi) => (
          <div key={kpi.label} className={`cosmic-card p-4 ${kpi.bg}`}>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs text-purple-500 uppercase tracking-wide">{kpi.label}</p>
              <kpi.icon size={16} className={kpi.color} />
            </div>
            <p className={`text-xl font-bold ${kpi.color}`}>{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* Monthly income chart */}
      <div className="cosmic-card p-5">
        <h3 className="font-medium text-purple-200 mb-4 flex items-center gap-2">
          <BarChart2 size={16} className="text-purple-400" />
          Monthly Income (Last 6 Months)
        </h3>
        {monthlyData.length === 0 ? (
          <div className="h-48 flex items-center justify-center text-purple-500 text-sm">
            No payment data available yet
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={monthlyData} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2d1b69" />
              <XAxis dataKey="month" tick={{ fill: '#a78bfa', fontSize: 12 }} />
              <YAxis tick={{ fill: '#a78bfa', fontSize: 12 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ color: '#a78bfa', fontSize: 12 }} />
              <Bar dataKey="Paid (₹)" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Pending (₹)" fill="#f59e0b" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Client growth */}
        <div className="cosmic-card p-5">
          <h3 className="font-medium text-purple-200 mb-4 flex items-center gap-2">
            <TrendingUp size={16} className="text-blue-400" />
            Client Growth
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={clientData} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
              <defs>
                <linearGradient id="clientGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#2d1b69" />
              <XAxis dataKey="month" tick={{ fill: '#a78bfa', fontSize: 12 }} />
              <YAxis tick={{ fill: '#a78bfa', fontSize: 12 }} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="Clients" stroke="#6366f1" fill="url(#clientGradient)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Appointment types pie */}
        <div className="cosmic-card p-5">
          <h3 className="font-medium text-purple-200 mb-4 flex items-center gap-2">
            <Calendar size={16} className="text-purple-400" />
            Appointment Distribution
          </h3>
          {appointmentTypes.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-purple-500 text-sm">
              No appointment data yet
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <ResponsiveContainer width="60%" height={180}>
                <PieChart>
                  <Pie data={appointmentTypes} cx="50%" cy="50%" innerRadius={45} outerRadius={75} paddingAngle={3} dataKey="value">
                    {appointmentTypes.map((_, i) => (
                      <Cell key={`cell-${i}`} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-2">
                {appointmentTypes.map((item, i) => (
                  <div key={item.name} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: COLORS[i % COLORS.length] }} />
                    <span className="text-sm text-purple-300">{item.name}</span>
                    <span className="text-xs text-purple-500 ml-auto">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Appointment status breakdown */}
        <div className="cosmic-card p-5">
          <h3 className="font-medium text-purple-200 mb-4 flex items-center gap-2">
            <BarChart2 size={16} className="text-yellow-400" />
            Appointment Status Breakdown
          </h3>
          {paymentStatus.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-purple-500 text-sm">
              No data available
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={paymentStatus} layout="vertical" margin={{ top: 5, right: 20, left: 40, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2d1b69" horizontal={false} />
                <XAxis type="number" tick={{ fill: '#a78bfa', fontSize: 12 }} />
                <YAxis type="category" dataKey="name" tick={{ fill: '#a78bfa', fontSize: 12 }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {paymentStatus.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Revenue trend line */}
        <div className="cosmic-card p-5">
          <h3 className="font-medium text-purple-200 mb-4 flex items-center gap-2">
            <TrendingUp size={16} className="text-green-400" />
            Revenue Trend
          </h3>
          {monthlyData.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-purple-500 text-sm">
              No revenue data available
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={monthlyData} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                <defs>
                  <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#2d1b69" />
                <XAxis dataKey="month" tick={{ fill: '#a78bfa', fontSize: 12 }} />
                <YAxis tick={{ fill: '#a78bfa', fontSize: 12 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="Paid (₹)" stroke="#10b981" strokeWidth={2} dot={{ fill: '#10b981', r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users, Calendar, CreditCard, Bell, TrendingUp, Plus,
  FileText, ArrowRight, Clock, CheckCircle, AlertCircle, Star
} from 'lucide-react';
import { format, isToday, isTomorrow } from 'date-fns';
import api from '../lib/api';
import toast from 'react-hot-toast';

interface Stats {
  totalClients: number;
  todayAppointments: number;
  pendingPayments: number;
  dueFollowups: number;
}

interface Client { id: string; name: string; email: string; phone: string; created_at: string; place_of_birth: string; }
interface Appointment { id: string; client_name: string; date: string; time: string; type: string; status: string; title: string; }
interface Payment { id: string; client_name: string; amount: number; status: string; description: string; }
interface FollowUp { id: string; client_name: string; title: string; due_date: string; type: string; status: string; }

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<Stats>({ totalClients: 0, todayAppointments: 0, pendingPayments: 0, dueFollowups: 0 });
  const [recentClients, setRecentClients] = useState<Client[]>([]);
  const [upcomingAppointments, setUpcomingAppointments] = useState<Appointment[]>([]);
  const [pendingPayments, setPendingPayments] = useState<Payment[]>([]);
  const [dueFollowups, setDueFollowups] = useState<FollowUp[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const today = new Date();
      const month = String(today.getMonth() + 1);
      const year = String(today.getFullYear());

      const [clientsRes, appointmentsRes, paymentsRes, followupsRes] = await Promise.all([
        api.get('/clients?limit=5'),
        api.get(`/appointments?month=${month}&year=${year}`),
        api.get('/payments?status=pending'),
        api.get('/followups'),
      ]);

      const clients = clientsRes.data.clients || [];
      const appointments = appointmentsRes.data || [];
      const payments = paymentsRes.data || [];
      const followups = followupsRes.data || [];

      const todayStr = format(today, 'yyyy-MM-dd');
      const todayAppts = appointments.filter((a: Appointment) => a.date === todayStr);
      const upcomingAppts = appointments
        .filter((a: Appointment) => a.date >= todayStr && a.status === 'scheduled')
        .slice(0, 5);

      const pendingAmt = payments.reduce((sum: number, p: Payment) => sum + p.amount, 0);
      const overdueFollowups = followups.filter((f: FollowUp) => f.status === 'pending');

      setStats({
        totalClients: clientsRes.data.total || 0,
        todayAppointments: todayAppts.length,
        pendingPayments: pendingAmt,
        dueFollowups: overdueFollowups.length,
      });

      setRecentClients(clients.slice(0, 5));
      setUpcomingAppointments(upcomingAppts);
      setPendingPayments(payments.slice(0, 4));
      setDueFollowups(overdueFollowups.slice(0, 4));
    } catch (err) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr + 'T00:00:00');
    if (isToday(d)) return 'Today';
    if (isTomorrow(d)) return 'Tomorrow';
    return format(d, 'MMM d');
  };

  const statCards = [
    {
      label: 'Total Clients',
      value: stats.totalClients,
      icon: Users,
      color: 'from-purple-600 to-indigo-600',
      bg: 'bg-purple-900/20',
      border: 'border-purple-700/30',
      trend: '+2 this week',
    },
    {
      label: "Today's Appointments",
      value: stats.todayAppointments,
      icon: Calendar,
      color: 'from-blue-600 to-cyan-600',
      bg: 'bg-blue-900/20',
      border: 'border-blue-700/30',
      trend: 'Scheduled for today',
    },
    {
      label: 'Pending Payments',
      value: `₹${stats.pendingPayments.toLocaleString('en-IN')}`,
      icon: CreditCard,
      color: 'from-yellow-600 to-orange-600',
      bg: 'bg-yellow-900/20',
      border: 'border-yellow-700/30',
      trend: 'Awaiting collection',
    },
    {
      label: 'Due Follow-ups',
      value: stats.dueFollowups,
      icon: Bell,
      color: 'from-pink-600 to-rose-600',
      bg: 'bg-pink-900/20',
      border: 'border-pink-700/30',
      trend: 'Action needed',
    },
  ];

  const quickActions = [
    { label: 'Add Client', icon: Users, to: '/clients', color: 'from-purple-600 to-indigo-600' },
    { label: 'Book Appointment', icon: Calendar, to: '/appointments', color: 'from-blue-600 to-cyan-600' },
    { label: 'Record Consultation', icon: FileText, to: '/consultations', color: 'from-green-600 to-teal-600' },
    { label: 'Add Follow-up', icon: Bell, to: '/followups', color: 'from-pink-600 to-rose-600' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-2 border-purple-600/30 border-t-purple-500 rounded-full animate-spin" />
          <p className="text-purple-400 text-sm">Reading the stars...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 fade-in">
      {/* Welcome banner */}
      <div className="cosmic-card p-5 flex items-center justify-between">
        <div>
          <h2 className="font-cinzel text-xl text-purple-100 flex items-center gap-2">
            <Star size={20} className="text-yellow-400" fill="currentColor" />
            Welcome to Astropsyche
          </h2>
          <p className="text-purple-400 text-sm mt-1">Your celestial practice management dashboard</p>
        </div>
        <button
          onClick={fetchDashboardData}
          className="text-xs text-purple-400 hover:text-purple-200 border border-purple-700/50 px-3 py-1.5 rounded-lg transition-colors"
        >
          Refresh
        </button>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <div key={card.label} className={`cosmic-card p-5 ${card.bg} border ${card.border}`}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-purple-400 text-xs font-medium uppercase tracking-wide">{card.label}</p>
                <p className={`text-2xl font-bold mt-1 bg-gradient-to-r ${card.color} bg-clip-text text-transparent`}>
                  {card.value}
                </p>
                <p className="text-xs text-purple-500 mt-1 flex items-center gap-1">
                  <TrendingUp size={11} />
                  {card.trend}
                </p>
              </div>
              <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${card.color} flex items-center justify-center opacity-80`}>
                <card.icon size={20} className="text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div>
        <h3 className="text-sm font-medium text-purple-300 mb-3 flex items-center gap-2">
          <Plus size={16} />
          Quick Actions
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {quickActions.map((action) => (
            <button
              key={action.label}
              onClick={() => navigate(action.to)}
              className={`p-4 rounded-xl bg-gradient-to-br ${action.color} hover:opacity-90 transition-all duration-200 text-white text-sm font-medium flex flex-col items-center gap-2 shadow-lg hover:shadow-purple-500/20`}
            >
              <action.icon size={22} />
              {action.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent clients */}
        <div className="cosmic-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-purple-200 flex items-center gap-2">
              <Users size={16} className="text-purple-400" />
              Recent Clients
            </h3>
            <button
              onClick={() => navigate('/clients')}
              className="text-xs text-purple-400 hover:text-purple-200 flex items-center gap-1 transition-colors"
            >
              View all <ArrowRight size={12} />
            </button>
          </div>
          <div className="space-y-3">
            {recentClients.length === 0 ? (
              <p className="text-purple-500 text-sm text-center py-4">No clients yet</p>
            ) : (
              recentClients.map((client) => (
                <div
                  key={client.id}
                  onClick={() => navigate(`/clients/${client.id}`)}
                  className="flex items-center gap-3 p-3 rounded-lg bg-purple-900/20 hover:bg-purple-900/40 cursor-pointer transition-colors border border-transparent hover:border-purple-700/30"
                >
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                    {client.name[0].toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-purple-200 truncate">{client.name}</p>
                    <p className="text-xs text-purple-500 truncate">{client.place_of_birth || client.email || client.phone}</p>
                  </div>
                  <span className="text-xs text-purple-600">
                    {format(new Date(client.created_at), 'MMM d')}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Upcoming appointments */}
        <div className="cosmic-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-purple-200 flex items-center gap-2">
              <Calendar size={16} className="text-blue-400" />
              Upcoming Appointments
            </h3>
            <button
              onClick={() => navigate('/appointments')}
              className="text-xs text-purple-400 hover:text-purple-200 flex items-center gap-1 transition-colors"
            >
              View all <ArrowRight size={12} />
            </button>
          </div>
          <div className="space-y-3">
            {upcomingAppointments.length === 0 ? (
              <p className="text-purple-500 text-sm text-center py-4">No upcoming appointments</p>
            ) : (
              upcomingAppointments.map((appt) => (
                <div
                  key={appt.id}
                  className="flex items-center gap-3 p-3 rounded-lg bg-blue-900/15 border border-blue-800/20 hover:bg-blue-900/25 transition-colors cursor-pointer"
                  onClick={() => navigate('/appointments')}
                >
                  <div className="text-center min-w-[48px]">
                    <p className="text-xs font-bold text-blue-400">{formatDate(appt.date)}</p>
                    <p className="text-xs text-blue-300">{appt.time}</p>
                  </div>
                  <div className="w-px h-8 bg-blue-800/40" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-purple-200 truncate">{appt.client_name}</p>
                    <p className="text-xs text-purple-500 truncate">{appt.title}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    appt.type === 'online'
                      ? 'bg-cyan-900/40 text-cyan-400 border border-cyan-800/30'
                      : 'bg-orange-900/40 text-orange-400 border border-orange-800/30'
                  }`}>
                    {appt.type}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Pending payments */}
        <div className="cosmic-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-purple-200 flex items-center gap-2">
              <CreditCard size={16} className="text-yellow-400" />
              Pending Payments
            </h3>
            <button
              onClick={() => navigate('/payments')}
              className="text-xs text-purple-400 hover:text-purple-200 flex items-center gap-1 transition-colors"
            >
              View all <ArrowRight size={12} />
            </button>
          </div>
          <div className="space-y-3">
            {pendingPayments.length === 0 ? (
              <p className="text-purple-500 text-sm text-center py-4">No pending payments 🎉</p>
            ) : (
              pendingPayments.map((payment) => (
                <div
                  key={payment.id}
                  className="flex items-center gap-3 p-3 rounded-lg bg-yellow-900/10 border border-yellow-800/20 cursor-pointer hover:bg-yellow-900/20 transition-colors"
                  onClick={() => navigate('/payments')}
                >
                  <AlertCircle size={16} className="text-yellow-500 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-purple-200 truncate">{payment.client_name}</p>
                    <p className="text-xs text-purple-500 truncate">{payment.description}</p>
                  </div>
                  <span className="text-sm font-bold text-yellow-400">₹{payment.amount.toLocaleString('en-IN')}</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Due follow-ups */}
        <div className="cosmic-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-purple-200 flex items-center gap-2">
              <Bell size={16} className="text-pink-400" />
              Due Follow-ups
            </h3>
            <button
              onClick={() => navigate('/followups')}
              className="text-xs text-purple-400 hover:text-purple-200 flex items-center gap-1 transition-colors"
            >
              View all <ArrowRight size={12} />
            </button>
          </div>
          <div className="space-y-3">
            {dueFollowups.length === 0 ? (
              <p className="text-purple-500 text-sm text-center py-4">All caught up! ✨</p>
            ) : (
              dueFollowups.map((f) => {
                const isOverdue = new Date(f.due_date) < new Date();
                return (
                  <div
                    key={f.id}
                    className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
                      isOverdue
                        ? 'bg-red-900/15 border border-red-800/20 hover:bg-red-900/25'
                        : 'bg-pink-900/15 border border-pink-800/20 hover:bg-pink-900/25'
                    }`}
                    onClick={() => navigate('/followups')}
                  >
                    <Clock size={16} className={isOverdue ? 'text-red-400' : 'text-pink-400'} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-purple-200 truncate">{f.client_name}</p>
                      <p className="text-xs text-purple-500 truncate">{f.title}</p>
                    </div>
                    <span className={`text-xs ${isOverdue ? 'text-red-400' : 'text-pink-400'}`}>
                      {formatDate(f.due_date)}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

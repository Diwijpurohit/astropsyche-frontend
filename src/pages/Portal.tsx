import React, { useState } from 'react';
import {
  Star, Calendar, FileText, CreditCard, Shield, CheckCircle,
  Eye, EyeOff, Globe, Download, MessageCircle, Sparkles, Crown
} from 'lucide-react';
import toast from 'react-hot-toast';

const MOCK_CLIENT = {
  name: 'Priya Sharma',
  email: 'priya@example.com',
  dob: '15 May 1990',
  pob: 'Mumbai, Maharashtra',
  appointments: [
    { id: '1', title: 'Annual Kundli Reading', date: '2024-02-15', time: '10:00', type: 'online', status: 'scheduled' },
    { id: '2', title: 'Saturn Transit Analysis', date: '2024-01-10', time: '11:00', type: 'online', status: 'completed' },
  ],
  reports: [
    { id: '1', title: 'Annual Kundli 2024', date: '2024-01-10', type: 'Kundli Reading' },
    { id: '2', title: 'Saturn Mahadasha Report', date: '2023-08-15', type: 'Planetary Report' },
  ],
  pendingPayment: 2500,
};

const plans = [
  {
    name: 'Basic',
    price: '₹999',
    period: '/month',
    color: 'border-purple-700/50',
    headerBg: 'bg-purple-900/40',
    features: [
      'Monthly horoscope update',
      '1 consultation per month',
      'Email support',
      'Basic kundli chart',
    ],
    icon: <Star size={20} className="text-purple-400" />,
  },
  {
    name: 'Premium',
    price: '₹2,499',
    period: '/month',
    color: 'border-yellow-600/50',
    headerBg: 'bg-yellow-900/20',
    recommended: true,
    features: [
      'Weekly predictions',
      '3 consultations per month',
      'Priority WhatsApp support',
      'Detailed kundli analysis',
      'Gemstone recommendations',
      'Transit alerts',
    ],
    icon: <Sparkles size={20} className="text-yellow-400" />,
  },
  {
    name: 'VIP Annual',
    price: '₹19,999',
    period: '/year',
    color: 'border-pink-700/50',
    headerBg: 'bg-pink-900/20',
    features: [
      'Unlimited consultations',
      'Daily cosmic updates',
      'Dedicated astrologer',
      'Complete kundli package',
      'Annual forecasts (4 seasons)',
      'Priority phone support',
      'Pooja arrangements',
      '2 months free',
    ],
    icon: <Crown size={20} className="text-pink-400" />,
  },
];

export default function Portal() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [email, setEmail] = useState('priya@example.com');
  const [password, setPassword] = useState('client123');
  const [showPassword, setShowPassword] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [logging, setLogging] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLogging(true);
    setTimeout(() => {
      setIsLoggedIn(true);
      setLogging(false);
      toast.success(`Welcome back, ${MOCK_CLIENT.name}!`);
    }, 1200);
  };

  if (!isLoggedIn) {
    return (
      <div className="space-y-6 fade-in">
        {/* Header */}
        <div>
          <h2 className="text-lg font-semibold text-purple-100 flex items-center gap-2">
            <Globe size={18} className="text-purple-400" />
            Client Portal
          </h2>
          <p className="text-sm text-purple-500">Preview of the client-facing portal</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Login form */}
          <div className="cosmic-card p-6">
            <div className="text-center mb-6">
              <div className="w-16 h-16 mx-auto mb-3 bg-gradient-to-br from-purple-600 to-yellow-500 rounded-full flex items-center justify-center">
                <Star size={28} className="text-white" fill="white" />
              </div>
              <h3 className="font-cinzel text-xl text-purple-100">Client Login</h3>
              <p className="text-sm text-purple-500 mt-1">Access your celestial dashboard</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm text-purple-300 mb-1">Email</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="cosmic-input" />
              </div>
              <div>
                <label className="block text-sm text-purple-300 mb-1">Password</label>
                <div className="relative">
                  <input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} className="cosmic-input pr-10" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-purple-500">
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <button type="submit" disabled={logging} className="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-medium rounded-lg transition-all flex items-center justify-center gap-2">
                {logging ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Entering portal...</> : <><Star size={16} />Enter Portal</>}
              </button>
            </form>

            <p className="text-xs text-purple-600 text-center mt-4">Demo: priya@example.com / client123</p>
          </div>

          {/* Features preview */}
          <div className="space-y-4">
            <div className="cosmic-card p-4">
              <h4 className="font-medium text-purple-200 mb-3">Portal Features</h4>
              <div className="space-y-2">
                {[
                  { icon: Calendar, text: 'View & book appointments online' },
                  { icon: FileText, text: 'Access all consultation reports & kundli' },
                  { icon: CreditCard, text: 'View and pay invoices securely' },
                  { icon: Download, text: 'Download charts and readings as PDF' },
                  { icon: MessageCircle, text: 'Direct message your astrologer' },
                  { icon: Shield, text: 'Secure, private access to your data' },
                ].map(({ icon: Icon, text }, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-lg bg-purple-900/50 flex items-center justify-center flex-shrink-0">
                      <Icon size={13} className="text-purple-400" />
                    </div>
                    <span className="text-sm text-purple-300">{text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Subscription plans */}
        <div>
          <h3 className="font-cinzel text-lg text-purple-200 mb-4 text-center">Subscription Plans</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {plans.map(plan => (
              <div key={plan.name} className={`cosmic-card border-2 ${plan.color} overflow-hidden ${plan.recommended ? 'relative' : ''}`}>
                {plan.recommended && (
                  <div className="absolute top-3 right-3 bg-yellow-500 text-yellow-950 text-xs font-bold px-2 py-0.5 rounded-full">
                    Popular
                  </div>
                )}
                <div className={`${plan.headerBg} p-4`}>
                  <div className="flex items-center gap-2 mb-2">
                    {plan.icon}
                    <span className="font-cinzel text-purple-100 font-semibold">{plan.name}</span>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-bold text-white">{plan.price}</span>
                    <span className="text-purple-400 text-sm">{plan.period}</span>
                  </div>
                </div>
                <div className="p-4">
                  <ul className="space-y-2">
                    {plan.features.map((f, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-purple-300">
                        <CheckCircle size={13} className="text-purple-500 flex-shrink-0 mt-0.5" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <button
                    onClick={() => toast.success(`${plan.name} plan selected! (Demo)`)}
                    className={`w-full mt-4 py-2 text-sm font-medium rounded-lg transition-all ${
                      plan.recommended
                        ? 'bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-500 hover:to-orange-500 text-white'
                        : 'border border-purple-700/50 text-purple-300 hover:bg-purple-900/30'
                    }`}
                  >
                    Choose {plan.name}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Logged-in client dashboard
  const portalTabs = ['dashboard', 'appointments', 'reports', 'payments'];

  return (
    <div className="space-y-5 fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center text-white font-bold">
            {MOCK_CLIENT.name[0]}
          </div>
          <div>
            <h2 className="text-lg font-semibold text-purple-100">{MOCK_CLIENT.name}'s Portal</h2>
            <p className="text-sm text-purple-500">Client Dashboard</p>
          </div>
        </div>
        <button
          onClick={() => { setIsLoggedIn(false); toast.success('Logged out'); }}
          className="px-3 py-1.5 text-sm text-purple-400 border border-purple-800/40 rounded-lg hover:text-purple-200 hover:border-purple-600 transition-colors"
        >
          Logout
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-[#120b2e] p-1 rounded-xl border border-purple-900/30 overflow-x-auto">
        {portalTabs.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 min-w-max py-2 px-4 text-sm font-medium rounded-lg transition-all capitalize ${
              activeTab === tab
                ? 'bg-purple-700/50 text-purple-100 border border-purple-600/50'
                : 'text-purple-500 hover:text-purple-300 hover:bg-purple-900/20'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'dashboard' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="cosmic-card p-4 bg-purple-900/10">
              <p className="text-xs text-purple-500 mb-1">Date of Birth</p>
              <p className="text-sm font-medium text-purple-200">{MOCK_CLIENT.dob}</p>
            </div>
            <div className="cosmic-card p-4 bg-blue-900/10">
              <p className="text-xs text-purple-500 mb-1">Place of Birth</p>
              <p className="text-sm font-medium text-purple-200">{MOCK_CLIENT.pob}</p>
            </div>
            <div className="cosmic-card p-4 bg-yellow-900/10">
              <p className="text-xs text-purple-500 mb-1">Pending Payment</p>
              <p className="text-sm font-bold text-yellow-400">₹{MOCK_CLIENT.pendingPayment.toLocaleString('en-IN')}</p>
            </div>
          </div>

          <div className="cosmic-card p-5">
            <h3 className="font-medium text-purple-200 mb-4 flex items-center gap-2">
              <Star size={16} className="text-yellow-400" fill="currentColor" />
              Daily Cosmic Update
            </h3>
            <div className="bg-purple-950/50 border border-purple-800/30 rounded-lg p-4">
              <p className="text-sm text-purple-300 leading-relaxed">
                🌟 <strong>Today's Celestial Forecast:</strong> Jupiter's benevolent rays are
                shining on your 10th house, bringing career opportunities your way. Mercury's
                position in Gemini enhances communication — excellent day for negotiations and
                presentations. The Moon in Taurus brings financial stability. Avoid major
                decisions after 6 PM when Saturn becomes influential.
              </p>
              <p className="text-xs text-purple-500 mt-3">Lucky color: Purple | Lucky number: 7 | Auspicious time: 10 AM - 12 PM</p>
            </div>
          </div>

          <div className="cosmic-card p-5">
            <h3 className="font-medium text-purple-200 mb-3 flex items-center gap-2">
              <Calendar size={16} className="text-blue-400" />
              Next Appointment
            </h3>
            {MOCK_CLIENT.appointments.filter(a => a.status === 'scheduled')[0] && (
              <div className="flex items-center gap-4 p-3 bg-blue-900/20 rounded-lg border border-blue-800/20">
                <div className="text-center min-w-[56px]">
                  <p className="text-sm font-bold text-blue-400">Feb 15</p>
                  <p className="text-xs text-blue-300">10:00 AM</p>
                </div>
                <div className="w-px h-10 bg-blue-800/40" />
                <div>
                  <p className="text-sm font-medium text-purple-200">Annual Kundli Reading</p>
                  <p className="text-xs text-purple-500">Online · 60 minutes</p>
                </div>
                <button onClick={() => toast.success('Reminder set!')} className="ml-auto text-xs px-3 py-1.5 bg-blue-900/40 text-blue-400 border border-blue-800/30 rounded-lg hover:bg-blue-900/60 transition-colors">
                  Remind Me
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'appointments' && (
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <h3 className="font-medium text-purple-200">Your Appointments</h3>
            <button onClick={() => toast.success('Booking form would appear here!')} className="flex items-center gap-2 px-3 py-1.5 text-sm bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg hover:from-purple-500 hover:to-indigo-500 transition-all">
              <Calendar size={14} />Book New
            </button>
          </div>
          {MOCK_CLIENT.appointments.map(appt => (
            <div key={appt.id} className="cosmic-card p-4 flex items-center gap-4">
              <div className="text-center min-w-[56px]">
                <p className="text-sm font-bold text-purple-200">{new Date(appt.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}</p>
                <p className="text-xs text-purple-400">{appt.time}</p>
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-purple-100">{appt.title}</p>
                <p className="text-xs text-purple-500">{appt.type}</p>
              </div>
              <span className={`text-xs badge border ${appt.status === 'completed' ? 'bg-green-900/40 text-green-400 border-green-800/30' : 'bg-blue-900/40 text-blue-400 border-blue-800/30'}`}>
                {appt.status}
              </span>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'reports' && (
        <div className="space-y-3">
          <h3 className="font-medium text-purple-200">Your Reports & Readings</h3>
          {MOCK_CLIENT.reports.map(report => (
            <div key={report.id} className="cosmic-card p-4 flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-indigo-900/50 flex items-center justify-center flex-shrink-0">
                <FileText size={18} className="text-indigo-400" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-purple-200">{report.title}</p>
                <p className="text-xs text-purple-500">{report.type} · {new Date(report.date).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}</p>
              </div>
              <button onClick={() => toast.success('Download started! (Demo)')} className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-purple-900/40 text-purple-300 border border-purple-700/40 rounded-lg hover:bg-purple-900/60 transition-colors">
                <Download size={12} />Download
              </button>
            </div>
          ))}
          <div className="cosmic-card p-4 border-dashed border-yellow-800/30 bg-yellow-900/5 text-center">
            <p className="text-sm text-purple-400">Kundli PDF available</p>
            <button onClick={() => toast.success('Kundli download started! (Demo)')} className="mt-2 flex items-center gap-2 mx-auto px-3 py-1.5 text-xs bg-yellow-900/40 text-yellow-400 border border-yellow-800/30 rounded-lg hover:bg-yellow-900/60 transition-colors">
              <Download size={12} />Download Kundli
            </button>
          </div>
        </div>
      )}

      {activeTab === 'payments' && (
        <div className="space-y-4">
          <h3 className="font-medium text-purple-200">Payments & Invoices</h3>
          <div className="cosmic-card p-4 bg-yellow-900/10 border-yellow-800/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-yellow-400">Pending Payment</p>
                <p className="text-xs text-purple-500 mt-0.5">Marriage Compatibility Reading</p>
              </div>
              <div className="text-right">
                <p className="text-xl font-bold text-yellow-400">₹2,500</p>
                <button onClick={() => toast.success('Payment gateway would open here!')} className="mt-1 text-xs px-3 py-1.5 bg-green-600 hover:bg-green-500 text-white rounded-lg transition-colors">
                  Pay Now
                </button>
              </div>
            </div>
          </div>
          <div className="space-y-3">
            {[
              { desc: 'Annual Kundli Reading', amount: 2500, status: 'paid', date: 'Jan 10, 2024' },
              { desc: 'Career Consultation', amount: 1500, status: 'paid', date: 'Dec 5, 2023' },
            ].map((p, i) => (
              <div key={i} className="cosmic-card p-4 flex items-center gap-4">
                <CheckCircle size={16} className="text-green-400 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-sm text-purple-200">{p.desc}</p>
                  <p className="text-xs text-purple-500">{p.date}</p>
                </div>
                <span className="text-sm font-bold text-purple-200">₹{p.amount.toLocaleString('en-IN')}</span>
                <span className="text-xs badge border bg-green-900/40 text-green-400 border-green-800/30">paid</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

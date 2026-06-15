import React from 'react';
import { NavLink } from 'react-router-dom';
import { useStore } from '../store/useStore';
import {
  LayoutDashboard, Users, Calendar, FileText, CreditCard,
  Bell, BarChart2, Star, ChevronLeft, ChevronRight, LogOut, Globe
} from 'lucide-react';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/clients', icon: Users, label: 'Clients' },
  { to: '/appointments', icon: Calendar, label: 'Appointments' },
  { to: '/consultations', icon: FileText, label: 'Consultations' },
  { to: '/followups', icon: Bell, label: 'Follow-ups' },
  { to: '/payments', icon: CreditCard, label: 'Payments' },
  { to: '/reports', icon: BarChart2, label: 'Reports' },
  { to: '/portal', icon: Globe, label: 'Client Portal' },
];

export default function Sidebar() {
  const { sidebarOpen, setSidebarOpen, user, logout } = useStore();

  return (
    <div
      className={`fixed left-0 top-0 h-full bg-[#120b2e] border-r border-purple-900/30 transition-all duration-300 z-20 flex flex-col ${
        sidebarOpen ? 'w-64' : 'w-16'
      }`}
    >
      {/* Logo */}
      <div className="flex items-center justify-between p-4 border-b border-purple-900/30 min-h-[65px]">
        {sidebarOpen ? (
          <div className="flex items-center gap-2 flex-1">
            <div className="w-8 h-8 bg-gradient-to-br from-purple-600 to-yellow-500 rounded-full flex items-center justify-center flex-shrink-0">
              <Star className="w-4 h-4 text-white" fill="white" />
            </div>
            <span className="font-cinzel text-lg font-bold bg-gradient-to-r from-purple-400 to-yellow-400 bg-clip-text text-transparent whitespace-nowrap">
              Astropsyche
            </span>
          </div>
        ) : (
          <div className="w-8 h-8 bg-gradient-to-br from-purple-600 to-yellow-500 rounded-full flex items-center justify-center mx-auto">
            <Star className="w-4 h-4 text-white" fill="white" />
          </div>
        )}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="text-purple-400 hover:text-purple-200 transition-colors p-1 rounded flex-shrink-0"
          title={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
        >
          {sidebarOpen ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
        </button>
      </div>

      {/* Nav items */}
      <nav className="flex-1 py-4 overflow-y-auto overflow-x-hidden">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 mx-2 rounded-lg transition-all duration-200 ${
                isActive
                  ? 'bg-purple-900/50 text-purple-200 border border-purple-700/50 glow-purple'
                  : 'text-purple-400 hover:bg-purple-900/30 hover:text-purple-200'
              }`
            }
            title={!sidebarOpen ? label : undefined}
          >
            <Icon size={20} className="flex-shrink-0" />
            {sidebarOpen && (
              <span className="text-sm font-medium whitespace-nowrap overflow-hidden">{label}</span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User info + logout */}
      <div className="border-t border-purple-900/30 p-4">
        {sidebarOpen ? (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
              {user?.name?.[0]?.toUpperCase() || 'A'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-purple-200 truncate">{user?.name}</p>
              <p className="text-xs text-purple-500 truncate capitalize">{user?.role}</p>
            </div>
            <button
              onClick={logout}
              className="text-purple-500 hover:text-red-400 transition-colors flex-shrink-0"
              title="Logout"
            >
              <LogOut size={16} />
            </button>
          </div>
        ) : (
          <button
            onClick={logout}
            className="w-full flex justify-center text-purple-500 hover:text-red-400 transition-colors"
            title="Logout"
          >
            <LogOut size={18} />
          </button>
        )}
      </div>
    </div>
  );
}

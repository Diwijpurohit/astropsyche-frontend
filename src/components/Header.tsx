import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Bell, Search } from 'lucide-react';
import { useStore } from '../store/useStore';

const pageTitles: Record<string, string> = {
  '/': 'Dashboard',
  '/clients': 'Client Management',
  '/appointments': 'Appointments',
  '/consultations': 'Consultation Notes',
  '/followups': 'Follow-up Management',
  '/payments': 'Payment Tracking',
  '/reports': 'Reports & Analytics',
  '/portal': 'Client Portal',
};

export default function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useStore();
  const [search, setSearch] = useState('');

  const getTitle = () => {
    if (location.pathname.startsWith('/clients/')) return 'Client Profile';
    return pageTitles[location.pathname] || 'Astropsyche';
  };

  const handleSearch = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && search.trim()) {
      navigate(`/clients?search=${encodeURIComponent(search.trim())}`);
      setSearch('');
    }
  };

  return (
    <header className="bg-[#120b2e]/80 backdrop-blur-sm border-b border-purple-900/30 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
      <div>
        <h1 className="text-xl font-cinzel font-semibold text-purple-100">{getTitle()}</h1>
        <p className="text-xs text-purple-500 mt-0.5">
          {new Date().toLocaleDateString('en-IN', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </p>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-purple-500 w-4 h-4" />
          <input
            type="text"
            placeholder="Search clients..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={handleSearch}
            className="bg-[#1e1040]/80 border border-purple-800/50 rounded-lg pl-9 pr-4 py-2 text-sm text-purple-200 placeholder-purple-600/60 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/30 w-48 transition-all"
          />
        </div>

        <button className="relative text-purple-400 hover:text-purple-200 transition-colors">
          <Bell size={20} />
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-white text-[10px] flex items-center justify-center font-bold">
            3
          </span>
        </button>

        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center text-white text-sm font-bold">
            {user?.name?.[0]?.toUpperCase() || 'A'}
          </div>
          <span className="text-sm text-purple-300 hidden md:block">{user?.name}</span>
        </div>
      </div>
    </header>
  );
}

import React, { useMemo } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import { useStore } from '../store/useStore';
import { Toaster } from 'react-hot-toast';

export default function Layout() {
  const { sidebarOpen } = useStore();

  // Generate stars once using useMemo so they don't re-render
  const stars = useMemo(() =>
    Array.from({ length: 60 }).map((_, i) => ({
      id: i,
      width: Math.random() * 2 + 1,
      top: Math.random() * 100,
      left: Math.random() * 100,
      delay: Math.random() * 4,
      duration: Math.random() * 3 + 2,
    })), []
  );

  return (
    <div className="flex h-screen bg-[#0f0a1e] overflow-hidden">
      {/* Starfield background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        {stars.map((star) => (
          <div
            key={star.id}
            className="absolute rounded-full bg-white star"
            style={{
              width: star.width + 'px',
              height: star.width + 'px',
              top: star.top + '%',
              left: star.left + '%',
              animationDelay: star.delay + 's',
              animationDuration: star.duration + 's',
            }}
          />
        ))}
        {/* Nebula glow */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-900/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-900/10 rounded-full blur-3xl" />
      </div>

      <Sidebar />
      <div
        className={`flex-1 flex flex-col overflow-hidden transition-all duration-300 ${
          sidebarOpen ? 'ml-64' : 'ml-16'
        }`}
      >
        <Header />
        <main className="flex-1 overflow-auto p-6 relative z-10">
          <Outlet />
        </main>
      </div>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#1e1040',
            color: '#e8e0ff',
            border: '1px solid #6b21a8',
          },
          success: {
            iconTheme: { primary: '#a78bfa', secondary: '#1e1040' },
          },
          error: {
            iconTheme: { primary: '#f87171', secondary: '#1e1040' },
          },
        }}
      />
    </div>
  );
}

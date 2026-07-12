import React from 'react';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  onNewAthleteClick: () => void;
  onLogout: () => void;
}

export default function Sidebar({ currentTab, setCurrentTab, onNewAthleteClick, onLogout }: SidebarProps) {
  const handleSignOut = async () => {
    try {
      await signOut(auth);
      onLogout();
    } catch (err) {
      console.error('Error signing out:', err);
    }
  };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
    { id: 'athletes', label: 'Athletes', icon: 'group' },
    { id: 'upload', label: 'Upload Data', icon: 'upload_file' },
    { id: 'tests', label: 'Tests', icon: 'fitness_center' },
    { id: 'ai-analysis', label: 'AI Analysis', icon: 'psychology' },
    { id: 'rankings', label: 'Rankings', icon: 'leaderboard' },
    { id: 'reports', label: 'Reports', icon: 'analytics' },
    { id: 'founder', label: 'Founder & CEO', icon: 'shield_person' },
  ];

  return (
    <aside className="fixed left-0 top-0 h-full z-40 flex flex-col py-6 bg-black/95 backdrop-blur-3xl w-72 border-r border-zinc-800 shadow-2xl shadow-black/80 overflow-y-auto hide-scrollbar">
      {/* Brand Header */}
      <div className="px-6 mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-cyan-500 flex items-center justify-center text-black shadow-[0_0_15px_rgba(6,182,212,0.5)] transition-transform duration-300 hover:rotate-6">
            <span className="material-symbols-outlined font-bold" style={{ fontVariationSettings: "'FILL' 1" }}>fitness_center</span>
          </div>
          <div>
            <h1 className="text-base font-bold text-white tracking-tight leading-tight">ATHLETE<span className="text-cyan-400">.AI</span></h1>
            <p className="text-[9px] uppercase tracking-widest text-zinc-500 font-semibold">Elite Performance</p>
          </div>
        </div>
      </div>

      {/* CTA Button */}
      <div className="px-6 mb-8">
        <button
          onClick={onNewAthleteClick}
          className="w-full bg-cyan-500 text-black font-bold py-2.5 rounded-xl flex items-center justify-center gap-2 hover:bg-cyan-400 active:scale-95 transition-all text-sm cursor-pointer shadow-[0_0_15px_rgba(6,182,212,0.3)] hover:shadow-[0_0_20px_rgba(6,182,212,0.5)]"
        >
          <span className="material-symbols-outlined text-lg">add_circle</span>
          New Athlete
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1">
        {menuItems.map((item) => {
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentTab(item.id)}
              className={`w-full flex items-center gap-3 px-6 py-3 transition-all duration-200 text-left border-l-4 cursor-pointer ${
                isActive
                  ? 'bg-cyan-950/20 text-cyan-400 border-cyan-400'
                  : 'text-zinc-400 border-transparent hover:bg-zinc-900/50 hover:text-white'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
              <span className="text-sm font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Footer Navigation */}
      <div className="mt-auto pt-8 px-6 space-y-1 border-t border-zinc-900">
        <button
          onClick={() => setCurrentTab('help')}
          className={`w-full flex items-center gap-3 px-2 py-2.5 hover:text-cyan-400 transition-colors text-left text-sm font-semibold cursor-pointer ${
            currentTab === 'help' ? 'text-cyan-400' : 'text-zinc-500'
          }`}
        >
          <span className="material-symbols-outlined text-[20px]">help</span>
          <span>Help</span>
        </button>
        <button
          onClick={handleSignOut}
          className="w-full flex items-center gap-3 text-zinc-500 px-2 py-2.5 hover:text-red-400 transition-colors text-left text-sm font-semibold cursor-pointer"
        >
          <span className="material-symbols-outlined text-[20px] text-red-500">logout</span>
          <span className="text-red-500">Logout</span>
        </button>
      </div>
    </aside>
  );
}

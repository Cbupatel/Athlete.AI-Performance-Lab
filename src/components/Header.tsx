import React, { useState } from 'react';
import { auth } from '../firebase';

interface HeaderProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

export default function Header({ searchQuery, setSearchQuery }: HeaderProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const user = auth.currentUser;

  // Mock notifications
  const notifications = [
    { id: 1, text: 'AI analysis for Marcus V. completed.', time: '5m ago' },
    { id: 2, text: 'New CSV data uploaded for Sarah Jenkins.', time: '1h ago' },
    { id: 3, text: 'Recovery load alert for team Elite Squad 1.', time: '2h ago' },
  ];

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  return (
    <header className="sticky top-0 z-50 flex justify-between items-center px-10 w-full h-16 bg-black/80 backdrop-blur-3xl border-b border-zinc-800 shadow-sm">
      <div className="flex items-center gap-8">
        <span className="text-xl font-black text-cyan-400 tracking-tighter font-mono">ATHLETE.AI</span>
        <div className="relative group">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-zinc-500 text-lg">search</span>
          <input
            type="text"
            value={searchQuery}
            onChange={handleSearchChange}
            className="bg-zinc-900 border border-zinc-800 rounded-lg pl-10 pr-4 py-1.5 w-80 text-sm text-white focus:border-cyan-500 placeholder-zinc-600 focus:outline-none transition-colors"
            placeholder="Search athletes, metrics, or teams..."
          />
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex gap-4">
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="text-zinc-400 hover:text-cyan-400 transition-colors relative cursor-pointer flex items-center justify-center"
            >
              <span className="material-symbols-outlined text-[22px]">notifications</span>
              <span className="absolute top-0 right-0 w-1.5 h-1.5 bg-cyan-400 rounded-full animate-pulse"></span>
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 glass-panel-elevated rounded-xl p-4 shadow-xl z-50 space-y-3">
                <h4 className="text-xs uppercase font-bold text-cyan-400 tracking-wider border-b border-zinc-800 pb-2">Recent Notifications</h4>
                <div className="space-y-3 max-h-60 overflow-y-auto">
                  {notifications.map((n) => (
                    <div key={n.id} className="text-xs space-y-1 hover:bg-zinc-900/50 p-1 rounded transition-colors">
                      <p className="text-white">{n.text}</p>
                      <p className="text-[10px] text-zinc-500">{n.time}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          <button className="text-zinc-400 hover:text-cyan-400 transition-colors flex items-center justify-center">
            <span className="material-symbols-outlined text-[22px]">apps</span>
          </button>
        </div>

        <div className="flex items-center gap-3 border-l border-zinc-800 pl-6 group">
          <div className="text-right">
            <p className="font-bold text-sm text-white leading-none">Coach Carter</p>
            <p className="text-[9px] text-zinc-500 uppercase tracking-widest mt-1">
              {user?.email ? user.email.split('@')[0] : 'Lead Strategist'}
            </p>
          </div>
          <div className="w-10 h-10 rounded-full border border-zinc-800 overflow-hidden group-hover:border-cyan-400 transition-colors">
            <img
              className="w-full h-full object-cover"
              alt="Coach Portrait"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuAzAO0OiIJ0ZvnHTtTmeKe0BB2V0MjBj3IOfkl3Zvk0VUxne7uL7umoSB6EEPpNc_4m9Q9U0PqPJsh8e5UKjg_nvXAK6dOQB0N5q47pSu9RUVvWz8Ygj2oo5Gbj7mjNA5i3l_QqLRpsEG3Y66wg_Luy7d91rI1pBkAy2XBRYS5RAub3_8MyM5_CzYw0EQtcxuz11TrtFaIcBVgaOxPR9EN2s9zmzOE6_XmbrbEkeBLbyVMctGkcWmlf"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </div>
    </header>
  );
}

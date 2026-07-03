import React from 'react';
import { Search, Bell, Settings, UserCircle, Home } from 'lucide-react';

export function Header({ activeTab, setActiveTab }: { activeTab: string, setActiveTab: (tab: string) => void }) {
  return (
    <header className="flex items-center justify-between px-container-padding w-full max-w-full py-4 bg-transparent sticky top-0 z-40 backdrop-blur-sm">
      <div className="flex items-center gap-2 text-on-surface-variant text-sm font-medium">
        <Home size={18} className="mr-1" />
        <span>/</span>
        <span>Planning</span>
        <span>/</span>
        <span className="text-on-surface font-bold">{activeTab}</span>
      </div>
      
      <div className="flex items-center gap-6">
        <div className="relative hidden sm:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant transition-colors" size={18} />
          <input className="search-inset rounded-full py-2 pl-10 pr-4 text-sm text-on-surface w-64 focus:outline-none placeholder:text-on-surface-variant/50 transition-all" placeholder="Search workspace..." type="text" />
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setActiveTab('Settings')} className="p-2 rounded-full text-on-surface-variant hover:text-primary transition-colors duration-300 opacity-80 hover:opacity-100 hover:bg-white/5"><Settings size={20} /></button>
          <button className="p-2 rounded-full text-on-surface-variant hover:text-primary transition-colors duration-300 opacity-80 hover:opacity-100 hover:bg-white/5 relative">
            <Bell size={20} />
            <span className="absolute top-2 right-2 w-2 h-2 bg-error rounded-full shadow-[0_0_8px_rgba(255,180,171,0.8)]"></span>
          </button>
          <button className="p-2 rounded-full text-on-surface-variant hover:text-primary transition-colors duration-300 opacity-80 hover:opacity-100 hover:bg-white/5 flex items-center gap-2">
            <UserCircle size={20} />
          </button>
        </div>
      </div>
    </header>
  );
}

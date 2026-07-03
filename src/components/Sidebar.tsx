import React from 'react';
import { Home, Calendar, FolderOpen, ClipboardList, BarChart2, Microscope, Shield } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export function Sidebar({ activeTab, setActiveTab }: SidebarProps) {
  const navItems = [
    { id: 'Home', icon: Home, label: 'Home' },
    { id: 'Calendar', icon: Calendar, label: 'Calendar' },
    { id: 'Workspace', icon: FolderOpen, label: 'Workspace' },
    { id: 'Tasks', icon: ClipboardList, label: 'Tasks' },
    { id: 'Reports', icon: BarChart2, label: 'Reports' },
  ];

  return (
    <nav className="hidden md:flex flex-col h-full p-inner-padding fixed left-0 top-0 w-64 bg-surface-container/10 backdrop-blur-xl border-r border-white/10 shadow-2xl z-50 transition-all duration-300">
      <div className="mb-10 mt-4 flex items-center gap-4 px-2">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-inverse-primary p-[1px] glow-accent shrink-0 flex items-center justify-center text-white">
          <Shield size={24} />
        </div>
        <div>
          <h1 className="text-xl font-bold text-primary tracking-tight leading-tight">Politik AI</h1>
          <p className="text-xs text-on-surface-variant opacity-80 uppercase tracking-widest mt-0.5">Strategic Advisor</p>
        </div>
      </div>

      <div className="flex flex-col gap-2 flex-grow">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <a 
              key={item.id} 
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300 cursor-pointer group ${
                isActive 
                  ? 'text-primary bg-primary/10 font-bold shadow-[0_0_15px_rgba(175,198,255,0.3)] scale-[1.02]' 
                  : 'text-on-surface-variant hover:text-white hover:bg-white/5'
              }`}
            >
              <item.icon className={isActive ? "" : "group-hover:scale-110 transition-transform"} size={20} />
              <span className="text-sm">{item.label}</span>
            </a>
          );
        })}
      </div>

      <div className="mt-auto border-t border-white/5 pt-4 flex flex-col gap-4">
        <a 
          onClick={() => setActiveTab('Simulation')}
          className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300 cursor-pointer group ${
            activeTab === 'Simulation' 
              ? 'text-primary bg-primary/10 font-bold shadow-[0_0_15px_rgba(175,198,255,0.3)] scale-[1.02]' 
              : 'text-on-surface-variant hover:text-white hover:bg-white/5'
          }`}
        >
          <Microscope className={`text-tertiary ${activeTab === 'Simulation' ? "" : "group-hover:scale-110 transition-transform"}`} size={20} />
          <span className="text-sm">Simulation</span>
        </a>
      </div>
    </nav>
  );
}

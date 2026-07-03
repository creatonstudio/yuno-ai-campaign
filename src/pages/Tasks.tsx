import React from 'react';
import { FileEdit, Share2, BarChart2, Megaphone, Users, Check, Plus } from 'lucide-react';

export function Tasks() {
  const tasks = [
    { id: '#042', name: 'Draft Policy Memo: Tech Regulation', status: 'In Progress', time: '45 mins ago', icon: FileEdit },
    { id: '#041', name: 'Generate Social Media Post: Campaign Launch', status: 'Completed', time: '2 hours ago', icon: Share2 },
    { id: '#040', name: 'Compile Weekly Polling Data Analysis', status: 'In Progress', time: '4 hours ago', icon: BarChart2 },
    { id: '#039', name: 'Draft Press Release: Town Hall Event', status: 'Completed', time: 'Yesterday', icon: Megaphone },
    { id: '#038', name: 'Update Donor Contact Database', status: 'Completed', time: 'Yesterday', icon: Users },
  ];

  return (
    <div className="flex-1 p-container-padding overflow-hidden flex flex-col h-full">
      <div className="mb-8">
        <h2 className="text-5xl font-bold text-on-surface mb-2 tracking-tight">Content Operations</h2>
        <p className="text-base text-on-surface-variant max-w-2xl">High-density task tracking for recent strategic and social media deliverables.</p>
      </div>
      
      <div className="flex-1 glass-panel rounded-xl flex flex-col overflow-hidden relative">
        <div className="grid grid-cols-12 gap-4 px-6 py-4 border-b border-white/5 text-xs font-semibold text-on-surface-variant uppercase tracking-wider bg-surface-container-highest/30">
          <div className="col-span-2 md:col-span-1">ID</div>
          <div className="col-span-6 md:col-span-5">Task Name</div>
          <div className="col-span-4 md:col-span-3">Status</div>
          <div className="col-span-12 md:col-span-3 md:text-right hidden md:block">Execution Time</div>
        </div>
        
        <div className="flex-1 overflow-y-auto p-2 space-y-2">
          {tasks.map((task) => (
            <div key={task.id} className="glass-card grid grid-cols-12 gap-4 px-4 py-3 rounded-lg items-center cursor-pointer">
              <div className="col-span-2 md:col-span-1 text-xs text-outline">{task.id}</div>
              <div className="col-span-10 md:col-span-5 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full icon-circle flex items-center justify-center text-white shrink-0">
                  <task.icon size={16} />
                </div>
                <span className="text-sm text-on-surface font-semibold truncate">{task.name}</span>
              </div>
              <div className="col-span-6 md:col-span-3 mt-2 md:mt-0">
                {task.status === 'Completed' ? (
                  <span className="status-badge completed px-2 py-1 rounded-full text-xs inline-flex items-center gap-1 font-medium">
                    <Check size={12} /> Completed
                  </span>
                ) : (
                  <span className="status-badge progress px-2 py-1 rounded-full text-xs inline-flex items-center gap-1 font-medium">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></span> In Progress
                  </span>
                )}
              </div>
              <div className="col-span-6 md:col-span-3 text-right text-xs text-on-surface-variant mt-2 md:mt-0">
                {task.time}
              </div>
            </div>
          ))}
        </div>
      </div>
      
      <button className="fixed bottom-8 right-8 w-14 h-14 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center floating-action hover:scale-105 hover:bg-primary transition-all z-50">
        <Plus size={24} />
      </button>
    </div>
  );
}

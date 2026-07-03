import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, CalendarCheck, Calendar as CalendarIcon, Plus, X } from 'lucide-react';

export function Calendar() {
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    time: '12:00',
    repeat: 'Daily',
    campaignType: '',
    workspaceId: 'main',
    prompt: ''
  });
  
  const handleCreateSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch('/api/schedules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      alert('Schedule created successfully!');
      setShowScheduleModal(false);
    } catch (e) {
      console.error(e);
      alert('Failed to create schedule');
    }
  };

  return (
    <div className="flex-1 p-container-padding flex flex-col lg:flex-row gap-card-gap overflow-hidden h-full relative">
      <section className="flex-grow flex flex-col glass-panel rounded-xl overflow-hidden h-full bg-surface-container/30">
        <div className="px-8 py-6 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
          <div className="flex items-center gap-4">
            <h2 className="text-3xl font-bold tracking-tight text-on-surface">October 2024</h2>
            <div className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold border border-primary/20">
              Campaign Phase 3
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="p-2 rounded-lg border border-white/10 hover:bg-white/5 transition-colors text-on-surface-variant">
              <ChevronLeft size={20} />
            </button>
            <button className="px-4 py-2 rounded-lg text-sm font-medium hover:bg-white/5 transition-colors border border-white/10 text-on-surface">
              Today
            </button>
            <button className="p-2 rounded-lg border border-white/10 hover:bg-white/5 transition-colors text-on-surface-variant">
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
        
        <div className="flex-1 flex flex-col p-6 overflow-y-auto">
          <div className="grid grid-cols-7 mb-4">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => (
              <div key={day} className={`text-xs font-semibold text-on-surface-variant text-center uppercase tracking-wider ${i > 4 ? 'opacity-50' : ''}`}>{day}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 grid-rows-5 flex-1 gap-px bg-white/5 border border-white/5 rounded-lg overflow-hidden">
            <div className="bg-[#0b102a] p-2"></div>
            <div className="bg-[#0b102a] p-2"></div>
            <div className="bg-[#0b102a] p-2 hover:bg-white/5 transition-colors cursor-pointer group flex flex-col gap-1">
              <div className="text-sm text-right text-on-surface-variant group-hover:text-on-surface p-1">1</div>
            </div>
            <div className="bg-[#0b102a] p-2 hover:bg-white/5 transition-colors cursor-pointer group flex flex-col gap-1">
              <div className="text-sm text-right text-on-surface-variant group-hover:text-on-surface p-1">2</div>
              <div className="bg-tertiary/20 border border-tertiary/30 text-tertiary text-[10px] px-2 py-0.5 rounded truncate">Media Briefing</div>
            </div>
            <div className="bg-[#0b102a] p-2 hover:bg-white/5 transition-colors cursor-pointer group flex flex-col gap-1">
              <div className="text-sm text-right text-on-surface-variant group-hover:text-on-surface p-1">3</div>
            </div>
            <div className="bg-[#0b102a] p-2 hover:bg-white/5 transition-colors cursor-pointer group flex flex-col gap-1 opacity-60">
              <div className="text-sm text-right text-on-surface-variant p-1">4</div>
            </div>
            <div className="bg-[#0b102a] p-2 hover:bg-white/5 transition-colors cursor-pointer group flex flex-col gap-1 opacity-60">
              <div className="text-sm text-right text-on-surface-variant p-1">5</div>
            </div>
            
            <div className="bg-[#0b102a] p-2 hover:bg-white/5 transition-colors cursor-pointer group flex flex-col gap-1">
              <div className="text-sm text-right text-on-surface-variant group-hover:text-on-surface p-1">6</div>
            </div>
            <div className="bg-[#0b102a] p-2 hover:bg-white/5 transition-colors cursor-pointer group flex flex-col gap-1 relative overflow-hidden">
              <div className="text-sm text-right text-on-surface-variant group-hover:text-on-surface p-1">7</div>
              <div className="flex gap-1 px-1">
                <div className="w-1.5 h-1.5 rounded-full bg-primary"></div>
                <div className="w-1.5 h-1.5 rounded-full bg-error"></div>
              </div>
            </div>
            <div className="bg-[#0b102a] p-2 hover:bg-white/5 transition-colors cursor-pointer group flex flex-col gap-1">
              <div className="text-sm text-right text-on-surface-variant group-hover:text-on-surface p-1">8</div>
            </div>
            
            <div className="bg-primary/10 p-2 cursor-pointer group flex flex-col gap-1 border border-primary/30 relative">
              <div className="absolute inset-0 bg-primary/5 shadow-[inset_0_0_15px_rgba(175,198,255,0.1)] pointer-events-none"></div>
              <div className="text-sm font-bold text-right text-primary p-1 bg-primary/20 rounded w-7 self-end text-center mb-1">9</div>
              <div className="bg-primary border border-primary text-on-primary text-[10px] px-2 py-0.5 rounded truncate font-medium shadow-[0_0_10px_rgba(175,198,255,0.4)]">Debate Prep</div>
              <div className="bg-secondary/20 border border-secondary/30 text-secondary text-[10px] px-2 py-0.5 rounded truncate">Strategy Sync</div>
            </div>
            
            <div className="bg-[#0b102a] p-2 hover:bg-white/5 transition-colors cursor-pointer group flex flex-col gap-1">
              <div className="text-sm text-right text-on-surface-variant group-hover:text-on-surface p-1">10</div>
            </div>
            <div className="bg-[#0b102a] p-2 hover:bg-white/5 transition-colors cursor-pointer group flex flex-col gap-1 opacity-60">
              <div className="text-sm text-right text-on-surface-variant p-1">11</div>
            </div>
            <div className="bg-[#0b102a] p-2 hover:bg-white/5 transition-colors cursor-pointer group flex flex-col gap-1 opacity-60">
              <div className="text-sm text-right text-on-surface-variant p-1">12</div>
            </div>
            
            {[...Array(21)].map((_, i) => (
              <div key={i} className={`bg-[#0b102a] p-2 ${i < 7 ? 'bg-[repeating-linear-gradient(45deg,rgba(255,255,255,0.02)_0,rgba(255,255,255,0.02)_10px,transparent_10px,transparent_20px)]' : ''}`}></div>
            ))}
          </div>
        </div>
      </section>
      
      <aside className="w-full lg:w-96 flex flex-col gap-4 h-full">
        <div className="glass-panel p-6 rounded-xl flex items-center justify-between bg-surface-container/30">
          <div>
            <div className="text-xs text-on-surface-variant uppercase tracking-wider mb-1 font-semibold">Selected Date</div>
            <div className="text-2xl font-bold text-primary tracking-tight">Oct 9, 2024</div>
          </div>
          <div className="w-12 h-12 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center glow-accent shrink-0">
            <CalendarCheck className="text-primary" size={24} />
          </div>
        </div>
        
        <div className="glass-panel rounded-xl flex-1 overflow-hidden flex flex-col bg-surface-container/30">
          <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between">
            <h3 className="text-base font-semibold text-on-surface">Daily Agenda</h3>
            <button onClick={() => setShowScheduleModal(true)} className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center glow-accent hover:scale-105 transition-transform">
              <Plus size={18} />
            </button>
          </div>
          <div className="p-6 flex-1 overflow-y-auto flex flex-col gap-4">
            <div className="mt-8 text-center text-on-surface-variant border border-dashed border-white/10 rounded-lg py-8 bg-white/[0.01]">
              <CalendarIcon size={32} className="mx-auto mb-2 opacity-50" />
              <p className="text-sm">No scheduled events today.</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Schedule Creation Modal */}
      {showScheduleModal && (
        <div className="absolute inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-panel p-6 rounded-2xl w-full max-w-md border border-white/10 shadow-2xl relative bg-surface-container">
            <button 
              onClick={() => setShowScheduleModal(false)}
              className="absolute top-4 right-4 text-on-surface-variant hover:text-white"
            >
              <X size={20} />
            </button>
            <h3 className="text-xl font-bold text-white mb-6">Create Campaign Schedule</h3>
            
            <form onSubmit={handleCreateSchedule} className="space-y-4">
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-xs font-bold text-on-surface-variant mb-1 uppercase">Date</label>
                  <input type="date" required value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} className="w-full bg-surface-variant/50 border border-white/10 rounded px-3 py-2 text-sm text-on-surface" />
                </div>
                <div className="flex-1">
                  <label className="block text-xs font-bold text-on-surface-variant mb-1 uppercase">Time</label>
                  <input type="time" required value={formData.time} onChange={e => setFormData({...formData, time: e.target.value})} className="w-full bg-surface-variant/50 border border-white/10 rounded px-3 py-2 text-sm text-on-surface" />
                </div>
              </div>
              
              <div>
                <label className="block text-xs font-bold text-on-surface-variant mb-1 uppercase">Repeat</label>
                <select value={formData.repeat} onChange={e => setFormData({...formData, repeat: e.target.value})} className="w-full bg-surface-variant/50 border border-white/10 rounded px-3 py-2 text-sm text-on-surface appearance-none">
                  <option value="None">None</option>
                  <option value="Daily">Daily</option>
                  <option value="Weekly">Weekly</option>
                  <option value="Monthly">Monthly</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-on-surface-variant mb-1 uppercase">Campaign Type</label>
                <input type="text" required placeholder="e.g. Economic Update" value={formData.campaignType} onChange={e => setFormData({...formData, campaignType: e.target.value})} className="w-full bg-surface-variant/50 border border-white/10 rounded px-3 py-2 text-sm text-on-surface" />
              </div>

              <div>
                <label className="block text-xs font-bold text-on-surface-variant mb-1 uppercase">Workspace Folder ID</label>
                <input type="text" placeholder="leave blank for main workspace" value={formData.workspaceId} onChange={e => setFormData({...formData, workspaceId: e.target.value})} className="w-full bg-surface-variant/50 border border-white/10 rounded px-3 py-2 text-sm text-on-surface" />
              </div>

              <div>
                <label className="block text-xs font-bold text-on-surface-variant mb-1 uppercase">Prompt / Instructions</label>
                <textarea required placeholder="Detailed context for the AI agent..." value={formData.prompt} onChange={e => setFormData({...formData, prompt: e.target.value})} className="w-full bg-surface-variant/50 border border-white/10 rounded px-3 py-2 text-sm text-on-surface min-h-[80px]" />
              </div>

              <button type="submit" className="w-full bg-primary text-on-primary font-bold py-2.5 rounded-lg hover:bg-primary/90 transition-colors mt-2">
                Schedule Agent
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

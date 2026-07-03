import React, { useState, useEffect } from 'react';
import { Brain, Calendar, TrendingUp, Plus } from 'lucide-react';

interface CampaignSchedule {
  id: string;
  date: string;
  time: string;
  repeat: string;
  campaignType: string;
  workspaceId: string;
  prompt: string;
}

export function Home() {
  const [schedules, setSchedules] = useState<CampaignSchedule[]>([]);

  useEffect(() => {
    fetch('/api/schedules')
      .then(res => res.json())
      .then(data => setSchedules(data))
      .catch(console.error);
  }, []);

  return (
    <div className="p-container-padding flex-1 relative z-10">
      <div className="mb-8">
        <h2 className="text-5xl font-bold text-on-surface tracking-tight">Overview</h2>
        <p className="text-on-surface-variant text-base mt-2 max-w-2xl">Your daily political intelligence and strategic recommendations.</p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-card-gap">
        <div className="lg:col-span-8 flex flex-col gap-card-gap">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-card-gap">
            {/* AI Brand Strategy */}
            <div className="glass-panel rounded-xl p-inner-padding flex flex-col h-full relative overflow-hidden">
              <div className="absolute -right-10 -top-10 w-32 h-32 bg-primary/20 rounded-full blur-3xl pointer-events-none"></div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-2xl font-bold text-on-surface">Brand Strategy</h3>
                <div className="w-10 h-10 rounded-full bg-primary-container/20 flex items-center justify-center glow-icon shrink-0">
                  <Brain className="text-primary-container" size={24} />
                </div>
              </div>
              <p className="text-sm text-on-surface-variant mb-6 flex-grow">
                Awaiting active intelligence processing. Configure agents to analyze current sentiment.
              </p>
              <div className="flex flex-wrap gap-2 mt-auto">
                <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-on-surface-variant text-xs hover:bg-white/10 cursor-pointer transition-colors">Start Agent</span>
              </div>
            </div>
            
            {/* Upcoming Events */}
            <div className="glass-panel rounded-xl p-inner-padding flex flex-col h-full">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-2xl font-bold text-on-surface">Upcoming Schedule</h3>
                <div className="w-10 h-10 rounded-full bg-tertiary/20 flex items-center justify-center shadow-[0px_4px_20px_rgba(70,224,153,0.3)] shrink-0">
                  <Calendar className="text-tertiary" size={24} />
                </div>
              </div>
              <div className="space-y-4 mt-2 overflow-y-auto pr-2 max-h-48">
                {schedules.length === 0 ? (
                  <p className="text-sm text-on-surface-variant italic">No scheduled events.</p>
                ) : (
                  schedules.slice(0, 3).map((event, i) => {
                    const dateObj = new Date(event.date);
                    const month = dateObj.toLocaleString('default', { month: 'short' });
                    const day = dateObj.getDate();
                    return (
                      <React.Fragment key={event.id}>
                        {i > 0 && <div className="h-[1px] w-full bg-white/5"></div>}
                        <div className="flex gap-4 items-start group cursor-pointer">
                          <div className="flex flex-col items-center justify-center w-12 h-12 rounded-lg bg-surface-container-high border border-white/5 group-hover:border-primary/50 transition-colors shrink-0">
                            <span className="text-xs text-on-surface-variant uppercase">{month}</span>
                            <span className="text-xl font-bold text-on-surface leading-none">{day}</span>
                          </div>
                          <div>
                            <h4 className="text-base font-semibold text-on-surface group-hover:text-primary transition-colors">{event.campaignType}</h4>
                            <p className="text-xs text-on-surface-variant truncate">{event.time} • {event.repeat}</p>
                          </div>
                        </div>
                      </React.Fragment>
                    );
                  })
                )}
              </div>
            </div>
          </div>
          
          {/* Voter Sentiment Map */}
          <div className="glass-panel rounded-xl p-inner-padding h-64 flex items-center justify-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-t from-[#060b28] to-transparent opacity-80"></div>
            <div className="relative z-10 text-center">
              <h3 className="text-2xl font-bold text-on-surface mb-2">Voter Sentiment Map</h3>
              <p className="text-sm text-on-surface-variant">Awaiting geo-spatial intelligence processing...</p>
            </div>
          </div>
        </div>
        
        <div className="lg:col-span-4 flex flex-col gap-card-gap">
          <div className="glass-panel rounded-xl p-inner-padding h-full flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-on-surface">Trending Context</h3>
              <TrendingUp className="text-on-surface-variant" size={24} />
            </div>
            <div className="flex flex-col gap-6 flex-grow items-center justify-center text-center">
              <p className="text-sm text-on-surface-variant italic">No trending intelligence available. Add RSS feeds or social listeners to activate.</p>
            </div>
          </div>
        </div>
      </div>
      
      <button className="fixed bottom-8 right-8 w-16 h-16 bg-primary-container rounded-full flex items-center justify-center text-on-primary-container floating-action z-50 group">
        <Plus size={32} className="group-hover:scale-110 transition-transform" />
      </button>
    </div>
  );
}

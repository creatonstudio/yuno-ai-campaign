import React, { useState, useEffect, useRef } from 'react';
import { Zap, Search, FileText, Wand2, CheckCircle, Play, AlertCircle, History, Code, X, Bell } from 'lucide-react';
import Markdown from 'react-markdown';

interface CampaignSchedule {
  id: string;
  date: string;
  time: string;
  repeat: string;
  campaignType: string;
  workspaceId: string;
  prompt: string;
  createdAt: string;
}

interface LogEntry {
  scheduleId: string;
  message: string;
  status: 'INFO' | 'ERROR' | 'SUCCESS';
  timestamp: string;
}

interface PastSimulation {
  id: string;
  campaignType: string;
  timestamp: string;
  status: string;
  logs: LogEntry[];
  artifact: any;
}

export function Simulation() {
  const [schedules, setSchedules] = useState<CampaignSchedule[]>([]);
  const [showTasks, setShowTasks] = useState(false);
  const [simulating, setSimulating] = useState<string | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [activeArtifact, setActiveArtifact] = useState<any>(null);
  const [pendingApproval, setPendingApproval] = useState<any>(null);
  
  const [currentStep, setCurrentStep] = useState(-1);
  const terminalEndRef = useRef<HTMLDivElement>(null);
  
  const [pastSimulations, setPastSimulations] = useState<PastSimulation[]>([
    {
      id: 'mock-1',
      campaignType: 'Economic Policy Update',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
      status: 'SUCCESS',
      logs: [
        { scheduleId: 'mock', message: 'Starting autonomous political campaign generation cycle...', status: 'INFO', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString() },
        { scheduleId: 'mock', message: 'Searching workspace for context: Economic Policy Update', status: 'INFO', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2 + 1000).toISOString() },
        { scheduleId: 'mock', message: 'Built context with 3 files. Required assets validated.', status: 'INFO', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2 + 2000).toISOString() },
        { scheduleId: 'mock', message: 'Generating Caption content...', status: 'INFO', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2 + 3000).toISOString() },
        { scheduleId: 'mock', message: 'Reviewing and Saving Artifact to Workspace...', status: 'INFO', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2 + 4000).toISOString() },
        { scheduleId: 'mock', message: 'Cycle completed successfully for event: Economic Policy Update', status: 'SUCCESS', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2 + 5000).toISOString() }
      ],
      artifact: {
        textContent: "## Economic Resilience Strategy\n\nFocus on middle-class tax cuts and infrastructure development. The recent data shows a strong positive reception in swing districts.",
        imageUrl: null
      }
    }
  ]);

  const activeRunRef = useRef<{ campaignType: string; logs: LogEntry[]; artifact: any }>({ campaignType: 'Manual Trigger', logs: [], artifact: null });

  useEffect(() => {
    fetch('/api/schedules')
      .then(res => res.json())
      .then(data => setSchedules(data))
      .catch(console.error);

    const eventSource = new EventSource('/api/simulation/logs');
    
    eventSource.addEventListener('log', (event) => {
      const log = JSON.parse(event.data);
      setLogs(prev => {
        const newLogs = [...prev, log];
        activeRunRef.current.logs = newLogs;
        return newLogs;
      });
      
      const msg = log.message.toLowerCase();
      if (msg.includes('starting')) setCurrentStep(0);
      else if (msg.includes('search') || msg.includes('context')) setCurrentStep(1);
      else if (msg.includes('caption') || msg.includes('drafting')) setCurrentStep(2);
      else if (msg.includes('image tool') || msg.includes('refining')) setCurrentStep(3);
      else if (msg.includes('saving') || msg.includes('telegram') || msg.includes('completed')) setCurrentStep(4);

      if (log.status === 'SUCCESS' || log.status === 'ERROR') {
        setSimulating(null);
        if (log.status === 'SUCCESS') setCurrentStep(4);
        
        setTimeout(() => {
          setPastSimulations(prev => [{
            id: crypto.randomUUID(),
            campaignType: activeRunRef.current.campaignType,
            timestamp: new Date().toISOString(),
            status: log.status,
            logs: activeRunRef.current.logs,
            artifact: activeRunRef.current.artifact
          }, ...prev]);
        }, 500);
      }
    });

    eventSource.addEventListener('artifact', (event) => {
      const data = JSON.parse(event.data);
      setActiveArtifact(data.artifact);
      activeRunRef.current.artifact = data.artifact;
    });

    eventSource.addEventListener('pending_image_approval', (event) => {
      const data = JSON.parse(event.data);
      setPendingApproval(data);
    });

    return () => {
      eventSource.close();
    };
  }, []);

  const handleApproveImage = async (approved: boolean) => {
    if (!pendingApproval) return;
    try {
      await fetch('/api/simulation/approve-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scheduleId: pendingApproval.scheduleId,
          approved
        })
      });
      setPendingApproval(null);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (terminalEndRef.current) {
      const container = terminalEndRef.current.parentElement;
      if (container) {
        container.scrollTo({
          top: container.scrollHeight,
          behavior: 'smooth'
        });
      }
    }
  }, [logs]);

  const handleSimulate = async (id: string) => {
    setSimulating(id);
    setActiveArtifact(null);
    setLogs([]); 
    setCurrentStep(-1);
    
    const schedule = schedules.find(s => s.id === id);
    activeRunRef.current = { campaignType: schedule?.campaignType || 'Manual Task', logs: [], artifact: null };

    try {
      await fetch(`/api/schedules/${id}/simulate`, { method: 'POST' });
      setShowTasks(false);
    } catch (e) {
      console.error(e);
      alert('Failed to trigger simulation.');
      setSimulating(null);
    }
  };

  const viewPastSimulation = (sim: PastSimulation) => {
    setLogs(sim.logs);
    setActiveArtifact(sim.artifact);
    setCurrentStep(4);
  };

  const steps = [
    { icon: Zap, label: 'Triggered' },
    { icon: Search, label: 'Analysis' },
    { icon: FileText, label: 'Drafting' },
    { icon: Wand2, label: 'Refinement' },
    { icon: CheckCircle, label: 'Task Finish' },
  ];

  return (
    <div className="flex flex-col h-full relative overflow-hidden p-6 gap-6">
      {/* Header Layer (Static) */}
      <div className="flex justify-between items-start shrink-0">
        <div>
          <h2 className="text-4xl font-bold text-white mb-2">Simulation Engine</h2>
          <p className="text-on-surface-variant text-base">Run predictive models and generate strategic AI artifacts based on current telemetry.</p>
        </div>
        <div className="flex gap-4">
           <button className="w-10 h-10 rounded-full border border-white/10 bg-surface-container-highest flex items-center justify-center text-on-surface-variant hover:text-white transition-colors">
             <Bell size={18} />
           </button>
           <div className="w-10 h-10 rounded-full border border-primary/30 bg-primary/20"></div>
        </div>
      </div>
      
      {/* Main Content Area */}
      <div className="flex-1 flex gap-6 min-h-0 overflow-hidden">
        
        {/* Left Column: Flow & History */}
        <div className="w-[320px] flex flex-col gap-6 shrink-0 h-full">
           <button onClick={() => setShowTasks(true)} className="w-full glass-panel rounded-2xl p-6 flex flex-col items-center justify-center group hover:bg-primary/10 transition-all border border-white/10 hover:border-primary/50 relative overflow-hidden shrink-0 cursor-pointer shadow-lg hover:shadow-primary/20">
              <div className="absolute inset-0 bg-primary/20 blur-[30px] opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <Play size={32} className={`text-primary mb-3 transition-transform ${simulating ? 'animate-pulse scale-110' : 'group-hover:scale-110'}`} fill="currentColor" />
              <span className="text-white font-bold tracking-widest uppercase relative z-10 text-sm">
                 {simulating ? 'Running...' : 'Trigger Simulation'}
              </span>
           </button>

           <div className="glass-panel rounded-2xl p-5 flex flex-col shrink-0">
              <h3 className="text-[10px] text-primary uppercase font-bold tracking-widest mb-4">Execution Status</h3>
              <div className="flex flex-col gap-0 relative">
                 {steps.map((step, i) => {
                   const isActive = i === currentStep;
                   const isPast = i < currentStep;
                   return (
                     <div key={i} className="flex items-start gap-4 relative group">
                       <div className="flex flex-col items-center">
                         <div className={`w-8 h-8 rounded-full flex items-center justify-center relative z-10 transition-colors ${
                           isActive ? 'bg-primary/20 border border-primary text-primary shadow-[0_0_10px_rgba(0,117,255,0.4)]' : 
                           isPast ? 'bg-tertiary/20 border border-tertiary/50 text-tertiary' : 
                           'bg-surface-container-highest border border-white/10 text-on-surface-variant'
                         }`}>
                           <step.icon size={14} className={isActive ? 'animate-pulse' : ''} />
                         </div>
                         {i < 4 && (
                           <div className={`w-px h-6 my-1 transition-colors ${isPast ? 'bg-tertiary/50' : 'bg-white/10'}`}></div>
                         )}
                       </div>
                       <div className="pt-1.5">
                         <span className={`text-[11px] font-semibold tracking-wide transition-colors ${
                           isActive ? 'text-primary' : isPast ? 'text-tertiary' : 'text-on-surface-variant'
                         }`}>{step.label}</span>
                       </div>
                     </div>
                   );
                 })}
              </div>
           </div>

           <div className="glass-panel rounded-2xl p-5 flex flex-col flex-1 min-h-0 overflow-hidden">
              <h3 className="text-[10px] text-on-surface-variant uppercase tracking-[0.05em] font-semibold mb-4 flex items-center gap-2">
                <History size={14} /> Recent
              </h3>
              <div className="flex-1 overflow-y-auto space-y-3 pr-2">
                {pastSimulations.map(sim => (
                  <div 
                    key={sim.id} 
                    className="p-3 rounded-xl bg-surface-variant/30 border border-white/5 hover:bg-white/5 transition-colors cursor-pointer group flex flex-col gap-1" 
                    onClick={() => viewPastSimulation(sim)}
                  >
                    <div className="flex justify-between items-start">
                      <h4 className="font-bold text-xs text-white group-hover:text-primary transition-colors line-clamp-1 pr-2">{sim.campaignType}</h4>
                      <span className={`text-[9px] px-1.5 py-0.5 rounded shrink-0 ${sim.status === 'SUCCESS' ? 'bg-tertiary/20 text-tertiary' : 'bg-error/20 text-error'}`}>{sim.status}</span>
                    </div>
                    <p className="text-[10px] text-on-surface-variant">{new Date(sim.timestamp).toLocaleTimeString()}</p>
                  </div>
                ))}
              </div>
           </div>
        </div>

        {/* Right Column: Terminal & Artifact View */}
        <div className="flex-1 flex flex-col gap-6 h-full min-w-0">
          
          {/* Terminal Logs */}
          <div className="h-[35%] bg-[#090b0f] rounded-2xl p-5 border border-white/5 flex flex-col shadow-inner shrink-0">
            <div className="flex items-center justify-between mb-4 text-on-surface-variant/70 border-b border-white/10 pb-3 shrink-0">
              <div className="flex items-center gap-2 font-mono text-[11px]">
                 <Code size={14} /> <span>System Execution Logs</span>
              </div>
              {simulating && <span className="text-[9px] bg-primary/20 text-primary px-2 py-0.5 rounded uppercase animate-pulse">Active</span>}
            </div>
            <div className="flex-1 overflow-y-auto space-y-2.5 pr-2 font-mono text-[11px]">
              {logs.length === 0 ? (
                <div className="text-on-surface-variant/50 italic h-full flex items-center justify-center">Waiting for simulation to start...</div>
              ) : (
                logs.map((log, i) => (
                  <div key={i} className={`flex gap-3 ${log.status === 'ERROR' ? 'text-error' : log.status === 'SUCCESS' ? 'text-tertiary' : 'text-primary/80'} leading-relaxed animate-in fade-in slide-in-from-bottom-2 duration-300`}>
                    <span className="text-on-surface-variant/50 shrink-0 select-none">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                    <span className="break-words">
                      {log.message.includes('Error') ? <AlertCircle size={12} className="inline mr-1" /> : null}
                      {log.message.includes('SUCCESS') || log.status === 'SUCCESS' ? <CheckCircle size={12} className="inline mr-1 text-tertiary" /> : null}
                      {log.message}
                    </span>
                  </div>
                ))
              )}
              <div ref={terminalEndRef} />
            </div>
          </div>

          {/* Artifact Viewer */}
          <div className="flex-1 glass-panel rounded-2xl p-6 border border-white/5 flex flex-col shadow-inner min-h-0">
            <div className="flex items-center gap-2 mb-5 text-on-surface border-b border-white/10 pb-3 shrink-0">
              <CheckCircle size={16} className="text-tertiary" /> <span className="font-bold text-sm tracking-wide uppercase">Generated Artifact</span>
            </div>
            <div className="flex-1 overflow-y-auto pr-2">
              {!activeArtifact ? (
                <div className="h-full flex items-center justify-center text-on-surface-variant/50 italic text-sm">
                  Artifact will appear here once generation completes...
                </div>
              ) : (
                <div className="flex flex-col gap-6 animate-in fade-in duration-500 pb-6 max-w-4xl mx-auto">
                  {activeArtifact.imageUrl && (
                    <div className="bg-black/30 rounded-xl p-4 border border-white/5 flex flex-col items-center">
                      <img src={activeArtifact.imageUrl} alt="Generated Asset" className="w-full max-w-[400px] rounded-lg shadow-lg border border-white/10" />
                    </div>
                  )}
                  <div className="bg-black/20 rounded-xl p-6 border border-white/5">
                     <div className="prose prose-invert prose-sm max-w-none markdown-body text-on-surface-variant/90 leading-relaxed">
                       <Markdown>{activeArtifact.textContent}</Markdown>
                     </div>
                  </div>
                </div>
              )}
            </div>
          </div>
          
        </div>
      </div>

      {/* Task Modal Overlay */}
      {showTasks && (
        <div className="absolute inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="glass-panel p-6 rounded-2xl w-full max-w-lg border border-white/10 shadow-2xl relative bg-surface-container">
            <button 
              onClick={() => setShowTasks(false)}
              className="absolute top-4 right-4 text-on-surface-variant hover:text-white"
            >
              <X size={20} />
            </button>
            <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <Zap className="text-primary" size={24} />
              Trigger Next Scheduled Task
            </h3>
            
            <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2">
              {schedules.length === 0 ? (
                <div className="text-center py-8 text-on-surface-variant">
                  No scheduled tasks found. Create one in the Calendar.
                </div>
              ) : (
                schedules.map(schedule => (
                  <div key={schedule.id} className="p-4 rounded-xl bg-surface-variant/30 border border-white/5 hover:bg-white/5 transition-colors group">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-bold text-primary">{schedule.campaignType}</h4>
                      <div className="flex gap-2">
                        <span className="text-[10px] bg-primary/20 text-primary px-2 py-0.5 rounded uppercase">{schedule.repeat}</span>
                        <span className="text-[10px] bg-white/10 text-on-surface-variant px-2 py-0.5 rounded">{schedule.date} {schedule.time}</span>
                      </div>
                    </div>
                    <p className="text-xs text-on-surface-variant mb-4 line-clamp-2">{schedule.prompt}</p>
                    <button 
                      onClick={() => handleSimulate(schedule.id)}
                      disabled={simulating === schedule.id}
                      className="w-full bg-primary/10 hover:bg-primary/20 text-primary font-bold text-sm py-2 rounded border border-primary/20 transition-colors disabled:opacity-50"
                    >
                      {simulating === schedule.id ? 'Simulating...' : 'Simulate Now'}
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Image Approval Modal Overlay */}
      {pendingApproval && (
        <div className="absolute inset-0 bg-background/90 backdrop-blur-md z-[60] flex items-center justify-center p-6">
          <div className="glass-panel p-6 rounded-2xl w-full max-w-4xl border border-white/10 shadow-2xl relative bg-surface-container flex flex-col max-h-[90vh]">
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2 shrink-0">
              <Wand2 className="text-primary" size={24} />
              Confirm Image Generation API Payload
            </h3>
            
            <div className="space-y-4 overflow-y-auto pr-2 flex-1 min-h-0 text-sm">
               <div className="bg-black/30 p-4 rounded-lg border border-white/5 overflow-x-auto">
                 <p className="text-on-surface-variant text-xs mb-3 italic">This is the exact multimodal payload that will be sent to the Image Generation Agent:</p>
                 <pre className="text-white/90 font-mono text-[11px] whitespace-pre-wrap leading-relaxed">
{JSON.stringify(pendingApproval.previewPayload, null, 2)}
                 </pre>
               </div>
            </div>
            
            <div className="flex gap-4 mt-6 shrink-0 pt-4 border-t border-white/10">
              <button 
                onClick={() => handleApproveImage(false)}
                className="flex-1 bg-error/10 hover:bg-error/20 text-error font-bold text-sm py-3 rounded-lg transition-colors"
              >
                Reject & Abort
              </button>
              <button 
                onClick={() => handleApproveImage(true)}
                className="flex-1 bg-primary text-background font-bold text-sm py-3 rounded-lg transition-colors hover:bg-primary/90 shadow-[0_0_15px_rgba(var(--primary),0.3)]"
              >
                Approve & Generate Image
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}



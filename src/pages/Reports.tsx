import React from 'react';
import { Brain, TrendingUp, ArrowRight, AtSign, MessageSquare, FileText, Frown, Smile, Meh } from 'lucide-react';

export function Reports() {
  return (
    <div className="pb-12 h-full flex flex-col">
      <h2 className="text-3xl font-bold text-white glow-text mb-8">Sentiment & Reports</h2>
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-card-gap">
        {/* Top Section */}
        <div className="xl:col-span-12 glass-panel rounded-2xl p-6 relative overflow-hidden">
          <div className="absolute -right-20 -top-20 w-64 h-64 bg-primary/20 rounded-full blur-[80px] pointer-events-none"></div>
          <div className="flex items-start gap-4 relative z-10">
            <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30 shrink-0">
              <Brain className="text-primary" size={24} />
            </div>
            <div>
              <h3 className="text-[12px] text-primary uppercase tracking-[0.05em] mb-2 font-semibold">AI Sentiment Executive Summary</h3>
              <p className="text-base text-white/90 leading-relaxed max-w-4xl">
                Over the past 72 hours, public perception has stabilized with a <span className="text-tertiary font-semibold">positive upward trend</span> following the recent town hall broadcast. Core demographics show increased engagement in economic policy discussions, though there remains localized friction regarding infrastructure proposals in the Northeast sector. Overall brand trust index is currently resilient at <span className="text-white font-bold text-lg">78.4%</span>.
              </p>
            </div>
          </div>
        </div>

        {/* Middle Section */}
        <div className="xl:col-span-8 glass-panel rounded-2xl p-6 flex flex-col justify-between">
          <h3 className="text-[12px] text-on-surface-variant uppercase tracking-[0.05em] mb-6 font-semibold">Real-time Sentiment Distribution</h3>
          <div className="flex flex-col md:flex-row items-center justify-around gap-8">
            <div className="relative w-48 h-48 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <path className="text-surface-container-highest" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeDasharray="100, 100" strokeWidth="3"></path>
                <path className="text-error" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeDasharray="15, 100" strokeWidth="3"></path>
                <path className="text-outline" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeDasharray="40, 100" strokeDashoffset="-15" strokeWidth="3"></path>
                <path className="text-tertiary" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeDasharray="60, 100" strokeDashoffset="-40" strokeWidth="3" style={{ filter: 'drop-shadow(0 0 4px rgba(70,224,153,0.5))' }}></path>
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-2xl font-bold text-white">60%</span>
                <span className="text-xs text-tertiary">Positive</span>
              </div>
            </div>
            <div className="flex flex-col gap-4 w-full md:w-auto">
              <div className="flex items-center justify-between gap-8 p-3 rounded-lg bg-surface-container-highest/30 border border-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-tertiary shadow-[0_0_8px_rgba(70,224,153,0.6)] shrink-0"></div>
                  <span className="text-sm text-white">Positive</span>
                </div>
                <span className="text-lg font-bold text-white">12,450</span>
              </div>
              <div className="flex items-center justify-between gap-8 p-3 rounded-lg bg-surface-container-highest/30 border border-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-outline shrink-0"></div>
                  <span className="text-sm text-white">Neutral</span>
                </div>
                <span className="text-lg font-bold text-white">5,320</span>
              </div>
              <div className="flex items-center justify-between gap-8 p-3 rounded-lg bg-surface-container-highest/30 border border-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-error shadow-[0_0_8px_rgba(255,180,171,0.6)] shrink-0"></div>
                  <span className="text-sm text-white">Negative</span>
                </div>
                <span className="text-lg font-bold text-white">2,981</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side Stats */}
        <div className="xl:col-span-4 flex flex-col gap-card-gap">
          <div className="glass-panel rounded-2xl p-6 relative overflow-hidden group flex-1">
            <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-primary/10 rounded-full blur-[30px] group-hover:bg-primary/20 transition-all"></div>
            <h3 className="text-[12px] text-on-surface-variant uppercase tracking-[0.05em] mb-2 font-semibold">Engagement Rate</h3>
            <div className="flex items-end gap-3 mt-4">
              <span className="text-5xl font-bold text-white tracking-tight">14.2%</span>
              <span className="text-sm text-tertiary flex items-center mb-2 font-semibold"><TrendingUp size={16} className="mr-1" /> +2.4%</span>
            </div>
          </div>
          <div className="glass-panel rounded-2xl p-6 relative overflow-hidden group flex-1">
            <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-tertiary/10 rounded-full blur-[30px] group-hover:bg-tertiary/20 transition-all"></div>
            <h3 className="text-[12px] text-on-surface-variant uppercase tracking-[0.05em] mb-2 font-semibold">Brand Reach (24h)</h3>
            <div className="flex items-end gap-3 mt-4">
              <span className="text-5xl font-bold text-white tracking-tight">2.4M</span>
              <span className="text-sm text-tertiary flex items-center mb-2 font-semibold"><TrendingUp size={16} className="mr-1" /> +8.1%</span>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="xl:col-span-12 glass-panel rounded-2xl p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-[12px] text-on-surface-variant uppercase tracking-[0.05em] font-semibold">Priority Interactions Required</h3>
            <button className="text-primary hover:text-white text-sm flex items-center gap-1 transition-colors font-medium">
              View All <ArrowRight size={16} />
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="py-3 px-4 text-[12px] text-on-surface-variant font-semibold uppercase tracking-[0.05em]">Source / User</th>
                  <th className="py-3 px-4 text-[12px] text-on-surface-variant font-semibold uppercase tracking-[0.05em]">Content Excerpt</th>
                  <th className="py-3 px-4 text-[12px] text-on-surface-variant font-semibold uppercase tracking-[0.05em] text-center">Influence Score</th>
                  <th className="py-3 px-4 text-[12px] text-on-surface-variant font-semibold uppercase tracking-[0.05em] text-center">AI Sentiment</th>
                  <th className="py-3 px-4 text-[12px] text-on-surface-variant font-semibold uppercase tracking-[0.05em] text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                <tr className="hover:bg-white/5 transition-colors group">
                  <td className="py-4 px-4 w-1/4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400 shrink-0">
                        <AtSign size={16} />
                      </div>
                      <div className="overflow-hidden">
                        <div className="text-sm font-semibold text-white truncate">@TechPolicyInsider</div>
                        <div className="text-xs text-on-surface-variant truncate">X (Twitter)</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4 w-2/5">
                    <p className="text-sm text-white/80 line-clamp-2 leading-relaxed">The new tech regulation proposal misses the mark on AI safety frameworks. We need clarity.</p>
                  </td>
                  <td className="py-4 px-4 text-center">
                    <div className="inline-flex items-center justify-center px-2 py-1 rounded bg-error/20 border border-error/30 text-error text-[12px] font-semibold tracking-wide">
                      High 92
                    </div>
                  </td>
                  <td className="py-4 px-4 text-center">
                    <div className="flex items-center justify-center gap-1 text-error">
                      <Frown size={16} />
                      <span className="text-[12px] font-bold">-45</span>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <button className="px-4 py-2 rounded bg-transparent border border-primary text-primary text-sm hover:bg-primary/10 transition-colors font-medium">Draft Reply</button>
                  </td>
                </tr>
                
                <tr className="hover:bg-white/5 transition-colors group">
                  <td className="py-4 px-4 w-1/4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
                        <MessageSquare size={16} />
                      </div>
                      <div className="overflow-hidden">
                        <div className="text-sm font-semibold text-white truncate">Local Union 404</div>
                        <div className="text-xs text-on-surface-variant truncate">Community Board</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4 w-2/5">
                    <p className="text-sm text-white/80 line-clamp-2 leading-relaxed">Appreciate the detailed breakdown of the infrastructure bill. When does localized funding start?</p>
                  </td>
                  <td className="py-4 px-4 text-center">
                    <div className="inline-flex items-center justify-center px-2 py-1 rounded bg-tertiary/20 border border-tertiary/30 text-tertiary text-[12px] font-semibold tracking-wide">
                      Med 68
                    </div>
                  </td>
                  <td className="py-4 px-4 text-center">
                    <div className="flex items-center justify-center gap-1 text-tertiary">
                      <Smile size={16} />
                      <span className="text-[12px] font-bold">+65</span>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <button className="px-4 py-2 rounded bg-transparent border border-primary text-primary text-sm hover:bg-primary/10 transition-colors font-medium">Draft Reply</button>
                  </td>
                </tr>
                
                <tr className="hover:bg-white/5 transition-colors group">
                  <td className="py-4 px-4 w-1/4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-orange-500/20 flex items-center justify-center text-orange-400 shrink-0">
                        <FileText size={16} />
                      </div>
                      <div className="overflow-hidden">
                        <div className="text-sm font-semibold text-white truncate">Daily Tribune Ed.</div>
                        <div className="text-xs text-on-surface-variant truncate">News Portal</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4 w-2/5">
                    <p className="text-sm text-white/80 line-clamp-2 leading-relaxed">Editorial: The fiscal implications of the recent policy shift remain ambiguous at best.</p>
                  </td>
                  <td className="py-4 px-4 text-center">
                    <div className="inline-flex items-center justify-center px-2 py-1 rounded bg-error/20 border border-error/30 text-error text-[12px] font-semibold tracking-wide">
                      High 88
                    </div>
                  </td>
                  <td className="py-4 px-4 text-center">
                    <div className="flex items-center justify-center gap-1 text-outline">
                      <Meh size={16} />
                      <span className="text-[12px] font-bold">-10</span>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <button className="px-4 py-2 rounded bg-transparent border border-primary text-primary text-sm hover:bg-primary/10 transition-colors font-medium">Draft Reply</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

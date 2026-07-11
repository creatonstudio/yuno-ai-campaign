import React, { useState, useEffect } from 'react';
import { Instagram, LogIn, Loader2, MessageCircle, RefreshCw, BarChart2, Hash, ThumbsUp, ThumbsDown, AlertTriangle, ShieldAlert, Heart, Calendar } from 'lucide-react';

interface InstagramPost {
  id: string;
  caption: string;
  thumbnail_url: string;
  timestamp: string;
  comments_count: number;
}

interface Analytics {
  totalComments: number;
  processedCount: number;
  sentiment: { supportive: number; neutral: number; critical: number };
  constructiveCount: number;
  emotions: [string, number][];
  topics: [string, number][];
  tags: [string, number][];
}

interface Comment {
  instagram_comment_id: string;
  username: string;
  text: string;
  timestamp: string;
  processed: boolean;
  classification?: {
    sentiment: string;
    emotion: string;
    constructive: boolean;
    toxicity: string;
    topic: string;
    summary: string;
    secondary_tags: string[];
    confidence: number;
  }
}

export function Reports() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [posts, setPosts] = useState<InstagramPost[]>([]);
  const [selectedPost, setSelectedPost] = useState<InstagramPost | null>(null);
  
  const [comments, setComments] = useState<Comment[]>([]);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  
  const [syncing, setSyncing] = useState(false);
  const [processingState, setProcessingState] = useState({ isRunning: false, progress: 0 });
  const [activeTab, setActiveTab] = useState<'analytics' | 'explorer'>('analytics');
  
  // Filter state
  const [filterSentiment, setFilterSentiment] = useState('all');
  const [filterTopic, setFilterTopic] = useState('all');

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const res = await fetch('/api/instagram/status');
      const data = await res.json();
      setIsAuthenticated(data.isAuthenticated);
      if (data.isAuthenticated) fetchPosts();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    setLoading(true);
    try {
      // Simulate OAuth flow
      await new Promise(r => setTimeout(r, 800));
      await fetch('/api/instagram/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accessToken: 'mock_token' })
      });
      setIsAuthenticated(true);
      fetchPosts();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchPosts = async () => {
    const res = await fetch('/api/instagram/posts');
    const data = await res.json();
    setPosts(data);
  };

  const handleSelectPost = async (post: InstagramPost) => {
    setSelectedPost(post);
    fetchCommentsAndAnalytics(post.id);
  };

  const fetchCommentsAndAnalytics = async (postId: string) => {
    const [comRes, statsRes, pollRes] = await Promise.all([
      fetch(`/api/instagram/posts/${postId}/comments`),
      fetch(`/api/instagram/posts/${postId}/analytics`),
      fetch(`/api/instagram/posts/${postId}/process-status`)
    ]);
    
    setComments(await comRes.json());
    const stats = await statsRes.json();
    setAnalytics(stats.processedCount > 0 ? stats : null);
    
    const poll = await pollRes.json();
    setProcessingState({ isRunning: poll.isRunning, progress: poll.progress });
    
    if (poll.isRunning) {
      startPolling(postId);
    }
  };

  const handleSyncComments = async () => {
    if (!selectedPost) return;
    setSyncing(true);
    await fetch(`/api/instagram/posts/${selectedPost.id}/sync`, { method: 'POST' });
    setSyncing(false);
    fetchCommentsAndAnalytics(selectedPost.id);
  };

  const handleProcessComments = async () => {
    if (!selectedPost) return;
    await fetch(`/api/instagram/posts/${selectedPost.id}/process`, { method: 'POST' });
    setProcessingState({ isRunning: true, progress: 0 });
    startPolling(selectedPost.id);
  };

  const startPolling = (postId: string) => {
    const interval = setInterval(async () => {
      const res = await fetch(`/api/instagram/posts/${postId}/process-status`);
      const data = await res.json();
      setProcessingState({ isRunning: data.isRunning, progress: data.progress });
      
      if (!data.isRunning) {
        clearInterval(interval);
        fetchCommentsAndAnalytics(postId);
      }
    }, 2000);
  };

  if (loading) {
    return (
      <div className="flex-1 p-8 flex items-center justify-center">
        <Loader2 className="animate-spin text-primary w-8 h-8" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex-1 p-8 flex items-center justify-center">
        <div className="glass-panel p-10 rounded-3xl max-w-md text-center">
          <div className="w-20 h-20 bg-gradient-to-tr from-pink-500 via-purple-500 to-yellow-500 rounded-full mx-auto flex items-center justify-center mb-6 shadow-xl">
            <Instagram size={36} className="text-white" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Instagram Intelligence</h2>
          <p className="text-on-surface-variant mb-8 text-sm leading-relaxed">
            Connect your Instagram Business or Creator account to analyze audience sentiment, extract actionable feedback, and categorize discussions automatically.
          </p>
          <button 
            onClick={handleLogin}
            className="w-full bg-[#1877F2] hover:bg-[#1877F2]/90 text-white font-bold py-3 px-6 rounded-xl flex items-center justify-center gap-3 transition-colors shadow-lg"
          >
            <LogIn size={20} />
            Connect via Meta
          </button>
        </div>
      </div>
    );
  }

  if (!selectedPost) {
    return (
      <div className="flex-1 p-8 overflow-y-auto">
        <h2 className="text-2xl font-bold text-white mb-6">Select a Post to Analyze</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map(post => (
            <div 
              key={post.id} 
              onClick={() => handleSelectPost(post)}
              className="glass-panel rounded-2xl overflow-hidden cursor-pointer hover:border-primary/50 hover:shadow-[0_0_20px_rgba(var(--primary),0.15)] transition-all group"
            >
              <div className="h-48 overflow-hidden relative">
                <img src={post.thumbnail_url} alt="Post thumbnail" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
                <div className="absolute bottom-4 left-4 right-4 flex justify-between text-white text-sm">
                  <span className="flex items-center gap-1"><Calendar size={14} /> {new Date(post.timestamp).toLocaleDateString()}</span>
                  <span className="flex items-center gap-1"><MessageCircle size={14} /> {post.comments_count}</span>
                </div>
              </div>
              <div className="p-4">
                <p className="text-sm text-white/80 line-clamp-3">{post.caption}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Filter logic
  const uniqueTopics = Array.from(new Set(comments.filter(c => c.classification).map(c => c.classification!.topic)));
  
  const filteredComments = comments.filter(c => {
    if (!c.classification) return false;
    if (filterSentiment !== 'all' && c.classification.sentiment.toLowerCase() !== filterSentiment) return false;
    if (filterTopic !== 'all' && c.classification.topic !== filterTopic) return false;
    return true;
  });

  return (
    <div className="flex-1 flex flex-col h-screen overflow-hidden">
      {/* Header */}
      <div className="border-b border-white/5 bg-surface/50 backdrop-blur-md p-6 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setSelectedPost(null)}
            className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-white transition-colors"
          >
            &larr;
          </button>
          <div>
            <h2 className="text-xl font-bold text-white">Post Analysis</h2>
            <p className="text-xs text-on-surface-variant truncate max-w-md">{selectedPost.caption}</p>
          </div>
        </div>
        
        <div className="flex gap-3">
          <button 
            onClick={handleSyncComments}
            disabled={syncing || processingState.isRunning}
            className="bg-white/5 hover:bg-white/10 text-white font-medium py-2 px-4 rounded-lg flex items-center gap-2 transition-colors disabled:opacity-50 text-sm border border-white/10"
          >
            {syncing ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />}
            Sync Comments
          </button>
          <button 
            onClick={handleProcessComments}
            disabled={processingState.isRunning || comments.length === 0 || comments.every(c => c.processed)}
            className="bg-primary hover:bg-primary/90 text-background font-bold py-2 px-4 rounded-lg flex items-center gap-2 transition-colors disabled:opacity-50 text-sm shadow-[0_0_15px_rgba(var(--primary),0.2)]"
          >
            {processingState.isRunning ? <Loader2 size={16} className="animate-spin" /> : <BarChart2 size={16} />}
            Process with AI
          </button>
        </div>
      </div>

      {processingState.isRunning && (
        <div className="bg-primary/10 border-b border-primary/20 p-3 shrink-0">
          <div className="flex items-center justify-between mb-2">
            <span className="text-primary text-sm font-bold flex items-center gap-2">
              <Loader2 size={14} className="animate-spin" /> Analyzing via OpenRouter...
            </span>
            <span className="text-primary font-mono text-sm">{processingState.progress}%</span>
          </div>
          <div className="h-1.5 bg-black/50 rounded-full overflow-hidden">
            <div 
              className="h-full bg-primary transition-all duration-300 rounded-full" 
              style={{ width: `${processingState.progress}%` }}
            ></div>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-6">
        {comments.length === 0 ? (
          <div className="text-center py-20 text-on-surface-variant">
            <MessageCircle size={48} className="mx-auto mb-4 opacity-50" />
            <p>No comments downloaded yet. Click "Sync Comments" to begin.</p>
          </div>
        ) : (
          <div className="max-w-6xl mx-auto space-y-6">
            
            {/* Tabs */}
            {analytics && (
              <div className="flex gap-4 border-b border-white/5 pb-4">
                <button 
                  onClick={() => setActiveTab('analytics')}
                  className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${activeTab === 'analytics' ? 'bg-primary/10 text-primary border border-primary/20' : 'text-on-surface-variant hover:text-white'}`}
                >
                  Dashboard
                </button>
                <button 
                  onClick={() => setActiveTab('explorer')}
                  className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${activeTab === 'explorer' ? 'bg-primary/10 text-primary border border-primary/20' : 'text-on-surface-variant hover:text-white'}`}
                >
                  Comment Explorer ({comments.filter(c => c.classification).length})
                </button>
              </div>
            )}

            {activeTab === 'analytics' && analytics && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                {/* Stats row 1 */}
                <div className="glass-panel p-6 rounded-2xl flex flex-col justify-center">
                  <h4 className="text-on-surface-variant text-xs uppercase tracking-wider font-bold mb-4">Total Processed</h4>
                  <div className="text-4xl font-black text-white">{analytics.processedCount} <span className="text-lg text-on-surface-variant font-normal">/ {analytics.totalComments}</span></div>
                </div>
                
                <div className="glass-panel p-6 rounded-2xl md:col-span-2">
                  <h4 className="text-on-surface-variant text-xs uppercase tracking-wider font-bold mb-4">Sentiment Breakdown</h4>
                  <div className="flex h-12 rounded-lg overflow-hidden gap-1 bg-black/20 p-1">
                    <div className="bg-emerald-500/80 h-full rounded-md flex items-center justify-center font-bold text-white text-sm transition-all" style={{ width: `${analytics.sentiment.supportive}%` }}>
                      {analytics.sentiment.supportive > 10 ? `${analytics.sentiment.supportive}%` : ''}
                    </div>
                    <div className="bg-blue-500/80 h-full rounded-md flex items-center justify-center font-bold text-white text-sm transition-all" style={{ width: `${analytics.sentiment.neutral}%` }}>
                      {analytics.sentiment.neutral > 10 ? `${analytics.sentiment.neutral}%` : ''}
                    </div>
                    <div className="bg-rose-500/80 h-full rounded-md flex items-center justify-center font-bold text-white text-sm transition-all" style={{ width: `${analytics.sentiment.critical}%` }}>
                      {analytics.sentiment.critical > 10 ? `${analytics.sentiment.critical}%` : ''}
                    </div>
                  </div>
                  <div className="flex justify-between mt-3 text-xs font-medium">
                    <span className="text-emerald-400 flex items-center gap-1"><ThumbsUp size={12}/> Supportive</span>
                    <span className="text-blue-400">Neutral</span>
                    <span className="text-rose-400 flex items-center gap-1">Critical <ThumbsDown size={12}/></span>
                  </div>
                </div>

                {/* Insights Row */}
                <div className="glass-panel p-6 rounded-2xl">
                  <h4 className="text-on-surface-variant text-xs uppercase tracking-wider font-bold mb-4">Top Topics</h4>
                  <div className="space-y-3">
                    {analytics.topics.map(([topic, count], i) => (
                      <div key={i} className="flex justify-between items-center text-sm">
                        <span className="text-white truncate pr-4">{topic}</span>
                        <span className="bg-white/10 px-2 py-1 rounded text-xs text-on-surface-variant font-mono">{count}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="glass-panel p-6 rounded-2xl">
                  <h4 className="text-on-surface-variant text-xs uppercase tracking-wider font-bold mb-4">Dominant Emotions</h4>
                  <div className="space-y-3">
                    {analytics.emotions.map(([emotion, count], i) => (
                      <div key={i} className="flex justify-between items-center text-sm">
                        <span className="text-white truncate pr-4">{emotion}</span>
                        <span className="bg-white/10 px-2 py-1 rounded text-xs text-on-surface-variant font-mono">{count}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="glass-panel p-6 rounded-2xl bg-gradient-to-br from-surface-container to-primary/5 border-primary/20">
                  <h4 className="text-on-surface-variant text-xs uppercase tracking-wider font-bold mb-4 flex items-center gap-2">
                    <ShieldAlert size={14} className="text-primary"/> Actionable Intelligence
                  </h4>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-xl">
                      {analytics.constructiveCount}
                    </div>
                    <div className="text-sm text-white/80 leading-snug">
                      comments contain constructive feedback or policy suggestions.
                    </div>
                  </div>
                  <button 
                    onClick={() => { setActiveTab('explorer'); setFilterSentiment('critical'); }}
                    className="w-full py-2 bg-white/5 hover:bg-white/10 text-white text-xs rounded-lg font-medium transition-colors border border-white/10"
                  >
                    View Constructive Critics
                  </button>
                </div>
                
                {/* Secondary Tags */}
                <div className="glass-panel p-6 rounded-2xl md:col-span-3">
                  <h4 className="text-on-surface-variant text-xs uppercase tracking-wider font-bold mb-4 flex items-center gap-2">
                    <Hash size={14} /> Tag Cloud
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {analytics.tags.map(([tag, count], i) => (
                      <div key={i} className="bg-black/30 border border-white/5 px-3 py-1.5 rounded-full text-xs flex items-center gap-2">
                        <span className="text-white/80">{tag}</span>
                        <span className="text-primary font-mono opacity-80">{count}</span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            )}

            {(activeTab === 'explorer' || !analytics) && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                {analytics && (
                  <div className="flex gap-4 mb-6">
                    <select 
                      value={filterSentiment}
                      onChange={e => setFilterSentiment(e.target.value)}
                      className="bg-black/40 border border-white/10 text-white text-sm rounded-lg px-4 py-2 outline-none focus:border-primary transition-colors appearance-none"
                    >
                      <option value="all">All Sentiments</option>
                      <option value="supportive">Supportive</option>
                      <option value="neutral">Neutral</option>
                      <option value="critical">Critical</option>
                    </select>
                    
                    <select 
                      value={filterTopic}
                      onChange={e => setFilterTopic(e.target.value)}
                      className="bg-black/40 border border-white/10 text-white text-sm rounded-lg px-4 py-2 outline-none focus:border-primary transition-colors appearance-none"
                    >
                      <option value="all">All Topics</option>
                      {uniqueTopics.map((t, i) => <option key={i} value={t}>{t}</option>)}
                    </select>
                  </div>
                )}

                <div className="space-y-4">
                  {filteredComments.map(c => (
                    <div key={c.instagram_comment_id} className="glass-panel p-5 rounded-xl border border-white/5 hover:border-white/10 transition-colors">
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-gray-700 to-gray-500 flex items-center justify-center text-white text-xs font-bold uppercase">
                            {c.username.substring(0,2)}
                          </div>
                          <div>
                            <div className="text-sm font-bold text-white">@{c.username}</div>
                            <div className="text-[10px] text-on-surface-variant">{new Date(c.timestamp).toLocaleString()}</div>
                          </div>
                        </div>
                        
                        {c.classification && (
                          <div className="flex gap-2">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider
                              ${c.classification.sentiment === 'Supportive' ? 'bg-emerald-500/20 text-emerald-400' : 
                                c.classification.sentiment === 'Critical' ? 'bg-rose-500/20 text-rose-400' : 
                                'bg-blue-500/20 text-blue-400'}`}>
                              {c.classification.sentiment}
                            </span>
                            {c.classification.constructive && (
                              <span className="bg-primary/20 text-primary px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border border-primary/20">
                                Constructive
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                      
                      <p className="text-white/90 text-sm leading-relaxed mb-4">{c.text}</p>
                      
                      {c.classification ? (
                        <div className="bg-black/20 rounded-lg p-3 border border-white/5 space-y-2">
                          <div className="flex items-start gap-2">
                            <span className="text-[10px] text-on-surface-variant uppercase font-bold w-16 shrink-0 mt-0.5">Summary</span>
                            <span className="text-xs text-white/80">{c.classification.summary}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] text-on-surface-variant uppercase font-bold w-16 shrink-0">Topic</span>
                            <span className="text-xs text-white/80">{c.classification.topic}</span>
                            <span className="text-[10px] text-on-surface-variant uppercase font-bold w-16 shrink-0 ml-4">Emotion</span>
                            <span className="text-xs text-white/80">{c.classification.emotion}</span>
                          </div>
                          <div className="flex items-start gap-2 pt-1 border-t border-white/5 mt-2">
                            <span className="text-[10px] text-on-surface-variant uppercase font-bold w-16 shrink-0 mt-1">Tags</span>
                            <div className="flex flex-wrap gap-1">
                              {c.classification.secondary_tags.map((tag, i) => (
                                <span key={i} className="text-[10px] bg-white/5 text-on-surface-variant px-1.5 py-0.5 rounded">{tag}</span>
                              ))}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="bg-white/5 rounded-lg p-3 border border-white/5 border-dashed flex items-center justify-center text-xs text-on-surface-variant">
                          Pending AI Processing...
                        </div>
                      )}
                    </div>
                  ))}
                  
                  {filteredComments.length === 0 && (
                    <div className="text-center py-10 text-on-surface-variant">
                      No comments match the selected filters.
                    </div>
                  )}
                </div>
              </div>
            )}

          </div>
        )}
      </div>
    </div>
  );
}

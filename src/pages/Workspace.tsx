import React, { useState, useEffect } from 'react';
import { Folder, FolderOpen, FileText, Image as ImageIcon, UploadCloud, File, CheckCircle, Clock, FolderPlus, MoreVertical, Plus, ChevronRight, CornerDownRight, FileType2, Eye, Info, Trash2 } from 'lucide-react';
import Markdown from 'react-markdown';

interface WorkspaceFolder {
  id: string;
  parent_id: string | null;
  name: string;
  description: string;
  created_at: string;
}

interface WorkspaceFile {
  id: string;
  folder_id: string | null;
  title: string;
  type: string;
  storage_path: string;
  summary: string;
  description: string;
  priority: string;
  visibility: string;
  created_at: string;
}

export function Workspace() {
  const [folders, setFolders] = useState<WorkspaceFolder[]>([]);
  const [files, setFiles] = useState<WorkspaceFile[]>([]);
  const [activeFolderId, setActiveFolderId] = useState<string | null>(null);
  const [activeFileId, setActiveFileId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'metadata' | 'preview'>('metadata');
  const [loading, setLoading] = useState(true);

  // When a new folder is selected, clear active file
  useEffect(() => {
    setActiveFileId(null);
  }, [activeFolderId]);

  const fetchData = async () => {
    try {
      const [foldersRes, filesRes] = await Promise.all([
        fetch('/api/workspace/folders'),
        fetch('/api/workspace/files')
      ]);
      const fetchedFolders = await foldersRes.json();
      const fetchedFiles = await filesRes.json();
      setFolders(fetchedFolders);
      setFiles(fetchedFiles);
      if (fetchedFolders.length > 0 && !activeFolderId) {
        setActiveFolderId(fetchedFolders[0].id);
      }
    } catch (e) {
      console.error('Failed to load workspace data', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const createFolder = async (parentId: string | null) => {
    const name = prompt('Folder name:');
    if (!name) return;
    try {
      await fetch('/api/workspace/folders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ parent_id: parentId, name, description: '' })
      });
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  const deleteFolder = async (folderId: string) => {
    try {
      await fetch(`/api/workspace/folders/${folderId}`, { method: 'DELETE' });
      if (activeFolderId === folderId) setActiveFolderId(null);
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  const deleteFile = async (fileId: string) => {
    try {
      await fetch(`/api/workspace/files/${fileId}`, { method: 'DELETE' });
      if (activeFileId === fileId) setActiveFileId(null);
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  const [savingFileId, setSavingFileId] = useState<string | null>(null);

  const updateFileMetadata = async (fileId: string, updates: any) => {
    setSavingFileId(fileId);
    try {
      await fetch(`/api/workspace/files/${fileId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
      await fetchData();
    } catch (e) {
      console.error('Failed to update file metadata', e);
    } finally {
      setTimeout(() => setSavingFileId(null), 1000);
    }
  };

  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !activeFolderId) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder_id', activeFolderId);

    try {
      await fetch('/api/workspace/upload', {
        method: 'POST',
        body: formData
      });
      fetchData();
    } catch (e) {
      console.error('Upload failed', e);
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  // Helper to render folder tree
  const renderFolderTree = (parentId: string | null, depth = 0) => {
    const childFolders = folders.filter(f => f.parent_id === parentId);
    return childFolders.map(folder => (
      <div key={folder.id} className="flex flex-col">
        <div 
          onClick={() => setActiveFolderId(folder.id)}
          className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg cursor-pointer transition-colors ${activeFolderId === folder.id ? 'bg-primary/10 text-primary border border-primary/20' : 'text-on-surface-variant hover:bg-white/5 hover:text-on-surface'}`}
          style={{ marginLeft: `${depth * 12}px` }}
        >
          <div className="flex items-center gap-2">
            {activeFolderId === folder.id ? <FolderOpen size={16} /> : <Folder size={16} />}
            <span className="text-sm font-medium truncate max-w-[120px]">{folder.name}</span>
          </div>
          <button 
            onClick={(e) => { e.stopPropagation(); createFolder(folder.id); }}
            className="opacity-0 hover:opacity-100 hover:text-primary transition-opacity group-hover:opacity-100"
          >
            <Plus size={14} />
          </button>
        </div>
        {renderFolderTree(folder.id, depth + 1)}
      </div>
    ));
  };

  const activeFolder = folders.find(f => f.id === activeFolderId);
  const activeSubfolders = folders.filter(f => f.parent_id === activeFolderId);
  const activeFiles = files.filter(f => f.folder_id === activeFolderId);

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'image': return <ImageIcon className="text-primary" size={20} />;
      case 'pdf': return <FileType2 className="text-error" size={20} />;
      case 'docx': return <File className="text-secondary" size={20} />;
      default: return <FileText className="text-on-surface" size={20} />;
    }
  };

  if (loading) {
    return <div className="p-container-padding text-on-surface-variant">Loading workspace...</div>;
  }

  return (
    <div className="flex-1 flex gap-4 p-container-padding overflow-hidden h-full relative">
      <div className="w-1/4 max-w-[260px] glass-panel rounded-xl flex flex-col overflow-hidden shrink-0 z-10 relative bg-surface-container/40">
        <div className="p-3 border-b border-white/5 flex justify-between items-center">
          <h2 className="text-[11px] font-bold text-on-surface uppercase tracking-wider">Directories</h2>
          <button onClick={() => createFolder(null)} className="text-primary hover:text-white transition-colors">
            <FolderPlus size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-1.5 space-y-0.5 group">
          {renderFolderTree(null)}
        </div>
      </div>
      
      <div className="flex-1 flex flex-col min-w-0 z-10 relative">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-on-surface flex items-center gap-2">
            {activeFolder?.name || 'Workspace'}
          </h2>
          <div className="flex items-center gap-2">
            <button onClick={() => createFolder(activeFolderId)} className="bg-surface-variant hover:bg-white/10 text-on-surface px-3 py-1.5 rounded-lg font-bold text-sm flex items-center gap-2 transition-all">
              <FolderPlus size={16} />
              New Folder
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              style={{ display: 'none' }} 
              onChange={handleFileUpload} 
              accept=".pdf,.md,.txt,.png,.jpg,.jpeg,.docx" 
            />
            <button onClick={() => fileInputRef.current?.click()} disabled={uploading} className="bg-primary hover:bg-primary/90 text-on-primary-container px-3 py-1.5 rounded-lg font-bold text-sm flex items-center gap-2 transition-all glow-icon hover:scale-105 disabled:opacity-50">
              <UploadCloud size={16} />
              {uploading ? 'Uploading...' : 'Upload File'}
            </button>
          </div>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 overflow-y-auto pb-6 pr-2">
          {/* Subfolders */}
          {activeSubfolders.map(folder => (
             <div 
               key={folder.id} 
               onClick={() => setActiveFolderId(folder.id)}
               className="glass-panel rounded-xl p-3 flex flex-col gap-3 hover:-translate-y-1 hover:shadow-[0_8px_30px_rgba(175,198,255,0.15)] transition-all cursor-pointer group bg-surface-container/40"
             >
               <div className="flex justify-between items-start">
                 <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center border border-white/10 text-on-surface-variant group-hover:text-primary transition-colors">
                   <Folder size={20} />
                 </div>
                 <button onClick={(e) => { e.stopPropagation(); deleteFolder(folder.id); }} className="text-on-surface-variant hover:text-error opacity-0 group-hover:opacity-100 transition-opacity">
                   <Trash2 size={16} />
                 </button>
               </div>
               <div>
                 <h3 className="text-sm font-bold text-on-surface truncate">{folder.name}</h3>
                 <p className="text-[10px] text-on-surface-variant mt-0.5">Folder</p>
               </div>
             </div>
          ))}

          {/* Files */}
          {activeFiles.map(file => (
            <div 
              key={file.id} 
              onClick={() => setActiveFileId(file.id)}
              className={`glass-panel rounded-xl p-3 flex flex-col gap-3 hover:-translate-y-1 hover:shadow-[0_8px_30px_rgba(175,198,255,0.15)] transition-all cursor-pointer group ${activeFileId === file.id ? 'border-primary shadow-[0_0_15px_rgba(175,198,255,0.2)] bg-surface-container' : 'bg-surface-container/40'}`}
            >
              <div className="flex justify-between items-start">
                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
                  {getFileIcon(file.type)}
                </div>
                <button onClick={(e) => { e.stopPropagation(); deleteFile(file.id); }} className="text-on-surface-variant hover:text-error opacity-0 group-hover:opacity-100 transition-opacity">
                  <Trash2 size={16} />
                </button>
              </div>
              <div>
                <h3 className="text-sm font-bold text-on-surface truncate">{file.title}</h3>
                <p className="text-[10px] text-on-surface-variant mt-0.5 uppercase tracking-wider">{file.type} • {new Date(file.created_at).toLocaleDateString()}</p>
              </div>
              <div className="mt-auto pt-3 border-t border-white/5 flex items-center justify-between">
                <span className="text-[9px] uppercase tracking-wider text-tertiary font-bold flex items-center gap-1 bg-tertiary/10 px-1.5 py-0.5 rounded">
                  <CheckCircle size={10} /> Indexed
                </span>
              </div>
            </div>
          ))}
          
          {activeSubfolders.length === 0 && activeFiles.length === 0 && (
            <div className="col-span-full py-12 flex flex-col items-center justify-center text-on-surface-variant">
               <FolderOpen size={48} className="mb-4 opacity-20" />
               <p>This folder is empty</p>
            </div>
          )}
        </div>
      </div>

      {activeFileId && (
        <div className="w-1/2 max-w-[600px] glass-panel rounded-xl flex flex-col overflow-hidden shrink-0 z-10 relative bg-surface-container/60 border-l border-white/5">
          <div className="p-4 border-b border-white/5 flex justify-between items-center bg-surface/50">
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setActiveTab('metadata')}
                className={`text-sm font-bold flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors ${activeTab === 'metadata' ? 'bg-primary/20 text-primary' : 'text-on-surface-variant hover:text-white'}`}
              >
                <Info size={16} /> Metadata
              </button>
              <button 
                onClick={() => setActiveTab('preview')}
                className={`text-sm font-bold flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors ${activeTab === 'preview' ? 'bg-primary/20 text-primary' : 'text-on-surface-variant hover:text-white'}`}
              >
                <Eye size={16} /> Preview
              </button>
            </div>
            <button onClick={() => setActiveFileId(null)} className="text-on-surface-variant hover:text-white transition-colors">
              <Plus size={18} className="rotate-45" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {(() => {
              const file = files.find(f => f.id === activeFileId);
              if (!file) return null;
              const meta = (file as any).metadata || {};

              if (activeTab === 'preview') {
                if (file.type === 'image') {
                  return (
                    <div className="w-full h-full flex items-center justify-center bg-black/20 rounded-lg overflow-hidden">
                      <img src={file.storage_path} alt={file.title} className="max-w-full max-h-full object-contain" referrerPolicy="no-referrer" />
                    </div>
                  );
                }
                if (file.type === 'pdf') {
                  return (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-black/20 rounded-lg overflow-hidden gap-4 p-8 text-center">
                      <FileType2 size={48} className="text-error/50" />
                      <div>
                        <p className="text-on-surface font-medium">{file.title}</p>
                        <p className="text-sm text-on-surface-variant mb-4">{file.storage_path}</p>
                        <a href={file.storage_path} target="_blank" rel="noreferrer" className="inline-block bg-primary/20 hover:bg-primary/30 text-primary px-4 py-2 rounded-lg font-bold transition-colors">
                          Open PDF in new tab
                        </a>
                      </div>
                    </div>
                  );
                }
                if (file.type === 'markdown' || file.type === 'md' || file.type === 'txt') {
                  return (
                    <div className="w-full h-full overflow-y-auto bg-surface-variant/20 rounded-lg p-6 markdown-body prose prose-invert max-w-none">
                      <Markdown>{file.description || file.summary || 'No content available.'}</Markdown>
                    </div>
                  );
                }
                return (
                  <div className="w-full h-full flex items-center justify-center text-on-surface-variant text-sm">
                    Preview not available for this file type ({file.type}).
                  </div>
                );
              }

              return (
                <form onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.currentTarget);
                  updateFileMetadata(file.id, {
                    title: formData.get('title'),
                    summary: formData.get('summary'),
                    description: formData.get('description'),
                    priority: formData.get('priority'),
                    metadata: {
                      ...meta,
                      topics: (formData.get('topics') as string)?.split(',').map(t => t.trim()).filter(Boolean) || [],
                      entity: formData.get('entity')
                    }
                  });
                }} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-on-surface-variant mb-1 uppercase tracking-wider">Title</label>
                    <input name="title" type="text" className="w-full bg-surface-variant/50 border border-white/10 rounded px-3 py-1.5 text-sm text-on-surface" defaultValue={file.title} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-on-surface-variant mb-1 uppercase tracking-wider">Summary</label>
                    <textarea name="summary" className="w-full bg-surface-variant/50 border border-white/10 rounded px-3 py-1.5 text-sm text-on-surface min-h-[60px]" defaultValue={file.summary || meta.summary} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-on-surface-variant mb-1 uppercase tracking-wider">Description</label>
                    <textarea name="description" className="w-full bg-surface-variant/50 border border-white/10 rounded px-3 py-1.5 text-sm text-on-surface min-h-[80px]" defaultValue={file.description || meta.description} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-on-surface-variant mb-1 uppercase tracking-wider">Topics (comma separated)</label>
                    <input name="topics" type="text" className="w-full bg-surface-variant/50 border border-white/10 rounded px-3 py-1.5 text-sm text-on-surface" defaultValue={(meta.topics || []).join(', ')} />
                    <div className="flex flex-wrap gap-1 mt-2">
                       {(meta.topics || []).map((t: string, i: number) => (
                         <span key={i} className="text-[10px] bg-primary/20 text-primary px-2 py-0.5 rounded-full">{t}</span>
                       ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-on-surface-variant mb-1 uppercase tracking-wider">Entity & Priority</label>
                    <div className="flex gap-2">
                       <input name="entity" type="text" className="w-1/2 bg-surface-variant/50 border border-white/10 rounded px-3 py-1.5 text-sm text-on-surface" defaultValue={meta.entity || ''} placeholder="Entity" />
                       <input name="priority" type="text" className="w-1/2 bg-surface-variant/50 border border-white/10 rounded px-3 py-1.5 text-sm text-on-surface" defaultValue={file.priority || meta.priority || ''} placeholder="Priority" />
                    </div>
                  </div>
                  <button type="submit" disabled={savingFileId === file.id} className="w-full bg-primary/20 text-primary hover:bg-primary/30 transition-colors py-2 rounded-lg text-sm font-bold mt-4 disabled:opacity-50">
                    {savingFileId === file.id ? 'Saved!' : 'Save Changes'}
                  </button>
                </form>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { Save, AlertCircle } from 'lucide-react';

export function Settings() {
  const [openRouterImageModel, setOpenRouterImageModel] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetch('/api/settings')
      .then(res => res.json())
      .then(data => {
        setOpenRouterImageModel(data.openRouterImageModel || 'gemini-3.1-flash-image');
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load settings', err);
        setLoading(false);
      });
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setMessage('');
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          openRouterImageModel
        })
      });

      if (res.ok) {
        setMessage('Settings saved successfully.');
      } else {
        setMessage('Failed to save settings.');
      }
    } catch (err) {
      setMessage('Error saving settings.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-container-padding text-on-surface-variant">Loading settings...</div>;
  }

  return (
    <div className="p-container-padding max-w-3xl space-y-8 fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-display text-on-surface tracking-tight">Settings</h1>
        <p className="text-on-surface-variant mt-2 max-w-2xl text-sm">
          Configure preferences for the AI Content Agent Platform. API keys and Database configurations are now managed securely via environment variables (.env.local).
        </p>
      </div>

      <div className="space-y-6">
        <div className="glass-card p-6 rounded-2xl relative overflow-hidden group border border-white/5">
          <h2 className="text-lg font-semibold text-on-surface mb-4">OpenRouter Configuration</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-on-surface-variant mb-1">Image Generation Model</label>
              <select
                className="w-full bg-surface-variant/50 border border-white/10 rounded-lg px-4 py-2 text-on-surface focus:outline-none focus:border-primary transition-colors appearance-none"
                value={openRouterImageModel}
                onChange={(e) => setOpenRouterImageModel(e.target.value)}
              >
                <option value="openai/gpt-image-2">GPT Image 2 (DALL-E 2)</option>
                <option value="openai/gpt-5.4-image-2">GPT-5.4 Image 2</option>
                <option value="openai/dall-e-3">DALL-E 3</option>
                <option value="gemini-3.1-flash-image">Gemini 3.1 Flash Image (Native)</option>
                <option value="google/gemini-3.1-flash-image-preview">Gemini 3.1 Flash Image Preview (OpenRouter)</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4 mt-8">
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-6 py-2 bg-primary text-on-primary rounded-full hover:bg-primary/90 transition-colors disabled:opacity-50"
        >
          <Save size={18} />
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
        {message && (
          <div className="flex items-center gap-2 text-sm text-primary">
            <AlertCircle size={16} />
            {message}
          </div>
        )}
      </div>
    </div>
  );
}

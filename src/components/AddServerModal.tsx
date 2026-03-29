import React, { useState } from 'react';
import { X, Server, Key, Lock } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { cn } from '../lib/utils';

interface AddServerModalProps {
  onClose: () => void;
}

const COLORS = ['#6366f1','#8b5cf6','#ec4899','#f59e0b','#10b981','#0ea5e9','#f97316','#14b8a6'];

export function AddServerModal({ onClose }: AddServerModalProps) {
  const { addProfile } = useAppStore();
  const [form, setForm] = useState({
    name: '',
    host: '',
    port: '22',
    username: 'root',
    authType: 'PrivateKey' as 'PrivateKey' | 'Password',
    keyPath: '~/.ssh/id_rsa',
    password: '',
    color: COLORS[0],
  });
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.host || !form.username) {
      setError('Name, host, and username are required');
      return;
    }
    addProfile({
      name: form.name,
      host: form.host,
      port: parseInt(form.port) || 22,
      username: form.username,
      color: form.color,
      auth:
        form.authType === 'PrivateKey'
          ? { type: 'PrivateKey', value: form.keyPath }
          : { type: 'Password', value: form.password },
    });
    onClose();
  };

  const inputClass = "w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 transition-colors";
  const labelClass = "block text-xs font-medium text-zinc-400 mb-1.5";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative glass rounded-2xl w-full max-w-md p-6 shadow-2xl animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600/20 flex items-center justify-center">
              <Server size={18} className="text-indigo-400" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Add Server</h2>
              <p className="text-xs text-zinc-500">Connect to a VPS over SSH</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-zinc-800 text-zinc-500 hover:text-zinc-300 transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name */}
          <div>
            <label className={labelClass}>Display Name</label>
            <input
              className={inputClass}
              placeholder="e.g. Production VPS"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>

          {/* Host + Port */}
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className={labelClass}>Host / IP</label>
              <input
                className={inputClass}
                placeholder="192.168.1.1"
                value={form.host}
                onChange={(e) => setForm({ ...form, host: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>Port</label>
              <input
                className={inputClass}
                placeholder="22"
                value={form.port}
                onChange={(e) => setForm({ ...form, port: e.target.value })}
              />
            </div>
          </div>

          {/* Username */}
          <div>
            <label className={labelClass}>Username</label>
            <input
              className={inputClass}
              placeholder="root"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
            />
          </div>

          {/* Auth type toggle */}
          <div>
            <label className={labelClass}>Authentication</label>
            <div className="flex gap-2 mb-3">
              {(['PrivateKey', 'Password'] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setForm({ ...form, authType: type })}
                  className={cn(
                    'flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-medium transition-all',
                    form.authType === type
                      ? 'bg-indigo-600 text-white'
                      : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
                  )}
                >
                  {type === 'PrivateKey' ? <Key size={13} /> : <Lock size={13} />}
                  {type === 'PrivateKey' ? 'SSH Key' : 'Password'}
                </button>
              ))}
            </div>

            {form.authType === 'PrivateKey' ? (
              <input
                className={inputClass}
                placeholder="~/.ssh/id_rsa"
                value={form.keyPath}
                onChange={(e) => setForm({ ...form, keyPath: e.target.value })}
              />
            ) : (
              <input
                type="password"
                className={inputClass}
                placeholder="Your SSH password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            )}
          </div>

          {/* Color picker */}
          <div>
            <label className={labelClass}>Color</label>
            <div className="flex gap-2">
              {COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setForm({ ...form, color: c })}
                  className={cn(
                    'w-6 h-6 rounded-full transition-all',
                    form.color === c ? 'ring-2 ring-white ring-offset-2 ring-offset-zinc-900 scale-110' : 'hover:scale-110'
                  )}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          {error && (
            <p className="text-xs text-red-400 bg-red-400/10 rounded-lg px-3 py-2">{error}</p>
          )}

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-lg border border-zinc-700 text-sm text-zinc-400 hover:bg-zinc-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-sm text-white font-medium transition-colors glow-indigo"
            >
              Add Server
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { useAppStore, ServerProfile } from '../store/useAppStore';
import { useSSHTunnel } from '../hooks/useSSHTunnel';
import { Server, Plus, Circle, Loader2, Unplug, Plug, Trash2 } from 'lucide-react';
import { cn } from '../lib/utils';

interface SidebarProps {
  onAddServer: () => void;
}

export function Sidebar({ onAddServer }: SidebarProps) {
  const {
    profiles,
    selectedProfileId,
    setSelectedProfile,
    connectionStatus,
    removeProfile,
  } = useAppStore();
  const { connect, disconnect } = useSSHTunnel();
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const handleConnect = async (e: React.MouseEvent, profile: ServerProfile) => {
    e.stopPropagation();
    const status = connectionStatus[profile.id];
    if (status === 'connected') {
      await disconnect(profile.id);
    } else if (status !== 'connecting') {
      setSelectedProfile(profile.id);
      await connect(profile);
    }
  };

  const handleSelect = (profile: ServerProfile) => {
    setSelectedProfile(profile.id);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected': return 'text-emerald-400';
      case 'connecting': return 'text-amber-400';
      case 'error': return 'text-red-400';
      default: return 'text-zinc-600';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'connected': return 'Connected';
      case 'connecting': return 'Connecting…';
      case 'error': return 'Error';
      default: return 'Disconnected';
    }
  };

  return (
    <div className="w-60 flex-shrink-0 h-full flex flex-col glass border-r border-zinc-800">
      {/* Header */}
      <div className="px-4 py-5 border-b border-zinc-800">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center glow-indigo">
            <Server size={16} className="text-white" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-white leading-none">Docker Manager</h1>
            <p className="text-[10px] text-zinc-500 mt-0.5">Remote Container Manager</p>
          </div>
        </div>
      </div>

      {/* Server list */}
      <div className="flex-1 overflow-y-auto py-2 px-2">
        <div className="text-[10px] font-semibold uppercase tracking-widest text-zinc-600 px-2 py-2">
          Servers
        </div>

        {profiles.length === 0 ? (
          <div className="text-center py-8 px-4">
            <Server size={28} className="text-zinc-700 mx-auto mb-2" />
            <p className="text-xs text-zinc-600">No servers yet</p>
            <p className="text-[10px] text-zinc-700 mt-1">Click + to add your first VPS</p>
          </div>
        ) : (
          <div className="space-y-1">
            {profiles.map((profile) => {
              const status = connectionStatus[profile.id] ?? 'disconnected';
              const isSelected = selectedProfileId === profile.id;
              const isHovered = hoveredId === profile.id;

              return (
                <div
                  key={profile.id}
                  onClick={() => handleSelect(profile)}
                  onMouseEnter={() => setHoveredId(profile.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  className={cn(
                    'relative group flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-all duration-150',
                    isSelected
                      ? 'bg-indigo-600/20 border border-indigo-600/30'
                      : 'hover:bg-zinc-800/60 border border-transparent'
                  )}
                >
                  {/* Color dot */}
                  <div
                    className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ backgroundColor: profile.color }}
                  />

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-zinc-100 truncate leading-none">{profile.name}</p>
                    <p className="text-[10px] text-zinc-500 mt-0.5 truncate">{profile.host}:{profile.port}</p>
                    <div className={cn('flex items-center gap-1 mt-1', getStatusColor(status))}>
                      {status === 'connecting' ? (
                        <Loader2 size={9} className="animate-spin" />
                      ) : (
                        <Circle size={6} fill="currentColor" />
                      )}
                      <span className="text-[9px] font-medium">{getStatusText(status)}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  {(isHovered || isSelected) && (
                    <div className="flex items-center gap-1 animate-fade-in">
                      <button
                        onClick={(e) => handleConnect(e, profile)}
                        className={cn(
                          'p-1 rounded transition-colors',
                          status === 'connected'
                            ? 'text-emerald-400 hover:text-red-400 hover:bg-red-400/10'
                            : 'text-zinc-500 hover:text-indigo-400 hover:bg-indigo-400/10'
                        )}
                        title={status === 'connected' ? 'Disconnect' : 'Connect'}
                      >
                        {status === 'connected' ? <Unplug size={13} /> : <Plug size={13} />}
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          removeProfile(profile.id);
                        }}
                        className="p-1 rounded text-zinc-600 hover:text-red-400 hover:bg-red-400/10 transition-colors"
                        title="Remove server"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-zinc-800">
        <button
          onClick={onAddServer}
          className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-all duration-150 glow-indigo"
        >
          <Plus size={16} />
          Add Server
        </button>
      </div>
    </div>
  );
}

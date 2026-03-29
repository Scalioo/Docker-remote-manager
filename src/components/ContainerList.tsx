import { useAppStore } from '../store/useAppStore';
import { ContainerCard } from './ContainerCard';
import { useDockerContainers } from '../hooks/useDockerContainers';
import { RefreshCw, Box, Search } from 'lucide-react';
import { useState } from 'react';

export function ContainerList() {
  const {
    containers,
    selectedProfileId,
    connectionStatus,
    setSelectedContainer,
    setLogPanelOpen,
    profiles,
    lastError,
  } = useAppStore();
  const { refresh } = useDockerContainers();
  const [search, setSearch] = useState('');

  const profile = profiles.find((p) => p.id === selectedProfileId);
  const status = selectedProfileId ? connectionStatus[selectedProfileId] : 'disconnected';

  const filtered = containers.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.image.toLowerCase().includes(search.toLowerCase())
  );

  const handleLogsClick = (containerId: string) => {
    setSelectedContainer(containerId);
    setLogPanelOpen(true);
  };

  if (!selectedProfileId) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center animate-in fade-in duration-700">
        <div className="w-16 h-16 bg-zinc-900 rounded-2xl flex items-center justify-center mb-4 border border-zinc-800">
          <Box size={32} className="text-zinc-500" />
        </div>
        <h2 className="text-xl font-bold text-zinc-200 mb-2">No Server Selected</h2>
        <p className="text-zinc-500 max-w-xs">
          Select or add a VPS from the sidebar to start monitoring your containers.
        </p>
      </div>
    );
  }

  // Handle high-level connection states
  if (status === 'connecting' && containers.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center">
        <div className="w-12 h-12 rounded-full border-2 border-indigo-500/20 border-t-indigo-500 animate-spin mb-4" />
        <h2 className="text-base font-semibold text-zinc-300">Connecting to {profile?.host}...</h2>
        <p className="text-xs text-zinc-500 mt-1">Establishing secure SSH tunnel</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-zinc-900/50 bg-zinc-950/50 backdrop-blur-md sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <h1 className="text-lg font-bold tracking-tight">Dashboard</h1>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs text-zinc-400 font-medium">
              {containers.filter((c) => c.state === 'running').length}/{containers.length} running
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 transition-colors group-focus-within:text-indigo-400" size={14} />
            <input
              type="text"
              placeholder="Filter containers..."
              className="bg-zinc-900/50 border border-zinc-800 rounded-lg pl-9 pr-4 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/50 transition-all w-64"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button
            onClick={() => refresh()}
            className="p-2 hover:bg-zinc-900 rounded-lg transition-colors text-zinc-400 hover:text-zinc-100"
            title="Refresh"
          >
            <RefreshCw size={16} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 scrollbar-thin">
        {lastError && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3 animate-in slide-in-from-top-2">
            <div className="p-1.5 bg-red-500/20 rounded-lg">
              <span className="text-red-500 text-xs font-bold font-mono">ERR</span>
            </div>
            <div className="flex-1">
              <h4 className="text-sm font-bold text-red-500">Connection Issue</h4>
              <p className="text-xs text-red-400/80 mt-0.5 leading-relaxed">{lastError}</p>
            </div>
          </div>
        )}

        {filtered.length === 0 && status === 'connected' ? (
          <div className="flex flex-col items-center justify-center py-20 text-center border-2 border-dashed border-zinc-900 rounded-2xl">
            <div className="p-3 bg-zinc-900/50 rounded-xl mb-4">
              <Box size={24} className="text-zinc-600" />
            </div>
            <p className="text-zinc-400 text-sm font-medium mb-1">No containers found</p>
            <p className="text-zinc-600 text-xs italic">
              {search ? 'Try adjusting your search filter' : 'Is the Docker Engine running on the VPS?'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 pb-20">
            {filtered.map((container) => (
              <ContainerCard
                key={container.id}
                container={container}
                onLogsClick={() => handleLogsClick(container.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

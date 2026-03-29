import { useState, useEffect, useRef, useCallback } from 'react';
import { useAppStore } from '../store/useAppStore';
import { useContainerLogs } from '../hooks/useContainerLogs';
import { X, Search, ArrowDown, Trash2, Terminal } from 'lucide-react';
import { cn } from '../lib/utils';

export function LogViewer() {
  const {
    selectedContainerId,
    containers,
    logs,
    clearLogs,
    setLogPanelOpen,
    setSelectedContainer,
  } = useAppStore();

  useContainerLogs(selectedContainerId);

  const [search, setSearch] = useState('');
  const [autoScroll, setAutoScroll] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const container = containers.find((c) => c.id === selectedContainerId);

  const filteredLogs = search
    ? logs.filter((l) => l.message.toLowerCase().includes(search.toLowerCase()))
    : logs;

  useEffect(() => {
    if (autoScroll && bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [filteredLogs.length, autoScroll]);

  const handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const isAtBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 40;
    setAutoScroll(isAtBottom);
  }, []);

  const scrollToBottom = () => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    setAutoScroll(true);
  };

  const getLineColor = (stream: 'stdout' | 'stderr', message: string) => {
    if (stream === 'stderr') return 'text-red-400';
    if (message.toLowerCase().includes('error')) return 'text-red-300';
    if (message.toLowerCase().includes('warn')) return 'text-amber-300';
    if (message.toLowerCase().includes('info')) return 'text-blue-300';
    return 'text-zinc-300';
  };

  return (
    <div className="h-72 flex flex-col border-t border-zinc-800 bg-zinc-950 flex-shrink-0 animate-slide-in">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-2 border-b border-zinc-800 flex-shrink-0 bg-zinc-900/50">
        <Terminal size={14} className="text-indigo-400" />
        <span className="text-xs font-semibold text-zinc-300">
          {container ? container.name : 'Logs'}
        </span>
        {container && (
          <span className="text-[10px] text-zinc-600 font-mono">{container.id.slice(0, 12)}</span>
        )}

        <div className="flex-1" />

        {/* Search */}
        <div className="relative">
          <Search size={11} className="absolute left-2 top-1/2 -translate-y-1/2 text-zinc-600" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search logs…"
            className="bg-zinc-800 border border-zinc-700 rounded-md pl-6 pr-2 py-1 text-[11px] text-zinc-300 placeholder-zinc-600 focus:outline-none focus:border-indigo-500/50 w-40"
          />
        </div>

        {/* Auto-scroll toggle */}
        <button
          onClick={() => setAutoScroll((v) => !v)}
          className={cn(
            'flex items-center gap-1 px-2 py-1 rounded text-[10px] transition-colors',
            autoScroll
              ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-600/30'
              : 'bg-zinc-800 text-zinc-500 border border-zinc-700'
          )}
        >
          <ArrowDown size={10} />
          Auto-scroll
        </button>

        {/* Clear */}
        <button
          onClick={clearLogs}
          className="p-1 rounded hover:bg-zinc-800 text-zinc-600 hover:text-zinc-400 transition-colors"
          title="Clear logs"
        >
          <Trash2 size={13} />
        </button>

        {/* Close */}
        <button
          onClick={() => {
            setLogPanelOpen(false);
            setSelectedContainer(null);
          }}
          className="p-1 rounded hover:bg-zinc-800 text-zinc-600 hover:text-zinc-300 transition-colors"
        >
          <X size={14} />
        </button>
      </div>

      {/* Log content */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto p-3 font-mono text-[11px] leading-relaxed"
      >
        {filteredLogs.length === 0 ? (
          <p className="text-zinc-700 text-center py-4">
            {search ? 'No lines match your search' : 'Waiting for logs…'}
          </p>
        ) : (
          filteredLogs.map((log, i) => (
            <div key={i} className="flex gap-2 hover:bg-zinc-900/50 px-1 rounded group">
              <span className="text-zinc-700 flex-shrink-0 select-none">
                {new Date(log.timestamp).toLocaleTimeString()}
              </span>
              {log.stream === 'stderr' && (
                <span className="text-red-500 flex-shrink-0 select-none">ERR</span>
              )}
              <span className={getLineColor(log.stream, log.message)}>
                {highlight(log.message, search)}
              </span>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>

      {/* Scroll-to-bottom FAB */}
      {!autoScroll && (
        <button
          onClick={scrollToBottom}
          className="absolute bottom-20 right-6 p-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full shadow-lg transition-all animate-fade-in"
        >
          <ArrowDown size={14} />
        </button>
      )}
    </div>
  );
}

function highlight(text: string, search: string): React.ReactNode {
  if (!search) return text;
  const idx = text.toLowerCase().indexOf(search.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="bg-indigo-500/30 text-indigo-300 rounded">
        {text.slice(idx, idx + search.length)}
      </mark>
      {text.slice(idx + search.length)}
    </>
  );
}

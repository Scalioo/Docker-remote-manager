import React, { useState } from 'react';
import { Container } from '../store/useAppStore';
import { useAppStore } from '../store/useAppStore';
import {
  Play, Square, RotateCcw, Trash2, Terminal,
  Cpu, MemoryStick, Clock, Image, Network
} from 'lucide-react';
import { cn, formatBytes, formatUptime, getStateColor } from '../lib/utils';
import { StatsChart } from './StatsChart';
import { startContainer, stopContainer, restartContainer, removeContainer } from '../lib/dockerApi';

interface ContainerCardProps {
  container: Container;
  onLogsClick: () => void;
}

export function ContainerCard({ container, onLogsClick }: ContainerCardProps) {
  const { selectedProfileId, localPorts, setContainers, containers } = useAppStore();
  const [loading, setLoading] = useState<string | null>(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [cpuHistory, setCpuHistory] = useState<number[]>([container.cpu_percent]);
  const [memHistory, setMemHistory] = useState<number[]>([container.memory_usage]);

  React.useEffect(() => {
    setCpuHistory((h) => [...h.slice(-20), container.cpu_percent]);
    setMemHistory((h) => [...h.slice(-20), container.memory_usage]);
  }, [container.cpu_percent, container.memory_usage]);

  const getPort = () => {
    const pid = selectedProfileId;
    if (!pid) return null;
    return localPorts[pid] ?? null;
  };

  const doAction = async (
    action: 'start' | 'stop' | 'restart' | 'remove',
    fn: () => Promise<void>
  ) => {
    setLoading(action);
    try {
      await fn();
      // Optimistic removal
      if (action === 'remove') {
        setContainers(containers.filter((c) => c.id !== container.id));
      }
    } catch (err) {
      console.error(`Failed to ${action}:`, err);
    } finally {
      setLoading(null);
      setShowConfirm(false);
    }
  };

  const port = getPort();
  const stateBadgeClass = getStateColor(container.state);

  return (
    <div className={cn(
      'relative glass rounded-xl p-4 flex flex-col gap-3 transition-all duration-200 hover:border-zinc-600/50 group animate-fade-in',
      container.state === 'running' && 'hover:shadow-emerald-400/5 hover:shadow-lg'
    )}>
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className={cn('inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border', stateBadgeClass)}>
              {container.state === 'running' && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse-dot" />
              )}
              {container.state.toUpperCase()}
            </span>
          </div>
          <h3 className="text-sm font-bold text-zinc-100 truncate">{container.name}</h3>
          <div className="flex items-center gap-1 mt-0.5">
            <Image size={10} className="text-zinc-600 flex-shrink-0" />
            <p className="text-[10px] text-zinc-500 truncate">{container.image}</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      {container.state === 'running' && (
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-zinc-900/50 rounded-lg p-2">
            <div className="flex items-center gap-1 mb-1">
              <Cpu size={10} className="text-indigo-400" />
              <span className="text-[10px] text-zinc-500">CPU</span>
            </div>
            <p className="text-sm font-bold text-zinc-100">{container.cpu_percent.toFixed(1)}%</p>
            <StatsChart data={cpuHistory} color="#6366f1" />
          </div>
          <div className="bg-zinc-900/50 rounded-lg p-2">
            <div className="flex items-center gap-1 mb-1">
              <MemoryStick size={10} className="text-violet-400" />
              <span className="text-[10px] text-zinc-500">MEM</span>
            </div>
            <p className="text-sm font-bold text-zinc-100">{formatBytes(container.memory_usage)}</p>
            <StatsChart data={memHistory} color="#8b5cf6" />
          </div>
        </div>
      )}

      {/* Ports */}
      {container.ports.length > 0 && (
        <div className="flex items-center gap-1 flex-wrap">
          <Network size={10} className="text-zinc-600" />
          {container.ports.slice(0, 4).map((p, i) => (
            <span key={i} className="text-[9px] bg-zinc-800 text-zinc-400 rounded px-1.5 py-0.5 font-mono">
              {p.publicPort ? `${p.publicPort}:` : ''}{p.privatePort}/{p.type}
            </span>
          ))}
        </div>
      )}

      {/* Uptime */}
      <div className="flex items-center gap-1">
        <Clock size={10} className="text-zinc-600" />
        <span className="text-[10px] text-zinc-500">{formatUptime(container.created)}</span>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1.5 pt-1 border-t border-zinc-800">
        {/* Logs */}
        <button
          onClick={onLogsClick}
          className="flex items-center gap-1 px-2 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-zinc-200 text-xs transition-colors"
          title="View logs"
        >
          <Terminal size={12} />
          <span>Logs</span>
        </button>

        <div className="flex-1" />

        {port && (
          <>
            {container.state !== 'running' && (
              <ActionButton
                title="Start"
                icon={<Play size={12} />}
                color="emerald"
                loading={loading === 'start'}
                onClick={() => doAction('start', () => startContainer(port, container.id))}
              />
            )}
            {container.state === 'running' && (
              <ActionButton
                title="Stop"
                icon={<Square size={12} />}
                color="amber"
                loading={loading === 'stop'}
                onClick={() => doAction('stop', () => stopContainer(port, container.id))}
              />
            )}
            <ActionButton
              title="Restart"
              icon={<RotateCcw size={12} />}
              color="blue"
              loading={loading === 'restart'}
              onClick={() => doAction('restart', () => restartContainer(port, container.id))}
            />
            {showConfirm ? (
              <div className="flex items-center gap-1">
                <span className="text-[10px] text-red-400">Remove?</span>
                <button
                  onClick={() => doAction('remove', () => removeContainer(port, container.id))}
                  className="px-2 py-1 text-[10px] bg-red-500 hover:bg-red-400 text-white rounded transition-colors"
                >Yes</button>
                <button
                  onClick={() => setShowConfirm(false)}
                  className="px-2 py-1 text-[10px] bg-zinc-700 text-zinc-300 rounded transition-colors"
                >No</button>
              </div>
            ) : (
              <ActionButton
                title="Remove"
                icon={<Trash2 size={12} />}
                color="red"
                loading={loading === 'remove'}
                onClick={() => setShowConfirm(true)}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}

interface ActionButtonProps {
  title: string;
  icon: React.ReactNode;
  color: 'emerald' | 'amber' | 'blue' | 'red';
  loading: boolean;
  onClick: () => void;
}

const colorMap = {
  emerald: 'hover:bg-emerald-500/10 hover:text-emerald-400 text-zinc-500',
  amber: 'hover:bg-amber-500/10 hover:text-amber-400 text-zinc-500',
  blue: 'hover:bg-blue-500/10 hover:text-blue-400 text-zinc-500',
  red: 'hover:bg-red-500/10 hover:text-red-400 text-zinc-500',
};

function ActionButton({ title, icon, color, loading, onClick }: ActionButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={loading}
      title={title}
      className={cn(
        'p-1.5 rounded-lg transition-all duration-150',
        colorMap[color],
        loading && 'opacity-50 cursor-not-allowed animate-spin'
      )}
    >
      {icon}
    </button>
  );
}

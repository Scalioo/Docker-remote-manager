import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatBytes(bytes: number, decimals = 1): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(decimals))} ${sizes[i]}`;
}

export function formatUptime(createdTimestamp: number): string {
  const seconds = Math.floor(Date.now() / 1000) - createdTimestamp;
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`;
  return `${Math.floor(seconds / 86400)}d ${Math.floor((seconds % 86400) / 3600)}h`;
}

export function getStateColor(state: string): string {
  switch (state) {
    case 'running': return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
    case 'exited': return 'text-red-400 bg-red-400/10 border-red-400/20';
    case 'restarting': return 'text-amber-400 bg-amber-400/10 border-amber-400/20';
    case 'paused': return 'text-blue-400 bg-blue-400/10 border-blue-400/20';
    default: return 'text-zinc-400 bg-zinc-400/10 border-zinc-400/20';
  }
}

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type AuthMethod =
  | { type: 'Password'; value: string }
  | { type: 'PrivateKey'; value: string };

export interface ServerProfile {
  id: string;
  name: string;
  host: string;
  port: number;
  username: string;
  auth: AuthMethod;
  color: string;
}

export interface Container {
  id: string;
  name: string;
  image: string;
  status: string;
  state: 'running' | 'exited' | 'restarting' | 'paused' | 'created' | 'dead';
  created: number;
  ports: { privatePort: number; publicPort?: number; type: string }[];
  cpu_percent: number;
  memory_usage: number;
  memory_limit: number;
}

export interface LogEntry {
  timestamp: string;
  stream: 'stdout' | 'stderr';
  message: string;
}

export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error';

interface AppState {
  // Server profiles
  profiles: ServerProfile[];
  addProfile: (p: Omit<ServerProfile, 'id'>) => void;
  updateProfile: (id: string, p: Partial<ServerProfile>) => void;
  removeProfile: (id: string) => void;

  // Active connection
  selectedProfileId: string | null;
  setSelectedProfile: (id: string | null) => void;
  connectionStatus: Record<string, ConnectionStatus>;
  setConnectionStatus: (id: string, status: ConnectionStatus) => void;
  localPorts: Record<string, number>;
  setLocalPort: (id: string, port: number) => void;
  removeLocalPort: (id: string) => void;

  // Containers
  containers: Container[];
  setContainers: (c: Container[]) => void;

  // Selected container for logs
  selectedContainerId: string | null;
  setSelectedContainer: (id: string | null) => void;

  // Logs
  logs: LogEntry[];
  appendLog: (entry: LogEntry) => void;
  clearLogs: () => void;

  // Errors
  lastError: string | null;
  setLastError: (err: string | null) => void;

  // UI state
  isAddServerModalOpen: boolean;
  setAddServerModalOpen: (open: boolean) => void;
  isLogPanelOpen: boolean;
  setLogPanelOpen: (open: boolean) => void;
}

const COLORS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#f59e0b',
  '#10b981', '#0ea5e9', '#f97316', '#14b8a6',
];

let colorIdx = 0;

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      profiles: [],
      addProfile: (p) =>
        set((s) => ({
          profiles: [
            ...s.profiles,
            {
              ...p,
              id: crypto.randomUUID(),
              color: p.color || COLORS[colorIdx++ % COLORS.length],
            },
          ],
        })),
      updateProfile: (id, p) =>
        set((s) => ({
          profiles: s.profiles.map((pr) => (pr.id === id ? { ...pr, ...p } : pr)),
        })),
      removeProfile: (id) =>
        set((s) => ({ profiles: s.profiles.filter((pr) => pr.id !== id) })),

      selectedProfileId: null,
      setSelectedProfile: (id) => set({ selectedProfileId: id, containers: [], logs: [] }),

      connectionStatus: {},
      setConnectionStatus: (id, status) =>
        set((s) => ({ connectionStatus: { ...s.connectionStatus, [id]: status } })),

      localPorts: {},
      setLocalPort: (id, port) =>
        set((s) => ({ localPorts: { ...s.localPorts, [id]: port } })),
      removeLocalPort: (id) =>
        set((s) => {
          const next = { ...s.localPorts };
          delete next[id];
          return { localPorts: next };
        }),

      containers: [],
      setContainers: (containers) => set({ containers }),

      selectedContainerId: null,
      setSelectedContainer: (id) => set({ selectedContainerId: id, logs: [] }),

      logs: [],
      appendLog: (entry) =>
        set((s) => ({ logs: [...s.logs.slice(-2000), entry] })),
      clearLogs: () => set({ logs: [] }),

      lastError: null,
      setLastError: (err) => set({ lastError: err }),

      isAddServerModalOpen: false,
      setAddServerModalOpen: (open) => set({ isAddServerModalOpen: open }),

      isLogPanelOpen: false,
      setLogPanelOpen: (open) => set({ isLogPanelOpen: open }),
    }),
    {
      name: 'docker-pilot-storage',
      partialize: (s) => ({ profiles: s.profiles }),
    }
  )
);

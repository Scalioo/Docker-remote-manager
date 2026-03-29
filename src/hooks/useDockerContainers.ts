import { useEffect, useRef, useCallback } from 'react';
import { useAppStore } from '../store/useAppStore';
import { listContainers, getContainerStats } from '../lib/dockerApi';
import { invoke } from '@tauri-apps/api/core';

export function useDockerContainers(refreshInterval = 3000) {
  const {
    selectedProfileId,
    localPorts,
    connectionStatus,
    setContainers,
    setLastError,
  } = useAppStore();
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const prevStatesRef = useRef<Record<string, string>>({});

  const fetchContainers = useCallback(async () => {
    if (!selectedProfileId) return;
    const port = localPorts[selectedProfileId];
    const status = connectionStatus[selectedProfileId];
    if (!port || status !== 'connected') return;

    try {
      const results = await listContainers(port);
      
      // Notification Logic: Check for unexpected stops
      results.forEach((c) => {
        const prevState = prevStatesRef.current[c.id];
        if (prevState === 'running' && c.state !== 'running') {
          invoke('send_notification', {
            title: 'Container Stopped',
            body: `Container "${c.name}" has stopped unexpectedly!`,
          }).catch(console.error);
        }
        prevStatesRef.current[c.id] = c.state;
      });

      // Fetch stats for running containers
      const withStats = await Promise.all(
        results.map(async (c) => {
          if (c.state === 'running') {
            try {
              const stats = await getContainerStats(port, c.id);
              return { ...c, ...stats };
            } catch {
              return c;
            }
          }
          return c;
        })
      );
      setContainers(withStats);
      setLastError(null);
    } catch (err: any) {
      console.error('Failed to fetch containers:', err);
      setLastError(err.message || String(err));
    }
  }, [selectedProfileId, localPorts, connectionStatus, setContainers, setLastError]);

  useEffect(() => {
    fetchContainers();
    intervalRef.current = setInterval(fetchContainers, refreshInterval);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [fetchContainers, refreshInterval]);

  return { refresh: fetchContainers };
}

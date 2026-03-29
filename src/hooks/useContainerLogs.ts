import { useEffect, useRef } from 'react';
import { useAppStore } from '../store/useAppStore';
import { streamContainerLogs } from '../lib/dockerApi';

export function useContainerLogs(containerId: string | null) {
  const { selectedProfileId, localPorts, connectionStatus, appendLog, clearLogs } = useAppStore();
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!containerId || !selectedProfileId) return;
    const port = localPorts[selectedProfileId];
    const status = connectionStatus[selectedProfileId];
    if (!port || status !== 'connected') return;

    clearLogs();
    abortRef.current?.abort();
    abortRef.current = new AbortController();

    streamContainerLogs(
      port,
      containerId,
      (stream, line) => {
        appendLog({
          timestamp: new Date().toISOString(),
          stream,
          message: line,
        });
      },
      abortRef.current.signal
    );

    return () => {
      abortRef.current?.abort();
    };
  }, [containerId, selectedProfileId, localPorts, connectionStatus]);
}

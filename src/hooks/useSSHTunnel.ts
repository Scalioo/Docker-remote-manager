import { useCallback } from 'react';
import { useAppStore } from '../store/useAppStore';
import { connectServer, disconnectServer } from '../lib/sshManager';
import { ServerProfile } from '../store/useAppStore';

export function useSSHTunnel() {
  const {
    setConnectionStatus,
    setLocalPort,
    removeLocalPort,
  } = useAppStore();

  const connect = useCallback(async (profile: ServerProfile) => {
    setConnectionStatus(profile.id, 'connecting');
    try {
      const result = await connectServer({
        id: profile.id,
        host: profile.host,
        port: profile.port,
        username: profile.username,
        auth: profile.auth,
      });
      setLocalPort(profile.id, result.local_port);
      setConnectionStatus(profile.id, 'connected');
      return result.local_port;
    } catch (err) {
      setConnectionStatus(profile.id, 'error');
      throw err;
    }
  }, [setConnectionStatus, setLocalPort]);

  const disconnect = useCallback(async (profileId: string) => {
    try {
      await disconnectServer(profileId);
    } catch { /* ignore */ }
    removeLocalPort(profileId);
    setConnectionStatus(profileId, 'disconnected');
  }, [setConnectionStatus, removeLocalPort]);

  return { connect, disconnect };
}

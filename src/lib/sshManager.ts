import { invoke } from '@tauri-apps/api/core';
import { AuthMethod } from '../store/useAppStore';

export interface ConnectPayload {
  id: string;
  host: string;
  port: number;
  username: string;
  auth: AuthMethod;
}

export interface ConnectResult {
  local_port: number;
}

export async function connectServer(payload: ConnectPayload): Promise<ConnectResult> {
  return invoke<ConnectResult>('connect_server', { payload });
}

export async function disconnectServer(id: string): Promise<void> {
  return invoke<void>('disconnect_server', { id });
}

export async function getConnectionStatus(id: string): Promise<number | null> {
  return invoke<number | null>('get_connection_status', { id });
}

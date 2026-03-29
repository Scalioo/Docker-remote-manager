import { fetch } from '@tauri-apps/plugin-http';
import { Container } from '../store/useAppStore';

export function getDockerBaseUrl(port: number) {
  return `http://localhost:${port}`;
}

async function dockerFetch<T>(port: number, path: string, options?: RequestInit): Promise<T> {
  const url = `${getDockerBaseUrl(port)}${path}`;
  const res = await fetch(url, options);
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Docker API error ${res.status}: ${text}`);
  }
  return res.json() as Promise<T>;
}

// Raw Docker API types
interface DockerContainer {
  Id: string;
  Names: string[];
  Image: string;
  Status: string;
  State: string;
  Created: number;
  Ports: { PrivatePort: number; PublicPort?: number; Type: string }[];
}

interface DockerStats {
  cpu_stats: {
    cpu_usage: { total_usage: number };
    system_cpu_usage: number;
    online_cpus: number;
  };
  precpu_stats: {
    cpu_usage: { total_usage: number };
    system_cpu_usage: number;
  };
  memory_stats: {
    usage: number;
    limit: number;
  };
}

export async function listContainers(port: number): Promise<Container[]> {
  const raw = await dockerFetch<DockerContainer[]>(port, '/containers/json?all=true');
  return raw.map((c) => ({
    id: c.Id,
    name: c.Names[0]?.replace(/^\//, '') ?? c.Id.slice(0, 12),
    image: c.Image,
    status: c.Status,
    state: c.State as Container['state'],
    created: c.Created,
    ports: c.Ports.map((p) => ({
      privatePort: p.PrivatePort,
      publicPort: p.PublicPort,
      type: p.Type,
    })),
    cpu_percent: 0,
    memory_usage: 0,
    memory_limit: 0,
  }));
}

export async function getContainerStats(port: number, containerId: string): Promise<Pick<Container, 'cpu_percent' | 'memory_usage' | 'memory_limit'>> {
  const stats = await dockerFetch<DockerStats>(port, `/containers/${containerId}/stats?stream=false`);

  const cpuDelta = stats.cpu_stats.cpu_usage.total_usage - stats.precpu_stats.cpu_usage.total_usage;
  const sysDelta = stats.cpu_stats.system_cpu_usage - stats.precpu_stats.system_cpu_usage;
  const cpuCount = stats.cpu_stats.online_cpus || 1;
  const cpu_percent = sysDelta > 0 ? (cpuDelta / sysDelta) * cpuCount * 100 : 0;

  return {
    cpu_percent: Math.round(cpu_percent * 100) / 100,
    memory_usage: stats.memory_stats.usage,
    memory_limit: stats.memory_stats.limit,
  };
}

export async function startContainer(port: number, id: string): Promise<void> {
  await dockerFetch<void>(port, `/containers/${id}/start`, { method: 'POST' });
}

export async function stopContainer(port: number, id: string): Promise<void> {
  await dockerFetch<void>(port, `/containers/${id}/stop`, { method: 'POST' });
}

export async function restartContainer(port: number, id: string): Promise<void> {
  await dockerFetch<void>(port, `/containers/${id}/restart`, { method: 'POST' });
}

export async function removeContainer(port: number, id: string, force = true): Promise<void> {
  await dockerFetch<void>(port, `/containers/${id}?force=${force}`, { method: 'DELETE' });
}

export function streamContainerLogs(
  port: number,
  containerId: string,
  onLine: (stream: 'stdout' | 'stderr', line: string) => void,
  signal: AbortSignal
): void {
  const url = `${getDockerBaseUrl(port)}/containers/${containerId}/logs?stdout=true&stderr=true&follow=true&timestamps=true&tail=200`;

  fetch(url, { signal })
    .then(async (res) => {
      if (!res.body) return;
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done || signal.aborted) break;

        // Docker multiplexes stdout/stderr with an 8-byte header
        const chunk = decoder.decode(value, { stream: true });
        buffer += chunk;
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';
        for (const line of lines) {
          if (line.trim()) {
            onLine('stdout', line);
          }
        }
      }
    });
}

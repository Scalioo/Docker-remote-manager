# Docker Manager

A cross-platform desktop application for secure, real-time management of remote Docker containers over SSH. Built with Tauri v2, React, and Rust.

---

## Screenshots

![Dashboard](./assets/screenshot-1.jpg)

![Containers](./assets/screenshot-2.jpg)

![Details](./assets/screenshot-3.jpg)

---

## Features

- **SSH Tunneling** — Connects to remote Docker engines through encrypted SSH tunnels. No agents or open ports required on the server.
- **Live Monitoring** — Real-time CPU and memory usage with sparkline charts for each container.
- **Log Streaming** — Multiplexed log viewer with auto-scroll and timestamp support.
- **Native Notifications** — Desktop alerts when a running container stops unexpectedly.
- **Multi-Server Profiles** — Manage multiple VPS connections with persistent local storage.

## Architecture

| Layer | Technology | Role |
|-------|-----------|------|
| Backend | Rust, `russh`, `tokio` | SSH tunnel management, async I/O |
| Frontend | React, TypeScript, Zustand | UI state management, container dashboard |
| Bridge | `tauri-plugin-http` | CORS-free communication with local tunnel |
| Styling | Tailwind CSS | Dark-mode glassmorphism design system |

The application establishes an SSH connection to the target server and forwards the remote Docker socket (`/var/run/docker.sock`) to a local TCP port. All Docker API requests are routed through this encrypted tunnel.

## Getting Started


### Development

```bash
npm install
npm run tauri dev
```

### Production Build

```bash
npm run tauri build
```

Output binaries are located in `src-tauri/target/release/bundle/`.

## Project Structure

```
src/
  components/       UI components (Sidebar, ContainerCard, ContainerList)
  hooks/            React hooks for polling and log streaming
  lib/              Docker API client and SSH manager
  store/            Zustand global state
src-tauri/
  src/
    ssh.rs          SSH tunnel implementation
    commands.rs     Tauri IPC command handlers
    lib.rs          Plugin registration and app entry
```

## Cross-Platform Builds

This project includes a GitHub Actions workflow (`.github/workflows/release.yml`) that automatically builds installers for Linux, Windows, and macOS



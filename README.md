# Claude Traffic Light

A minimal desktop widget that displays a traffic light to monitor [Claude Code](https://claude.ai/code)'s working status in real time.

<p align="center">
  <img src="https://img.shields.io/badge/platform-Windows%20%7C%20macOS-blue" />
  <img src="https://img.shields.io/badge/size-~9MB-green" />
  <img src="https://img.shields.io/badge/Tauri-v2-orange" />
  <img src="https://img.shields.io/badge/Rust-1.70+-dea584" />
</p>

## Preview

| Status | Light | Description |
|--------|-------|-------------|
| Working | 🟡 Blinking Yellow | Claude is actively processing |
| Completed | 🟢 Solid Green | Task finished successfully |
| Error | 🔴 Solid Red | An error occurred |
| Idle | ⚫ Dim lights | No active session |

## Features

- **Always on top** — sits in the corner without interfering with your work
- **Transparent & frameless** — only the traffic light is visible
- **Real-time** — detects status changes within 300ms via Claude Code Hooks
- **Draggable** — place it anywhere on screen
- **System tray** — right-click to quit
- **Cross-platform** — Windows and macOS
- **Lightweight** — ~9MB, built with Tauri v2 + Rust

## Install

### Download

Grab the latest installer from [Releases](https://github.com/Arthaskj/claude-traffic-light/releases).

- **Windows**: `claude-traffic-light_x64-setup.exe` (NSIS installer)
- **macOS**: `claude-traffic-light_x64.dmg`

### Setup Claude Code Hooks

After installing the widget, run the setup script to configure Claude Code hooks:

```bash
node hooks/setup.js
```

This adds hooks to `~/.claude/settings.json` that write status updates the widget monitors. It merges with your existing hooks — nothing will be overwritten.

## Build from Source

### Prerequisites

- [Node.js](https://nodejs.org/) 18+
- [Rust](https://rustup.rs/) 1.70+
- macOS only: Xcode Command Line Tools (`xcode-select --install`)

### Build

```bash
git clone https://github.com/Arthaskj/claude-traffic-light.git
cd claude-traffic-light
npm install

# Development
npm run dev

# Production build
npm run build
```

On Windows the output is in `src-tauri/target/release/bundle/nsis/`.
On macOS the output is in `src-tauri/target/release/bundle/dmg/`.

## How It Works

```
┌─────────────┐         ┌──────────────┐         ┌─────────────────┐
│ Claude Code  │  Hooks  │ Status File  │  Poll   │ Traffic Light   │
│              │ ──────► │ (JSON)       │ ──────► │ Widget (Tauri)  │
│              │         │ ~/.claude/   │  300ms  │                 │
└─────────────┘         └──────────────┘         └─────────────────┘
```

1. **Claude Code** triggers hooks on `PreToolUse` (working) and `Stop` (completed/error)
2. The **hook script** (`hooks/update-status.js`) writes status to `~/.claude/widget-status.json`
3. The **Tauri widget** polls the file every 300ms and updates the traffic light

## Project Structure

```
claude-traffic-light/
├── ui/index.html              # Frontend (embedded CSS/JS traffic light)
├── hooks/
│   ├── update-status.js       # Status update script (called by hooks)
│   └── setup.js               # One-time hook configuration
├── src-tauri/
│   ├── src/lib.rs             # Rust backend (file reader + tray icon)
│   ├── src/main.rs            # Entry point
│   ├── Cargo.toml             # Rust dependencies
│   └── tauri.conf.json        # Window & app config
├── .github/workflows/build.yml # CI: auto-build for Win + macOS
└── package.json
```

## License

MIT

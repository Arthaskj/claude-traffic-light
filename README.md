# Claude Traffic Light

**[English](#english) | [中文](#中文)**

<p align="center">
  <img src="https://img.shields.io/badge/platform-Windows%20%7C%20macOS-blue" />
  <img src="https://img.shields.io/badge/size-~9MB-green" />
  <img src="https://img.shields.io/badge/Tauri-v2-orange" />
  <img src="https://img.shields.io/badge/Rust-1.70+-dea584" />
</p>

---

<a id="english"></a>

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

---
---

<a id="中文"></a>

## 效果预览

| 状态 | 灯光 | 说明 |
|------|------|------|
| 正在执行 | 🟡 黄灯闪烁 | Claude 正在工作中 |
| 执行完成 | 🟢 绿灯常亮 | 任务执行成功 |
| 执行出错 | 🔴 红灯常亮 | 执行过程中出错 |
| 空闲 | ⚫ 灯光暗淡 | 无活跃会话 |

## 功能特性

- **始终置顶** — 挂在屏幕角落，不干扰正常工作
- **透明无边框** — 只显示红绿灯主体
- **实时响应** — 通过 Claude Code Hooks 机制，300ms 内感知状态变化
- **可拖动** — 随意放置到屏幕任意位置
- **系统托盘** — 右键托盘图标退出
- **跨平台** — 支持 Windows 和 macOS
- **轻量级** — 安装包仅约 9MB，基于 Tauri v2 + Rust 构建

## 安装使用

### 下载安装

从 [Releases](https://github.com/Arthaskj/claude-traffic-light/releases) 下载最新安装包。

- **Windows**: `claude-traffic-light_x64-setup.exe`（NSIS 安装包）
- **macOS**: `claude-traffic-light_x64.dmg`

### 配置 Claude Code Hooks

安装挂件后，运行配置脚本来注册 Claude Code 钩子：

```bash
node hooks/setup.js
```

该脚本会在 `~/.claude/settings.json` 中添加钩子配置，用于写入状态文件。采用合并模式，不会覆盖你已有的钩子配置。

## 从源码构建

### 环境要求

- [Node.js](https://nodejs.org/) 18+
- [Rust](https://rustup.rs/) 1.70+
- macOS 额外需要：Xcode Command Line Tools（`xcode-select --install`）

### 构建步骤

```bash
git clone https://github.com/Arthaskj/claude-traffic-light.git
cd claude-traffic-light
npm install

# 开发模式
npm run dev

# 生产构建
npm run build
```

Windows 产物在 `src-tauri/target/release/bundle/nsis/`。
macOS 产物在 `src-tauri/target/release/bundle/dmg/`。

## 工作原理

```
┌─────────────┐         ┌──────────────┐         ┌─────────────────┐
│  Claude Code │  Hooks  │   状态文件    │  轮询    │   红绿灯挂件     │
│              │ ──────► │   (JSON)     │ ──────► │   (Tauri)      │
│              │         │ ~/.claude/   │  300ms  │                │
└─────────────┘         └──────────────┘         └─────────────────┘
```

1. **Claude Code** 在 `PreToolUse`（开始工作）和 `Stop`（执行完成/出错）时触发 Hooks
2. **钩子脚本**（`hooks/update-status.js`）将状态写入 `~/.claude/widget-status.json`
3. **Tauri 挂件** 每 300ms 轮询读取状态文件，更新红绿灯显示

## 项目结构

```
claude-traffic-light/
├── ui/index.html              # 前端（内嵌 CSS/JS 红绿灯界面）
├── hooks/
│   ├── update-status.js       # 状态更新脚本（由 Hooks 调用）
│   └── setup.js               # 一次性钩子配置脚本
├── src-tauri/
│   ├── src/lib.rs             # Rust 后端（文件读取 + 系统托盘）
│   ├── src/main.rs            # 程序入口
│   ├── Cargo.toml             # Rust 依赖
│   └── tauri.conf.json        # 窗口与应用配置
├── .github/workflows/build.yml # CI：自动构建 Windows + macOS 安装包
└── package.json
```

## 许可证

MIT

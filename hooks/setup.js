#!/usr/bin/env node

/**
 * Claude Traffic Light - Hook Setup Script
 *
 * Configures Claude Code hooks in ~/.claude/settings.json
 * to write status updates that the traffic light widget monitors.
 *
 * Merges with existing hooks instead of overwriting them.
 *
 * Usage: node setup.js
 */

const fs = require('fs');
const path = require('path');
const os = require('os');

const CLAUDE_DIR = path.join(os.homedir(), '.claude');
const SETTINGS_FILE = path.join(CLAUDE_DIR, 'settings.json');
const HOOKS_DIR = path.join(CLAUDE_DIR, 'hooks');
const SCRIPT_SOURCE = path.resolve(__dirname, 'update-status.js');
const SCRIPT_DEST = path.join(HOOKS_DIR, 'update-status.js');

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function readSettings() {
  if (!fs.existsSync(SETTINGS_FILE)) {
    return {};
  }
  try {
    return JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf8'));
  } catch {
    console.warn('Warning: Could not parse existing settings.json, creating new one.');
    return {};
  }
}

function writeSettings(settings) {
  ensureDir(CLAUDE_DIR);
  fs.writeFileSync(SETTINGS_FILE, JSON.stringify(settings, null, 2));
}

function getHookCommand(statusValue) {
  return `node "${SCRIPT_DEST}" ${statusValue}`;
}

function hasTrafficLightHook(hookArray, command) {
  return hookArray.some(h => h.hooks && h.hooks.some(sub => sub.command === command));
}

function setupHooks() {
  console.log('Setting up Claude Traffic Light hooks...\n');

  // Copy hook script
  ensureDir(HOOKS_DIR);
  fs.copyFileSync(SCRIPT_SOURCE, SCRIPT_DEST);
  console.log(`Copied hook script to ${SCRIPT_DEST}`);

  // Update settings.json
  const settings = readSettings();
  if (!settings.hooks) {
    settings.hooks = {};
  }

  const workingCmd = getHookCommand('working');
  const completedCmd = getHookCommand('completed');

  // PreToolUse hook - Claude is actively working (merge, don't overwrite)
  if (!settings.hooks.PreToolUse) {
    settings.hooks.PreToolUse = [];
  }
  if (!hasTrafficLightHook(settings.hooks.PreToolUse, workingCmd)) {
    settings.hooks.PreToolUse.push({
      matcher: '',
      hooks: [{ type: 'command', command: workingCmd }]
    });
  }

  // Stop hook - Claude has finished (merge, don't overwrite)
  if (!settings.hooks.Stop) {
    settings.hooks.Stop = [];
  }
  if (!hasTrafficLightHook(settings.hooks.Stop, completedCmd)) {
    settings.hooks.Stop.push({
      matcher: '',
      hooks: [{ type: 'command', command: completedCmd }]
    });
  }

  writeSettings(settings);
  console.log(`Updated hooks in ${SETTINGS_FILE}`);
  console.log('\nHook configuration:');
  console.log('  PreToolUse -> working  (yellow blink)');
  console.log('  Stop       -> completed/error (green or red)');
  console.log('\nSetup complete! The traffic light widget will now monitor Claude Code status.');
}

setupHooks();

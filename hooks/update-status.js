#!/usr/bin/env node

/**
 * Claude Code Hooks - Status Update Script
 *
 * Updates the widget status file that the traffic light monitors.
 * Called by Claude Code hooks defined in settings.json.
 *
 * Usage: node update-status.js <status>
 *   status: idle | working | completed | waiting | error
 *
 * Reads optional JSON from stdin for Stop hooks to detect errors.
 */

const fs = require('fs');
const path = require('path');
const os = require('os');

const VALID_STATUSES = ['idle', 'working', 'completed', 'waiting', 'error'];

function getStatusFilePath() {
  return path.join(os.homedir(), '.claude', 'widget-status.json');
}

function writeStatus(status) {
  const filePath = getStatusFilePath();
  const dir = path.dirname(filePath);
  const tmpPath = filePath + '.tmp';

  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const data = JSON.stringify({ status, timestamp: Date.now() });

  // Write to temp file then rename for atomicity
  fs.writeFileSync(tmpPath, data);
  fs.renameSync(tmpPath, filePath);
}

function readStdin() {
  return new Promise((resolve) => {
    if (process.stdin.isTTY) {
      resolve('');
      return;
    }
    let input = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (chunk) => { input += chunk; });
    process.stdin.on('end', () => resolve(input));
    process.stdin.on('error', () => resolve(''));
  });
}

async function main() {
  const requestedStatus = process.argv[2] || 'idle';

  if (!VALID_STATUSES.includes(requestedStatus)) {
    console.error(`Invalid status: ${requestedStatus}. Valid: ${VALID_STATUSES.join(', ')}`);
    process.exit(1);
  }

  // For Stop hooks, check stdin for error information
  if (requestedStatus === 'completed') {
    const stdin = await readStdin();
    if (stdin) {
      try {
        const data = JSON.parse(stdin);
        if (data.stop_reason === 'error' || data.error) {
          writeStatus('error');
          return;
        }
      } catch {
        // Not JSON, treat as normal completion
      }
    }
  }

  writeStatus(requestedStatus);
}

main().catch((e) => {
  console.error('Failed to update status:', e);
  process.exit(1);
});

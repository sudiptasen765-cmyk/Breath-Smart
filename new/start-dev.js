#!/usr/bin/env node

/**
 * Start script to run both frontend and backend servers
 * Usage: node start-dev.js
 */

const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 Starting Breathe-Smart Development Servers...\n');

// Start backend server
const backendPath = path.join(__dirname, 'Breathe-Smart2.0 (1)', 'backend');
const backend = spawn('npm', ['start'], {
  cwd: backendPath,
  shell: true,
  stdio: 'inherit'
});

// Start frontend server
const frontend = spawn('npm', ['run', 'dev'], {
  cwd: __dirname,
  shell: true,
  stdio: 'inherit'
});

// Handle process termination
process.on('SIGINT', () => {
  console.log('\n\n🛑 Shutting down servers...');
  backend.kill();
  frontend.kill();
  process.exit();
});

process.on('SIGTERM', () => {
  backend.kill();
  frontend.kill();
  process.exit();
});

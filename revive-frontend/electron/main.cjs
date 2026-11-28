const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const { spawn, execSync } = require('child_process');
const http = require('http');

let mainWindow = null;
let agentProcess = null;

// Validate OS permissions
function validateOSPermissions() {
  console.log('[RE:VIVE Shell] Validating OS Security & Permissions...');
  const isWindows = process.platform === 'win32';
  let isAdmin = false;
  
  if (isWindows) {
    try {
      execSync('net session', { stdio: 'ignore' });
      isAdmin = true;
    } catch (e) {
      isAdmin = false;
    }
  }

  console.log(`[RE:VIVE Shell] Privilege Level: ${isAdmin ? 'Administrator (Elevated)' : 'Standard User (Least Privilege)'}`);
  console.log('[RE:VIVE Shell] Routine telemetry & allowlist cache monitoring operate safely in Standard User mode.');
  return { isWindows, isAdmin };
}

// Check if Python FastAPI backend is already active
function checkAgentHealth(port = 8000) {
  return new Promise((resolve) => {
    const req = http.get(`http://127.0.0.1:${port}/`, (res) => {
      resolve(res.statusCode === 200);
    });
    req.on('error', () => resolve(false));
    req.setTimeout(1000, () => {
      req.destroy();
      resolve(false);
    });
  });
}

// Manage Agent Lifecycle: Spawn background python agent if needed
async function ensureAgentRunning() {
  const isRunning = await checkAgentHealth(8000);
  if (isRunning) {
    console.log('[RE:VIVE Shell] Host Telemetry Agent is already running on port 8000.');
    return;
  }

  const venvPython = path.join(__dirname, '..', '..', 'revive-agent-venv', 'Scripts', 'python.exe');
  const agentScript = path.join(__dirname, '..', '..', 'revive-agent', 'api.py');

  console.log(`[RE:VIVE Shell] Spawning Host Telemetry Agent: ${venvPython} ${agentScript}`);
  try {
    agentProcess = spawn(venvPython, [agentScript], {
      detached: false,
      stdio: 'pipe',
      windowsHide: true,
    });

    agentProcess.stdout.on('data', (data) => {
      console.log(`[Agent Stdout] ${data}`);
    });

    agentProcess.stderr.on('data', (data) => {
      console.error(`[Agent Stderr] ${data}`);
    });

    agentProcess.on('exit', (code) => {
      console.log(`[RE:VIVE Shell] Agent process exited with code ${code}`);
      agentProcess = null;
    });
  } catch (err) {
    console.error('[RE:VIVE Shell] Failed to spawn agent process:', err);
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1320,
    height: 880,
    minWidth: 1024,
    minHeight: 700,
    backgroundColor: '#07090e',
    title: 'RE:VIVE — Desktop Command Station',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.cjs'),
    },
    autoHideMenuBar: true,
  });

  // Load from dev server or built dist
  const devUrl = 'http://127.0.0.1:3000';
  const distPath = path.join(__dirname, '..', 'dist', 'index.html');

  http.get(devUrl, () => {
    mainWindow.loadURL(devUrl);
  }).on('error', () => {
    mainWindow.loadFile(distPath);
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(async () => {
  validateOSPermissions();
  await ensureAgentRunning();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

// Clean up child process on exit
app.on('window-all-closed', () => {
  if (agentProcess) {
    console.log('[RE:VIVE Shell] Terminating Host Telemetry Agent child process...');
    agentProcess.kill();
    agentProcess = null;
  }
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

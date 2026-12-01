import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const MODES = new Set(['build', 'dev']);
const WINDOWS_TARGET = 'x86_64-pc-windows-msvc';
const APP_PACKAGE = 'bluetooth-app';
const APP_EXECUTABLE = 'bluetooth-app.exe';
const INSTALLER_EXTENSION = '.exe';
const WINDOWS_OUTPUT_FOLDER = 'BluetoothConnect';
const WINDOWS_DRIVE_MOUNT = '/mnt/c';
const DEV_SERVER_URL = 'http://localhost:4200';
const DEV_SERVER_POLL_MS = 1000;
const DEV_SERVER_TIMEOUT_MS = 180000;
const MISSING_TOOLS_MESSAGE = 'Outils de compilation Windows absents : lancez d’abord « npm run setup:windows ».';

const projectRoot = join(import.meta.dirname, '..', '..');
const targetRoot = join(projectRoot, 'target', WINDOWS_TARGET);
const mode = process.argv[2] ?? 'build';

function fail(message) {
  console.error(`\n${message}`);
  process.exit(1);
}

function step(message) {
  console.log(`\n==> ${message}`);
}

function run(command, args) {
  const result = spawnSync(command, args, { stdio: 'inherit', cwd: projectRoot });
  if (result.status !== 0) {
    fail(`${command} ${args.join(' ')} a échoué (code ${result.status}).`);
  }
}

function hasCommand(command, args) {
  return spawnSync(command, args, { stdio: 'ignore' }).status === 0;
}

function windowsOutputFolder() {
  const profile = execFileSync('cmd.exe', ['/c', 'echo %USERPROFILE%'], {
    encoding: 'utf8',
    cwd: WINDOWS_DRIVE_MOUNT,
  })
    .replace(/\r/g, '')
    .trim();
  const windowsPath = `${profile}\\${WINDOWS_OUTPUT_FOLDER}`;
  const linuxPath = execFileSync('wslpath', ['-u', windowsPath], { encoding: 'utf8' }).trim();
  mkdirSync(linuxPath, { recursive: true });
  return { windowsPath, linuxPath };
}

function copyToWindows(source, folder) {
  const destination = join(folder.linuxPath, source.split('/').pop());
  copyFileSync(source, destination);
  return destination;
}

async function waitForDevServer() {
  const deadline = Date.now() + DEV_SERVER_TIMEOUT_MS;
  while (Date.now() < deadline) {
    try {
      await fetch(DEV_SERVER_URL);
      return;
    } catch {
      await delay(DEV_SERVER_POLL_MS);
    }
  }
  fail(`Le serveur Angular n’a pas répondu sur ${DEV_SERVER_URL}.`);
}

function build() {
  step('Compilation de la version Windows depuis WSL');
  run('npx', ['tauri', 'build', '--runner', 'cargo-xwin', '--target', WINDOWS_TARGET, '--bundles', 'nsis']);
  const folder = windowsOutputFolder();
  const installers = join(targetRoot, 'release', 'bundle', 'nsis');
  readdirSync(installers)
    .filter((file) => file.endsWith(INSTALLER_EXTENSION))
    .forEach((file) => copyToWindows(join(installers, file), folder));
  copyToWindows(join(targetRoot, 'release', APP_EXECUTABLE), folder);
  console.log(`\nInstalleur et application copiés dans : ${folder.windowsPath}`);
}

async function dev() {
  step('Compilation de l’application Windows (débogage)');
  run('cargo', ['xwin', 'build', '-p', APP_PACKAGE, '--target', WINDOWS_TARGET]);
  const executable = copyToWindows(join(targetRoot, 'debug', APP_EXECUTABLE), windowsOutputFolder());

  step(`Démarrage du serveur Angular sur ${DEV_SERVER_URL}`);
  const server = spawn('npm', ['run', 'client:start'], { stdio: 'inherit', cwd: projectRoot, detached: true });
  const stopServer = () => {
    if (server.exitCode === null) {
      process.kill(-server.pid, 'SIGTERM');
    }
  };
  process.on('SIGINT', () => {
    stopServer();
    process.exit(130);
  });
  await waitForDevServer();

  step('Lancement de l’application sous Windows');
  const app = spawn(executable, [], { stdio: 'inherit', cwd: WINDOWS_DRIVE_MOUNT });
  app.on('exit', (code) => {
    stopServer();
    process.exit(code ?? 0);
  });
}

if (!MODES.has(mode)) {
  fail(`Mode inconnu : ${mode} (attendu : build ou dev).`);
}
if (!process.env.WSL_DISTRO_NAME) {
  fail('Ce script se lance depuis WSL.');
}
if (!hasCommand('cargo', ['xwin', '--version'])) {
  fail(MISSING_TOOLS_MESSAGE);
}

await (mode === 'dev' ? dev() : build());

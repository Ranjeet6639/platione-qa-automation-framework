/**
 * framework/utils/Logger.js
 *
 * Minimal leveled logger. Every framework component (ApiClient, Seeders,
 * Page Objects) logs through this instead of raw console.log, so:
 *  - log verbosity can be controlled globally via LOG_LEVEL env var
 *  - log format stays consistent (timestamp + level + message)
 *  - swapping to a file/CI-friendly logger later means changing one file,
 *    not every call site
 */

const LEVELS = { debug: 0, info: 1, warn: 2, error: 3 };

function currentLevel() {
  return LEVELS[(process.env.LOG_LEVEL || 'info').toLowerCase()] ?? LEVELS.info;
}

function log(level, message) {
  if (LEVELS[level] < currentLevel()) return;
  const timestamp = new Date().toISOString();
  const line = `[${timestamp}] [${level.toUpperCase()}] ${message}`;
  if (level === 'error') console.error(line);
  else if (level === 'warn') console.warn(line);
  else console.log(line);
}

module.exports = {
  debug: (msg) => log('debug', msg),
  info: (msg) => log('info', msg),
  warn: (msg) => log('warn', msg),
  error: (msg) => log('error', msg),
};

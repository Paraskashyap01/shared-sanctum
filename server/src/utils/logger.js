const ts = () => new Date().toISOString();

/* Minimal structured logger. Swap for pino/winston in larger deployments. */
export const logger = {
  info: (...args) => console.log(`[${ts()}] INFO `, ...args),
  warn: (...args) => console.warn(`[${ts()}] WARN `, ...args),
  error: (...args) => console.error(`[${ts()}] ERROR`, ...args),
  debug: (...args) => {
    if (process.env.NODE_ENV === 'development' && process.env.DEBUG) {
      console.debug(`[${ts()}] DEBUG`, ...args);
    }
  },
};
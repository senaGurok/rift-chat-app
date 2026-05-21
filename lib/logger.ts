// RISK: 🟢 LOW
// Production-safe logger with environment-aware logging

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LoggerConfig {
    minLevel: LogLevel;
    prefix: string;
}

const LOG_LEVELS: Record<LogLevel, number> = {
    debug: 0,
    info: 1,
    warn: 2,
    error: 3,
};

const isDev = typeof process !== 'undefined'
    ? process.env.NODE_ENV === 'development'
    : true; // Default to dev for browser

const config: LoggerConfig = {
    minLevel: isDev ? 'debug' : 'warn',
    prefix: '[Rift]',
};

const shouldLog = (level: LogLevel): boolean => {
    return LOG_LEVELS[level] >= LOG_LEVELS[config.minLevel];
};

const formatMessage = (level: LogLevel, module: string, message: string): string => {
    const timestamp = new Date().toISOString().slice(11, 23);
    return `${config.prefix} ${timestamp} [${level.toUpperCase()}] [${module}] ${message}`;
};

export const logger = {
    debug: (module: string, message: string, ...args: unknown[]): void => {
        if (shouldLog('debug')) {
            console.debug(formatMessage('debug', module, message), ...args);
        }
    },

    info: (module: string, message: string, ...args: unknown[]): void => {
        if (shouldLog('info')) {
            console.info(formatMessage('info', module, message), ...args);
        }
    },

    warn: (module: string, message: string, ...args: unknown[]): void => {
        if (shouldLog('warn')) {
            console.warn(formatMessage('warn', module, message), ...args);
        }
    },

    error: (module: string, message: string, error?: unknown): void => {
        if (shouldLog('error')) {
            console.error(formatMessage('error', module, message), error || '');
        }
    },

    // Grouped logging for related operations
    group: (label: string, fn: () => void): void => {
        if (isDev) {
            console.group(label);
            fn();
            console.groupEnd();
        }
    },
};

// Type-safe module loggers
export const createLogger = (module: string) => ({
    debug: (message: string, ...args: unknown[]) => logger.debug(module, message, ...args),
    info: (message: string, ...args: unknown[]) => logger.info(module, message, ...args),
    warn: (message: string, ...args: unknown[]) => logger.warn(module, message, ...args),
    error: (message: string, error?: unknown) => logger.error(module, message, error),
});

export default logger;

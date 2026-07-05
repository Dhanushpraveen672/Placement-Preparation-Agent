import winston from 'winston';
import path from 'path';

// Define custom levels and colors
const levels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4,
};

const colors = {
  error: 'red',
  warn: 'yellow',
  info: 'green',
  http: 'magenta',
  debug: 'white',
};

winston.addColors(colors);

// Custom format combining timestamp, colorizer, and text layout
const logFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss:ms' }),
  winston.format.colorize({ all: true }),
  winston.format.printf(
    (info) => `[${info.timestamp}] [${info.level}]: ${info.message}`
  )
);

// Define log files locations
const errorLogPath = path.join('logs', 'error.log');
const combinedLogPath = path.join('logs', 'combined.log');

const transports = [
  // Output logs to console
  new winston.transports.Console({
    format: logFormat
  }),
  // Output error logs to logs/error.log
  new winston.transports.File({
    filename: errorLogPath,
    level: 'error',
    format: winston.format.combine(
      winston.format.timestamp(),
      winston.format.json()
    )
  }),
  // Output combined logs to logs/combined.log
  new winston.transports.File({
    filename: combinedLogPath,
    format: winston.format.combine(
      winston.format.timestamp(),
      winston.format.json()
    )
  })
];

export const logger = winston.createLogger({
  level: process.env.NODE_ENV === 'development' ? 'debug' : 'info',
  levels,
  transports,
});

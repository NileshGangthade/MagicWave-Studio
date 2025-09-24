import { NextRequest } from "next/server";

export enum LogLevel {
  ERROR = "error",
  WARN = "warn", 
  INFO = "info",
  DEBUG = "debug",
}

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  context?: Record<string, unknown>;
  requestId?: string;
  userId?: string;
  ip?: string;
}

class Logger {
  private isDevelopment = process.env.NODE_ENV === "development";

  private formatLog(entry: LogEntry): string {
    const { timestamp, level, message, context, requestId, userId, ip } = entry;
    
    let logMessage = `[${timestamp}] ${level.toUpperCase()}: ${message}`;
    
    if (requestId) logMessage += ` [Request: ${requestId}]`;
    if (userId) logMessage += ` [User: ${userId}]`;
    if (ip) logMessage += ` [IP: ${ip}]`;
    
    if (context && Object.keys(context).length > 0) {
      logMessage += ` | Context: ${JSON.stringify(context)}`;
    }
    
    return logMessage;
  }

  private log(level: LogLevel, message: string, context?: Record<string, unknown>, req?: NextRequest): void {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      context,
    };

    if (req) {
      entry.requestId = req.headers.get("x-request-id") || undefined;
      entry.ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || 
                 req.headers.get("x-real-ip") || 
                 undefined;
    }

    const formattedLog = this.formatLog(entry);

    // In development, use console methods with colors
    if (this.isDevelopment) {
      switch (level) {
        case LogLevel.ERROR:
          console.error(`\x1b[31m${formattedLog}\x1b[0m`);
          break;
        case LogLevel.WARN:
          console.warn(`\x1b[33m${formattedLog}\x1b[0m`);
          break;
        case LogLevel.INFO:
          console.info(`\x1b[36m${formattedLog}\x1b[0m`);
          break;
        case LogLevel.DEBUG:
          console.debug(`\x1b[90m${formattedLog}\x1b[0m`);
          break;
      }
    } else {
      // In production, use structured logging
      console.log(JSON.stringify(entry));
    }
  }

  public error(message: string, context?: Record<string, unknown>, req?: NextRequest): void {
    this.log(LogLevel.ERROR, message, context, req);
  }

  public warn(message: string, context?: Record<string, unknown>, req?: NextRequest): void {
    this.log(LogLevel.WARN, message, context, req);
  }

  public info(message: string, context?: Record<string, unknown>, req?: NextRequest): void {
    this.log(LogLevel.INFO, message, context, req);
  }

  public debug(message: string, context?: Record<string, unknown>, req?: NextRequest): void {
    if (this.isDevelopment) {
      this.log(LogLevel.DEBUG, message, context, req);
    }
  }
}

export const logger = new Logger();

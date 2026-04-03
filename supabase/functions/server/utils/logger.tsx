// Structured logging utility
type LogLevel = "info" | "warn" | "error" | "debug";

interface LogData {
  level: LogLevel;
  message: string;
  timestamp: string;
  context?: Record<string, any>;
  error?: Error;
}

class Logger {
  private formatLog(data: LogData): string {
    const { level, message, timestamp, context, error } = data;
    
    let logMessage = `[${timestamp}] [${level.toUpperCase()}] ${message}`;
    
    if (context && Object.keys(context).length > 0) {
      logMessage += ` | Context: ${JSON.stringify(context)}`;
    }
    
    if (error) {
      logMessage += ` | Error: ${error.message}`;
      if (error.stack) {
        logMessage += ` | Stack: ${error.stack}`;
      }
    }
    
    return logMessage;
  }

  info(message: string, context?: Record<string, any>) {
    const logData: LogData = {
      level: "info",
      message,
      timestamp: new Date().toISOString(),
      context,
    };
    console.log(this.formatLog(logData));
  }

  warn(message: string, context?: Record<string, any>) {
    const logData: LogData = {
      level: "warn",
      message,
      timestamp: new Date().toISOString(),
      context,
    };
    console.warn(this.formatLog(logData));
  }

  error(message: string, error?: Error, context?: Record<string, any>) {
    const logData: LogData = {
      level: "error",
      message,
      timestamp: new Date().toISOString(),
      context,
      error,
    };
    console.error(this.formatLog(logData));
  }

  debug(message: string, context?: Record<string, any>) {
    const logData: LogData = {
      level: "debug",
      message,
      timestamp: new Date().toISOString(),
      context,
    };
    console.debug(this.formatLog(logData));
  }
}

export const logger = new Logger();

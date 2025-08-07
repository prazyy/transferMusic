import "server-only"
import { NextRequest } from "next/server"

type LogLevel = "info" | "warn" | "error"

interface LogData {
  level: LogLevel
  message: string
  timestamp: string
  requestId?: string
  ip?: string
  userAgent?: string
  [key: string]: unknown
}

function log(level: LogLevel, message: string, data: Record<string, unknown> = {}) {
  const logObject: LogData = {
    level,
    message,
    timestamp: new Date().toISOString(),
    ...data,
  }

  // In a real production environment, you would send this to a logging service
  // For now, we'll just log to the console in a structured format
  console.log(JSON.stringify(logObject, null, 2))
}

export const logger = {
  info: (message: string, data?: Record<string, unknown>) => log("info", message, data),
  warn: (message: string, data?: Record<string, unknown>) => log("warn", message, data),
  error: (message: string, data?: Record<string, unknown>) => log("error", message, data),
}

export function withRequestLogging(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") || `req_${Date.now()}`
  const ip = req.headers.get("x-forwarded-for") || "unknown"
  const userAgent = req.headers.get("user-agent") || "unknown"

  return {
    info: (message: string, data?: Record<string, unknown>) =>
      logger.info(message, { requestId, ip, userAgent, ...data }),
    warn: (message: string, data?: Record<string, unknown>) =>
      logger.warn(message, { requestId, ip, userAgent, ...data }),
    error: (message: string, data?: Record<string, unknown>) =>
      logger.error(message, { requestId, ip, userAgent, ...data }),
  }
}
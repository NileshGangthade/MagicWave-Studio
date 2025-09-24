import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import cloudinary from "@/lib/cloudinary";
import { logger } from "@/lib/logger";

interface HealthCheck {
  status: 'healthy' | 'unhealthy';
  timestamp: string;
  version: string;
  services: {
    database: {
      status: 'connected' | 'disconnected' | 'error';
      responseTime?: number;
      error?: string;
    };
    cloudinary: {
      status: 'connected' | 'disconnected' | 'error';
      responseTime?: number;
      error?: string;
    };
  };
  uptime: number;
  memory: {
    used: number;
    total: number;
    percentage: number;
  };
}

export async function GET(req: NextRequest) {
  const startTime = Date.now();
  const healthCheck: HealthCheck = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version || '1.0.0',
    services: {
      database: { status: 'disconnected' },
      cloudinary: { status: 'disconnected' }
    },
    uptime: process.uptime(),
    memory: {
      used: 0,
      total: 0,
      percentage: 0
    }
  };

  // Check memory usage
  const memUsage = process.memoryUsage();
  healthCheck.memory = {
    used: Math.round(memUsage.heapUsed / 1024 / 1024), // MB
    total: Math.round(memUsage.heapTotal / 1024 / 1024), // MB
    percentage: Math.round((memUsage.heapUsed / memUsage.heapTotal) * 100)
  };

  // Check database connection
  try {
    const dbStartTime = Date.now();
    await dbConnect();
    healthCheck.services.database = {
      status: 'connected',
      responseTime: Date.now() - dbStartTime
    };
  } catch (error) {
    healthCheck.services.database = {
      status: 'error',
      error: error instanceof Error ? error.message : 'Unknown database error'
    };
    healthCheck.status = 'unhealthy';
  }

  // Check Cloudinary connection
  try {
    const cloudinaryStartTime = Date.now();
    // Simple API call to test Cloudinary connection
    await cloudinary.api.ping();
    healthCheck.services.cloudinary = {
      status: 'connected',
      responseTime: Date.now() - cloudinaryStartTime
    };
  } catch (error) {
    healthCheck.services.cloudinary = {
      status: 'error',
      error: error instanceof Error ? error.message : 'Unknown Cloudinary error'
    };
    healthCheck.status = 'unhealthy';
  }

  const totalResponseTime = Date.now() - startTime;
  
  logger.info("Health check completed", {
    status: healthCheck.status,
    responseTime: totalResponseTime,
    services: healthCheck.services
  });

  const statusCode = healthCheck.status === 'healthy' ? 200 : 503;
  
  return NextResponse.json(healthCheck, {
    status: statusCode,
    headers: {
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'X-Response-Time': `${totalResponseTime}ms`
    }
  });
}

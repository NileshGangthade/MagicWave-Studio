import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import dbConnect from "@/lib/mongodb";
import Template from "@/models/Template";
import { logger } from "@/lib/logger";
import { apiRateLimit } from "@/lib/rate-limit";

// Cache templates for 2 minutes (shorter cache for admin)
interface AdminTemplate {
  _id: string;
  title: string;
  description?: string;
  price: number;
  category: string;
  orientation: string;
  popular: boolean;
  thumbnailUrl: string;
  videoUrl: string;
  xmlUrl: string;
  sampleUrls: string[];
  createdAt: string;
  updatedAt: string;
}

let templatesCache: AdminTemplate[] | null = null;
let cacheTimestamp = 0;
const CACHE_DURATION = 2 * 60 * 1000; // 2 minutes

export async function GET(req: NextRequest) {
  const startTime = Date.now();
  
  try {
    // Rate limiting
    const rateLimitResult = await apiRateLimit.check(req);
    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        { error: "Too Many Requests" },
        { 
          status: 429,
          headers: {
            'Retry-After': Math.ceil((rateLimitResult.resetTime - Date.now()) / 1000).toString(),
            'X-RateLimit-Limit': '100',
            'X-RateLimit-Remaining': rateLimitResult.remaining.toString(),
            'X-RateLimit-Reset': rateLimitResult.resetTime.toString()
          }
        }
      );
    }

    // Authentication check
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token || token.isAdmin !== true) {
      logger.warn("Unauthorized access to admin templates API", { 
        hasToken: !!token,
        isAdmin: token?.isAdmin 
      }, req);
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Check cache first
    const now = Date.now();
    if (templatesCache && (now - cacheTimestamp) < CACHE_DURATION) {
      logger.info("Admin templates served from cache", { 
        count: templatesCache.length,
        processingTime: Date.now() - startTime,
        userId: token.email
      });
      
      return NextResponse.json(templatesCache, {
        headers: {
          'Cache-Control': 'private, max-age=120', // 2 minutes
          'X-Total-Count': templatesCache.length.toString(),
          'X-Cache': 'HIT'
        }
      });
    }

    // Connect to database
    await dbConnect();
    logger.info("MongoDB connected for admin templates fetch");

    // Fetch all templates with full data for admin
    const templates = await Template.find({})
      .sort({ 
        popular: -1, // Popular templates first
        createdAt: -1 // Then by newest
      })
      .lean(); // Use lean() for better performance

    // Update cache
    templatesCache = templates as unknown as AdminTemplate[];
    cacheTimestamp = now;

    logger.info("Admin templates fetched successfully", { 
      count: templates.length,
      processingTime: Date.now() - startTime,
      userId: token.email
    });

    return NextResponse.json(templates, {
      headers: {
        'Cache-Control': 'private, max-age=120', // 2 minutes
        'X-Total-Count': templates.length.toString(),
        'X-Cache': 'MISS'
      }
    });
  } catch (err) {
    logger.error("Failed to fetch admin templates", { 
      error: err instanceof Error ? err.message : "Unknown error",
      processingTime: Date.now() - startTime 
    }, req);
    
    return NextResponse.json(
      { 
        error: "Failed to fetch templates",
        message: "Please try again later"
      },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    // Authentication check
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token || token.isAdmin !== true) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const templateId = searchParams.get('id');

    if (!templateId) {
      return NextResponse.json({ error: "Template ID is required" }, { status: 400 });
    }

    await dbConnect();
    
    const deletedTemplate = await Template.findByIdAndDelete(templateId);
    
    if (!deletedTemplate) {
      return NextResponse.json({ error: "Template not found" }, { status: 404 });
    }

    // Clear cache
    templatesCache = null;
    cacheTimestamp = 0;

    logger.info("Template deleted successfully", { 
      templateId,
      title: deletedTemplate.title,
      userId: token.email 
    }, req);

    return NextResponse.json({ 
      success: true,
      message: "Template deleted successfully"
    });
  } catch (err) {
    logger.error("Failed to delete template", { 
      error: err instanceof Error ? err.message : "Unknown error"
    }, req);
    
    return NextResponse.json(
      { error: "Failed to delete template" },
      { status: 500 }
    );
  }
}
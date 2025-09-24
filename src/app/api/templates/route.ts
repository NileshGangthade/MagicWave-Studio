import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Template from "@/models/Template";
import { logger } from "@/lib/logger";
import { apiRateLimit } from "@/lib/rate-limit";

// Cache templates for 5 minutes
interface Template {
  _id: string;
  title: string;
  description?: string;
  price: number;
  category: string;
  orientation: string;
  popular: boolean;
  thumbnailUrl: string;
  sampleUrls: string[];
  createdAt: string;
}

let templatesCache: Template[] | null = null;
let cacheTimestamp = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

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

    // Check cache first
    const now = Date.now();
    if (templatesCache && (now - cacheTimestamp) < CACHE_DURATION) {
      logger.info("Public templates served from cache", { 
        count: templatesCache.length,
        processingTime: Date.now() - startTime 
      });
      
      return NextResponse.json(templatesCache, {
        headers: {
          'Cache-Control': 'public, max-age=300, s-maxage=300', // 5 minutes
          'X-Total-Count': templatesCache.length.toString(),
          'X-Cache': 'HIT'
        }
      });
    }

    // Connect to database
    await dbConnect();
    logger.info("MongoDB connected for public templates fetch");

    // Fetch templates with optimized query (public data only)
    const templates = await Template.find(
      {}, // No filter - get all templates
      {
        // Only select public fields
        title: 1,
        description: 1,
        price: 1,
        category: 1,
        orientation: 1,
        popular: 1,
        thumbnailUrl: 1,
        sampleUrls: 1,
        createdAt: 1,
        _id: 1
        // Exclude sensitive fields like videoUrl, xmlUrl
      }
    )
    .sort({ 
      popular: -1, // Popular templates first
      createdAt: -1 // Then by newest
    })
    .lean(); // Use lean() for better performance

    // Update cache
    templatesCache = templates as unknown as Template[];
    cacheTimestamp = now;

    logger.info("Public templates fetched successfully", { 
      count: templates.length,
      processingTime: Date.now() - startTime 
    });

    return NextResponse.json(templates, {
      headers: {
        'Cache-Control': 'public, max-age=300, s-maxage=300', // 5 minutes
        'X-Total-Count': templates.length.toString(),
        'X-Cache': 'MISS'
      }
    });
  } catch (err) {
    logger.error("Failed to fetch public templates", { 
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

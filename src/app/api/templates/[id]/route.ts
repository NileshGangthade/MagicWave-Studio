import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Template from "@/models/Template";
import { logger } from "@/lib/logger";
import { apiRateLimit } from "@/lib/rate-limit";

interface TemplateData {
  _id: string;
  title: string;
  description?: string;
  price: number;
  category: string;
  orientation: string;
  popular: boolean;
  thumbnailUrl: string;
  videoUrl: string;
  sampleUrls: string[];
  createdAt: string;
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const startTime = Date.now();
  let id: string | null = null;

  try {
    // Extract params
    ({ id } = await context.params);

    // Rate limiting
    const rateLimitResult = await apiRateLimit.check(req);
    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        { error: "Too Many Requests" },
        { 
          status: 429,
          headers: {
            "Retry-After": Math.ceil((rateLimitResult.resetTime - Date.now()) / 1000).toString(),
            "X-RateLimit-Limit": "100",
            "X-RateLimit-Remaining": rateLimitResult.remaining.toString(),
            "X-RateLimit-Reset": rateLimitResult.resetTime.toString()
          }
        }
      );
    }

    if (!id) {
      return NextResponse.json(
        { error: "Template ID is required" },
        { status: 400 }
      );
    }

    // Connect to database
    await dbConnect();
    logger.info("MongoDB connected for template fetch", { templateId: id });

    // Fetch template by ID with all public fields
    const template = await Template.findById(id)
      .select({
        title: 1,
        description: 1,
        price: 1,
        category: 1,
        orientation: 1,
        popular: 1,
        thumbnailUrl: 1,
        videoUrl: 1,
        sampleUrls: 1,
        createdAt: 1,
        _id: 1
        // Exclude sensitive fields like xmlUrl
      })
      .lean();

    if (!template) {
      logger.warn("Template not found", { templateId: id });
      return NextResponse.json(
        { error: "Template not found" },
        { status: 404 }
      );
    }

    logger.info("Template fetched successfully", { 
      templateId: id,
      title: (template as unknown as TemplateData).title,
      processingTime: Date.now() - startTime 
    });

    return NextResponse.json(template, {
      headers: {
        "Cache-Control": "public, max-age=300, s-maxage=300", // 5 minutes
        "X-Cache": "MISS"
      }
    });
  } catch (err) {
    logger.error("Failed to fetch template", { 
      error: err instanceof Error ? err.message : "Unknown error",
      templateId: id,
      processingTime: Date.now() - startTime 
    }, req);
    
    return NextResponse.json(
      { 
        error: "Failed to fetch template",
        message: "Please try again later"
      },
      { status: 500 }
    );
  }
}

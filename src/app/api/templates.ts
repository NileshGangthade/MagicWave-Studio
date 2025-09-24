import { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/mongodb";
import Template from "@/models/Template";
import { logger } from "@/lib/logger";
import { apiRateLimit } from "@/lib/rate-limit";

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
// Cache templates for 5 minutes
let templatesCache: Template[] | null = null;
let cacheTimestamp = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const startTime = Date.now();
  
  try {
    // Set CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    
    // Handle preflight requests
    if (req.method === 'OPTIONS') {
      return res.status(200).end();
    }
    
    // Only allow GET requests
    if (req.method !== 'GET') {
      return res.status(405).json({ error: 'Method not allowed' });
    }

    // Check cache first
    const now = Date.now();
    if (templatesCache && (now - cacheTimestamp) < CACHE_DURATION) {
      logger.info("Templates served from cache", { 
        count: templatesCache.length,
        processingTime: Date.now() - startTime 
      });
      
      res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=300'); // 5 minutes
      return res.status(200).json(templatesCache);
    }

    // Connect to database
    await dbConnect();
    logger.info("MongoDB connected for templates fetch");

    // Fetch templates with optimized query
    const templates = await Template.find(
      {}, // No filter - get all templates
      {
        // Only select necessary fields to reduce payload size
        title: 1,
        description: 1,
        price: 1,
        category: 1,
        orientation: 1,
        popular: 1,
        thumbnailUrl: 1,
        createdAt: 1,
        _id: 1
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

    logger.info("Templates fetched successfully", { 
      count: templates.length,
      processingTime: Date.now() - startTime 
    });

    // Set cache headers
    res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=300'); // 5 minutes
    res.setHeader('X-Total-Count', templates.length.toString());
    
    res.status(200).json(templates);
  } catch (err) {
    logger.error("Failed to fetch templates", { 
      error: err instanceof Error ? err.message : "Unknown error",
      processingTime: Date.now() - startTime 
    });
    
    res.status(500).json({ 
      error: "Failed to fetch templates",
      message: "Please try again later"
    });
  }
}

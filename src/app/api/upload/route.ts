import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import cloudinary from "@/lib/cloudinary";
import dbConnect from "@/lib/mongodb";
import Template from "@/models/Template";
import { writeFile } from "fs/promises";
import { join } from "path";
import { tmpdir } from "os";

// Basic in-memory rate limit (best-effort for a single instance)
const RATE_LIMIT_WINDOW_MS = 60_000; // 1 minute
const RATE_LIMIT_MAX = 10; // 10 requests per IP per minute
const ipToTimestamps = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  const timestamps = (ipToTimestamps.get(ip) || []).filter((t) => t > windowStart);
  if (timestamps.length >= RATE_LIMIT_MAX) {
    return true;
  }
  timestamps.push(now);
  ipToTimestamps.set(ip, timestamps);
  return false;
}

const MAX_VIDEO_BYTES = 200 * 1024 * 1024; // 200MB
const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10MB
const MAX_XML_BYTES = 2 * 1024 * 1024; // 2MB

const ALLOWED_VIDEO = ["video/mp4", "video/webm", "video/quicktime", "video/x-matroska"];
const ALLOWED_IMAGE = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const ALLOWED_XML = ["text/xml", "application/xml"];

interface FileInfo {
  filepath: string;
  originalFilename: string;
  mimetype: string;
  size: number;
}

interface FormFields {
  [key: string]: string | string[];
}

interface FormFiles {
  [key: string]: FileInfo | FileInfo[];
}

interface CloudinaryUploadResult {
  secure_url: string;
  public_id: string;
  [key: string]: unknown;
}

// helper
const parseForm = async (req: NextRequest) => {
  const formData = await req.formData();
  const fields: FormFields = {};
  const files: FormFiles = {};

  for (const [key, value] of formData.entries()) {
    if (value instanceof File) {
      // Handle file upload
      const bytes = await value.arrayBuffer();
      const buffer = Buffer.from(bytes);
      
      // Create temporary file
      const tempPath = join(tmpdir(), `${Date.now()}-${value.name}`);
      await writeFile(tempPath, buffer);
      
      const fileInfo: FileInfo = {
        filepath: tempPath,
        originalFilename: value.name,
        mimetype: value.type,
        size: value.size
      };
      
      // Handle multiple files with same key (like samples)
      if (files[key]) {
        if (Array.isArray(files[key])) {
          (files[key] as FileInfo[]).push(fileInfo);
        } else {
          files[key] = [files[key] as FileInfo, fileInfo];
        }
      } else {
        files[key] = fileInfo;
      }
    } else {
      // Handle form fields
      if (fields[key]) {
        if (Array.isArray(fields[key])) {
          (fields[key] as string[]).push(value as string);
        } else {
          fields[key] = [fields[key] as string, value as string];
        }
      } else {
        fields[key] = value as string;
      }
    }
  }

  return { fields, files };
};

// upload helper with optimized settings and timeout handling
const uploadToCloudinary = (file: FileInfo, folder: string): Promise<CloudinaryUploadResult> => {
  return new Promise((resolve, reject) => {
    const uploadOptions = {
      folder,
      resource_type: "auto" as const,
      // Optimize upload performance
      chunk_size: 10000000, // 10MB chunks for better performance
      eager_async: true, // Process transformations asynchronously
      timeout: 60000, // 60 second timeout
      // Add quality optimization for images
      ...(file.mimetype.startsWith('image/') && {
        quality: "auto:good",
        fetch_format: "auto"
      }),
      // Add video optimization
      ...(file.mimetype.startsWith('video/') && {
        quality: "auto:good",
        format: "mp4"
      })
    };

    // Set up timeout
    const timeoutId = setTimeout(() => {
      reject(new Error(`Upload timeout for ${file.originalFilename}`));
    }, 120000); // 2 minute timeout

    cloudinary.uploader.upload(file.filepath, uploadOptions)
      .then((result) => {
        clearTimeout(timeoutId);
        resolve(result as CloudinaryUploadResult);
      })
      .catch((error) => {
        clearTimeout(timeoutId);
        reject(error);
      });
  });
};

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
    if (isRateLimited(ip)) {
      return NextResponse.json({ error: "Too Many Requests" }, { status: 429 });
    }

    // Guard: only admin can upload (defense in depth in case middleware is bypassed)
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token || token.isAdmin !== true) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    console.log("Starting upload process...");
    
    // Test MongoDB connection first
    try {
      await dbConnect();
      console.log("MongoDB connected successfully");
    } catch (dbError) {
      console.error("MongoDB connection failed:", dbError);
      return NextResponse.json(
        { 
          error: "Database connection failed", 
          details: dbError instanceof Error ? dbError.message : "Unknown database error",
          hint: "Please check your MONGODB_URI in .env.local file"
        }, 
        { status: 500 }
      );
    }

    const { fields, files } = await parseForm(req);
    console.log("Form data parsed successfully");
    console.log("Fields received:", Object.keys(fields));
    console.log("Files received:", Object.keys(files));
    console.log("Sample files details:", files.samples);

    // Validate required fields with better handling
    const title = Array.isArray(fields.title) ? fields.title[0]?.trim() : (fields.title as string)?.trim() || "";
    const description = Array.isArray(fields.description) ? fields.description[0]?.trim() : (fields.description as string)?.trim() || "";
    const price = Array.isArray(fields.price) ? fields.price[0]?.trim() : (fields.price as string)?.trim() || "0";
    const category = Array.isArray(fields.category) ? fields.category[0]?.trim() : (fields.category as string)?.trim() || "traditional";
    const orientation = Array.isArray(fields.orientation) ? fields.orientation[0]?.trim() : (fields.orientation as string)?.trim() || "landscape";
    const popular = (Array.isArray(fields.popular) ? fields.popular[0] : fields.popular) === "true";

    console.log("Extracted fields:", { title, description, price, category, orientation, popular });
    console.log("Raw fields received:", fields);

    // Validate required files
    if (!files.video) {
      return NextResponse.json({ error: "Video file is required" }, { status: 400 });
    }
    if (!files.thumbnail) {
      return NextResponse.json({ error: "Thumbnail image is required" }, { status: 400 });
    }
    if (!files.xml) {
      return NextResponse.json({ error: "XML file is required" }, { status: 400 });
    }

    console.log("All required files present");

    // upload files to Cloudinary
    const videoFile = files.video as FileInfo;
    const thumbnailFile = files.thumbnail as FileInfo;
    const xmlFile = files.xml as FileInfo;
    const sampleFiles = files.samples as FileInfo | FileInfo[] | undefined;
    
    console.log("Sample files type:", typeof sampleFiles);
    console.log("Sample files is array:", Array.isArray(sampleFiles));
    if (Array.isArray(sampleFiles)) {
      console.log("Sample files count:", sampleFiles.length);
      sampleFiles.forEach((file, index) => {
        console.log(`Sample ${index + 1}:`, file.originalFilename);
      });
    } else if (sampleFiles) {
      console.log("Single sample file:", sampleFiles.originalFilename);
    } else {
      console.log("No sample files found");
    }

    // Enforce size/type constraints
    if (!ALLOWED_VIDEO.includes(videoFile.mimetype) || videoFile.size > MAX_VIDEO_BYTES) {
      return NextResponse.json({ error: "Invalid video file" }, { status: 400 });
    }
    if (!ALLOWED_IMAGE.includes(thumbnailFile.mimetype) || thumbnailFile.size > MAX_IMAGE_BYTES) {
      return NextResponse.json({ error: "Invalid thumbnail image" }, { status: 400 });
    }
    if (!ALLOWED_XML.includes(xmlFile.mimetype) || xmlFile.size > MAX_XML_BYTES) {
      return NextResponse.json({ error: "Invalid XML file" }, { status: 400 });
    }
    const validateSample = (f: FileInfo) => ALLOWED_IMAGE.includes(f.mimetype) && f.size <= MAX_IMAGE_BYTES;
    if (sampleFiles) {
      const invalid = Array.isArray(sampleFiles)
        ? sampleFiles.some((f) => !validateSample(f))
        : !validateSample(sampleFiles);
      if (invalid) {
        return NextResponse.json({ error: "One or more sample images are invalid" }, { status: 400 });
      }
    }

    console.log("Uploading files to Cloudinary...");
    
    try {
      let videoUpload: CloudinaryUploadResult, thumbnailUpload: CloudinaryUploadResult, xmlUpload: CloudinaryUploadResult, sampleUploads: CloudinaryUploadResult[] = [];
      
      // Try parallel upload first, fallback to sequential if it fails
      try {
        console.log("Attempting parallel upload...");
        const uploadPromises = [
          uploadToCloudinary(videoFile, "wedding/videos"),
          uploadToCloudinary(thumbnailFile, "wedding/thumbnails"),
          uploadToCloudinary(xmlFile, "wedding/xml")
        ];

        // Add sample file uploads to the same promise array
        if (sampleFiles) {
          if (Array.isArray(sampleFiles)) {
            uploadPromises.push(...sampleFiles.map((f: FileInfo) => uploadToCloudinary(f, "wedding/samples")));
          } else {
            uploadPromises.push(uploadToCloudinary(sampleFiles, "wedding/samples"));
          }
        }

        // Execute all uploads in parallel
        const uploadResults = await Promise.all(uploadPromises);
        
        // Extract results
        [videoUpload, thumbnailUpload, xmlUpload, ...sampleUploads] = uploadResults as CloudinaryUploadResult[];
        console.log("Parallel upload successful");
        
      } catch (parallelError) {
        console.log("Parallel upload failed, trying sequential upload...", parallelError);
        
        // Fallback to sequential upload
        videoUpload = await uploadToCloudinary(videoFile, "wedding/videos");
        console.log("Video uploaded successfully");
        
        thumbnailUpload = await uploadToCloudinary(thumbnailFile, "wedding/thumbnails");
        console.log("Thumbnail uploaded successfully");
        
        xmlUpload = await uploadToCloudinary(xmlFile, "wedding/xml");
        console.log("XML uploaded successfully");
        
        // Upload sample files
        if (sampleFiles) {
          if (Array.isArray(sampleFiles)) {
            sampleUploads = [];
            for (let i = 0; i < sampleFiles.length; i++) {
              const result = await uploadToCloudinary(sampleFiles[i], "wedding/samples");
              sampleUploads.push(result);
              console.log(`Sample ${i + 1} uploaded successfully`);
            }
          } else {
            const result = await uploadToCloudinary(sampleFiles, "wedding/samples");
            sampleUploads = [result];
            console.log("Single sample uploaded successfully");
          }
        } else {
          sampleUploads = [];
        }
        
        console.log("Sequential upload completed successfully");
      }

      console.log("All files uploaded to Cloudinary successfully");

      console.log("Saving to MongoDB...");
      console.log("Sample URLs to save:", sampleUploads.map((s) => s.secure_url));

      // save metadata to MongoDB
      const newTemplate = await Template.create({
        title,
        description,
        price,
        category,
        orientation,
        popular,
        videoUrl: videoUpload.secure_url,
        thumbnailUrl: thumbnailUpload.secure_url,
        xmlUrl: xmlUpload.secure_url,
        sampleUrls: sampleUploads.map((s) => s.secure_url),
      });
      
      console.log("Template saved to database:", {
        id: newTemplate._id,
        title: newTemplate.title,
        category: newTemplate.category,
        orientation: newTemplate.orientation,
        sampleUrlsCount: newTemplate.sampleUrls.length
      });

      console.log("Upload completed successfully!");

      return NextResponse.json({
        success: true,
        message: "Uploaded successfully 🚀",
        template: newTemplate,
      });
    } catch (cloudinaryError) {
      console.error("Cloudinary upload failed:", cloudinaryError);
      return NextResponse.json(
        { 
          error: "File upload failed", 
          details: cloudinaryError instanceof Error ? cloudinaryError.message : "Unknown upload error",
          hint: "Please check your Cloudinary credentials in .env.local file"
        }, 
        { status: 500 }
      );
    }
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json(
      { error: "Upload failed", details: err instanceof Error ? err.message : "Unknown error" },
      { status: 500 }
    );
  }
}

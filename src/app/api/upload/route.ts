import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import cloudinary from "@/lib/cloudinary";
import dbConnect from "@/lib/mongodb";
import Template from "@/models/Template";
import { writeFile, unlink } from "fs/promises";
import { join } from "path";
import { tmpdir } from "os";
import { uploadRateLimit } from "@/lib/rate-limit";
import { logger } from "@/lib/logger";
import { 
  templateSchema, 
  videoFileSchema, 
  imageFileSchema, 
  xmlFileSchema,
  type TemplateData 
} from "@/lib/validation";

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

// Helper function to clean up temporary files
async function cleanupTempFiles(files: FileInfo[]): Promise<void> {
  const cleanupPromises = files.map(async (file) => {
    try {
      await unlink(file.filepath);
      logger.debug(`Cleaned up temp file: ${file.filepath}`);
    } catch (error) {
      logger.warn(`Failed to cleanup temp file: ${file.filepath}`, { error });
    }
  });
  
  await Promise.allSettled(cleanupPromises);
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

// Enhanced upload helper with better error handling and optimization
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
        fetch_format: "auto",
        transformation: [
          { width: 1920, height: 1080, crop: "limit" }, // Limit max dimensions
          { quality: "auto:good" }
        ]
      }),
      // Add video optimization
      ...(file.mimetype.startsWith('video/') && {
        quality: "auto:good",
        format: "mp4",
        transformation: [
          { width: 1920, height: 1080, crop: "limit" }, // Limit max dimensions
          { quality: "auto:good" }
        ]
      })
    };

    // Set up timeout
    const timeoutId = setTimeout(() => {
      reject(new Error(`Upload timeout for ${file.originalFilename}`));
    }, 120000); // 2 minute timeout

    cloudinary.uploader.upload(file.filepath, uploadOptions)
      .then((result) => {
        clearTimeout(timeoutId);
        logger.info(`Successfully uploaded ${file.originalFilename} to Cloudinary`, {
          publicId: result.public_id,
          folder
        });
        resolve(result as CloudinaryUploadResult);
      })
      .catch((error) => {
        clearTimeout(timeoutId);
        logger.error(`Failed to upload ${file.originalFilename} to Cloudinary`, {
          error: error.message,
          folder
        });
        reject(error);
      });
  });
};

export async function POST(req: NextRequest) {
  const tempFiles: FileInfo[] = [];
  
  try {
    // Rate limiting check
    const rateLimitResult = await uploadRateLimit.check(req);
    if (!rateLimitResult.allowed) {
      logger.warn("Rate limit exceeded for upload request", { 
        remaining: rateLimitResult.remaining,
        resetTime: rateLimitResult.resetTime 
      }, req);
      return NextResponse.json(
        { 
          error: "Too Many Requests",
          retryAfter: Math.ceil((rateLimitResult.resetTime - Date.now()) / 1000)
        }, 
        { 
          status: 429,
          headers: {
            'Retry-After': Math.ceil((rateLimitResult.resetTime - Date.now()) / 1000).toString(),
            'X-RateLimit-Limit': '10',
            'X-RateLimit-Remaining': rateLimitResult.remaining.toString(),
            'X-RateLimit-Reset': rateLimitResult.resetTime.toString()
          }
        }
      );
    }

    // Authentication check
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token || token.isAdmin !== true) {
      logger.warn("Unauthorized upload attempt", { 
        hasToken: !!token,
        isAdmin: token?.isAdmin 
      }, req);
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    logger.info("Starting upload process", { userId: token.email }, req);
    
    // Test MongoDB connection first
    try {
      await dbConnect();
      logger.info("MongoDB connected successfully");
    } catch (dbError) {
      logger.error("MongoDB connection failed", { 
        error: dbError instanceof Error ? dbError.message : "Unknown database error" 
      }, req);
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
    logger.info("Form data parsed successfully", { 
      fieldsCount: Object.keys(fields).length,
      filesCount: Object.keys(files).length 
    });

    // Extract and validate form fields
    const title = Array.isArray(fields.title) ? fields.title[0]?.trim() : (fields.title as string)?.trim() || "";
    const description = Array.isArray(fields.description) ? fields.description[0]?.trim() : (fields.description as string)?.trim() || "";
    const price = Array.isArray(fields.price) ? fields.price[0]?.trim() : (fields.price as string)?.trim() || "0";
    const category = Array.isArray(fields.category) ? fields.category[0]?.trim() : (fields.category as string)?.trim() || "traditional";
    const orientation = Array.isArray(fields.orientation) ? fields.orientation[0]?.trim() : (fields.orientation as string)?.trim() || "landscape";
    const popular = (Array.isArray(fields.popular) ? fields.popular[0] : fields.popular) === "true";

    // Validate template data using Zod schema
    const templateData: TemplateData = {
      title,
      description,
      price: parseFloat(price),
      category: category as "traditional" | "modern" | "minimal" | "luxury",
      orientation: orientation as "landscape" | "portrait",
      popular
    };

    try {
      templateSchema.parse(templateData);
    } catch (validationError) {
      logger.warn("Template validation failed", { 
        error: validationError,
        templateData 
      }, req);
      return NextResponse.json(
        { 
          error: "Invalid template data",
          details: validationError instanceof Error ? validationError.message : "Validation failed"
        }, 
        { status: 400 }
      );
    }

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

    logger.info("All required files present");

    // Extract files and add to temp files list for cleanup
    const videoFile = files.video as FileInfo;
    const thumbnailFile = files.thumbnail as FileInfo;
    const xmlFile = files.xml as FileInfo;
    const sampleFiles = files.samples as FileInfo | FileInfo[] | undefined;
    
    // Add all files to cleanup list
    tempFiles.push(videoFile, thumbnailFile, xmlFile);
    if (sampleFiles) {
      if (Array.isArray(sampleFiles)) {
        tempFiles.push(...sampleFiles);
      } else {
        tempFiles.push(sampleFiles);
      }
    }

    logger.info("File validation starting", {
      videoFile: { name: videoFile.originalFilename, size: videoFile.size, type: videoFile.mimetype },
      thumbnailFile: { name: thumbnailFile.originalFilename, size: thumbnailFile.size, type: thumbnailFile.mimetype },
      xmlFile: { name: xmlFile.originalFilename, size: xmlFile.size, type: xmlFile.mimetype },
      sampleFilesCount: Array.isArray(sampleFiles) ? sampleFiles.length : (sampleFiles ? 1 : 0)
    });

    // Validate files using Zod schemas
    try {
      videoFileSchema.parse({
        size: videoFile.size,
        type: videoFile.mimetype,
        name: videoFile.originalFilename
      });
      
      imageFileSchema.parse({
        size: thumbnailFile.size,
        type: thumbnailFile.mimetype,
        name: thumbnailFile.originalFilename
      });
      
      xmlFileSchema.parse({
        size: xmlFile.size,
        type: xmlFile.mimetype,
        name: xmlFile.originalFilename
      });

      // Validate sample files if present
      if (sampleFiles) {
        const samplesToValidate = Array.isArray(sampleFiles) ? sampleFiles : [sampleFiles];
        for (const sample of samplesToValidate) {
          imageFileSchema.parse({
            size: sample.size,
            type: sample.mimetype,
            name: sample.originalFilename
          });
        }
      }
    } catch (validationError) {
      logger.warn("File validation failed", { 
        error: validationError instanceof Error ? validationError.message : "Unknown validation error"
      }, req);
      return NextResponse.json(
        { 
          error: "Invalid file format or size",
          details: validationError instanceof Error ? validationError.message : "File validation failed"
        }, 
        { status: 400 }
      );
    }

    logger.info("Starting Cloudinary upload process");
    
    let videoUpload: CloudinaryUploadResult, thumbnailUpload: CloudinaryUploadResult, xmlUpload: CloudinaryUploadResult, sampleUploads: CloudinaryUploadResult[] = [];
    
    try {
      // Try parallel upload first, fallback to sequential if it fails
      try {
        logger.info("Attempting parallel upload");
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
        logger.info("Parallel upload successful");
        
      } catch (parallelError) {
        logger.warn("Parallel upload failed, trying sequential upload", { 
          error: parallelError instanceof Error ? parallelError.message : "Unknown parallel upload error" 
        });
        
        // Fallback to sequential upload
        videoUpload = await uploadToCloudinary(videoFile, "wedding/videos");
        logger.info("Video uploaded successfully");
        
        thumbnailUpload = await uploadToCloudinary(thumbnailFile, "wedding/thumbnails");
        logger.info("Thumbnail uploaded successfully");
        
        xmlUpload = await uploadToCloudinary(xmlFile, "wedding/xml");
        logger.info("XML uploaded successfully");
        
        // Upload sample files
        if (sampleFiles) {
          if (Array.isArray(sampleFiles)) {
            sampleUploads = [];
            for (let i = 0; i < sampleFiles.length; i++) {
              const result = await uploadToCloudinary(sampleFiles[i], "wedding/samples");
              sampleUploads.push(result);
              logger.info(`Sample ${i + 1} uploaded successfully`);
            }
          } else {
            const result = await uploadToCloudinary(sampleFiles, "wedding/samples");
            sampleUploads = [result];
            logger.info("Single sample uploaded successfully");
          }
        } else {
          sampleUploads = [];
        }
        
        logger.info("Sequential upload completed successfully");
      }

      logger.info("All files uploaded to Cloudinary successfully");

      logger.info("Saving template to MongoDB", {
        sampleUrlsCount: sampleUploads.length
      });

      // Save metadata to MongoDB
      const newTemplate = await Template.create({
        title: templateData.title,
        description: templateData.description,
        price: templateData.price.toString(),
        category: templateData.category,
        orientation: templateData.orientation,
        popular: templateData.popular,
        videoUrl: videoUpload.secure_url,
        thumbnailUrl: thumbnailUpload.secure_url,
        xmlUrl: xmlUpload.secure_url,
        sampleUrls: sampleUploads.map((s) => s.secure_url),
      });
      
      logger.info("Template saved to database successfully", {
        id: newTemplate._id,
        title: newTemplate.title,
        category: newTemplate.category,
        orientation: newTemplate.orientation,
        sampleUrlsCount: newTemplate.sampleUrls.length
      });

      // Clean up temporary files
      await cleanupTempFiles(tempFiles);

      logger.info("Upload completed successfully", { 
        templateId: newTemplate._id,
        userId: token.email 
      }, req);

      return NextResponse.json({
        success: true,
        message: "Template uploaded successfully 🚀",
        template: {
          id: newTemplate._id,
          title: newTemplate.title,
          category: newTemplate.category,
          orientation: newTemplate.orientation,
          price: newTemplate.price,
          createdAt: newTemplate.createdAt
        },
      });
    } catch (cloudinaryError) {
      logger.error("Cloudinary upload failed", { 
        error: cloudinaryError instanceof Error ? cloudinaryError.message : "Unknown upload error"
      }, req);
      
      // Clean up temporary files on error
      await cleanupTempFiles(tempFiles);
      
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
    logger.error("Upload process failed", { 
      error: err instanceof Error ? err.message : "Unknown error"
    }, req);
    
    // Clean up temporary files on error
    await cleanupTempFiles(tempFiles);
    
    return NextResponse.json(
      { 
        error: "Upload failed", 
        details: err instanceof Error ? err.message : "Unknown error" 
      },
      { status: 500 }
    );
  }
}

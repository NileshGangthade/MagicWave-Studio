import { z } from "zod";

// File validation schemas
export const fileValidationSchema = z.object({
  size: z.number().min(1, "File cannot be empty"),
  type: z.string().min(1, "File type is required"),
  name: z.string().min(1, "File name is required"),
});

export const videoFileSchema = fileValidationSchema.extend({
  size: z.number().max(
    parseInt(process.env.MAX_VIDEO_SIZE_MB || "200") * 1024 * 1024,
    `Video file must be less than ${process.env.MAX_VIDEO_SIZE_MB || "200"}MB`
  ),
  type: z.enum([
    "video/mp4",
    "video/webm", 
    "video/quicktime",
    "video/x-matroska"
  ], {
    message: "Invalid video format. Allowed: MP4, WebM, QuickTime, MKV"
  }),
});

export const imageFileSchema = fileValidationSchema.extend({
  size: z.number().max(
    parseInt(process.env.MAX_IMAGE_SIZE_MB || "10") * 1024 * 1024,
    `Image file must be less than ${process.env.MAX_IMAGE_SIZE_MB || "10"}MB`
  ),
  type: z.enum([
    "image/jpeg",
    "image/png", 
    "image/webp",
    "image/avif"
  ], {
    message: "Invalid image format. Allowed: JPEG, PNG, WebP, AVIF"
  }),
});

export const xmlFileSchema = fileValidationSchema.extend({
  size: z.number().max(
    parseInt(process.env.MAX_XML_SIZE_MB || "2") * 1024 * 1024,
    `XML file must be less than ${process.env.MAX_XML_SIZE_MB || "2"}MB`
  ),
  type: z.enum([
    "text/xml",
    "application/xml"
  ], {
    message: "Invalid XML format"
  }),
});

// Template validation schema
export const templateSchema = z.object({
  title: z.string()
    .min(1, "Title is required")
    .max(100, "Title must be less than 100 characters")
    .trim(),
  description: z.string()
    .max(500, "Description must be less than 500 characters")
    .trim()
    .optional(),
  price: z.union([
    z.string().regex(/^\d+(\.\d{1,2})?$/, "Price must be a valid number"),
    z.number().min(0, "Price must be non-negative")
  ]).transform(val => typeof val === 'string' ? parseFloat(val) : val),
  category: z.string()
    .toLowerCase()
    .refine(val => ["traditional", "modern", "minimal", "luxury"].includes(val), {
      message: "Invalid category. Must be one of: traditional, modern, minimal, luxury"
    }),
  orientation: z.enum([
    "landscape",
    "portrait"
  ], {
    message: "Invalid orientation"
  }),
  popular: z.boolean().default(false),
});

// Upload request validation
export const uploadRequestSchema = z.object({
  video: videoFileSchema,
  thumbnail: imageFileSchema,
  xml: xmlFileSchema,
  samples: z.array(imageFileSchema).optional(),
  ...templateSchema.shape,
});

export type TemplateData = z.infer<typeof templateSchema>;
export type UploadRequest = z.infer<typeof uploadRequestSchema>;

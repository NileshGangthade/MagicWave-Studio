import mongoose, { Schema, Document } from "mongoose";

export interface ITemplate extends Document {
  title: string;
  description: string;
  price: string;
  category: string;
  orientation: string;
  popular: boolean;
  videoUrl: string;
  thumbnailUrl: string;
  xmlUrl: string;
  sampleUrls: string[];
}

const TemplateSchema = new Schema<ITemplate>(
  {
    title: { type: String, required: true },
    description: { type: String },
    price: { type: String },
    category: { type: String },
    orientation: { type: String },
    popular: { type: Boolean, default: false },
    videoUrl: { type: String },
    thumbnailUrl: { type: String },
    xmlUrl: { type: String },
    sampleUrls: [{ type: String }],
  },
  { timestamps: true }
);

export default mongoose.models.Template ||
  mongoose.model<ITemplate>("Template", TemplateSchema);

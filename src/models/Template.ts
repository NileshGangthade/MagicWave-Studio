import mongoose, { Schema, Document } from "mongoose";

export interface ITemplate extends Document {
  title: string;
  description: string;
  price: number;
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
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    category: { type: String, required: true },
    orientation: { type: String, required: true },
    popular: { type: Boolean, default: false },
    videoUrl: { type: String, required: true },
    thumbnailUrl: { type: String, required: true },
    xmlUrl: { type: String, required: true },
    sampleUrls: [{ type: String, required: true }],
  },
  { timestamps: true }
);

export default mongoose.models.Template ||
  mongoose.model<ITemplate>("Template", TemplateSchema);

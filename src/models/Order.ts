import mongoose, { Schema, Document, models, model } from "mongoose";

export interface IOrder extends Document {
  userEmail: string;
  userName?: string;
  userMobile?: string;
  templateId: string;
  templateTitle?: string;
  amount: number;
  currency: string;
  status: "pending" | "processing" | "completed" | "cancelled";
  notes?: string;
  details?: {
    fromSide?: string;
    groomSurname?: string;
    brideSurname?: string;
    groomName?: string;
    groomFather?: string;
    brideName?: string;
    brideFather?: string;
    haldiDate?: string;
    muhurat?: string;
    venue?: string;
    inviter?: string;
    language?: string; // e.g., 'mr'
  };
}

const OrderSchema = new Schema<IOrder>(
  {
    userEmail: { type: String, required: true, index: true },
    userName: { type: String },
    userMobile: { type: String },
    templateId: { type: String, required: true },
    templateTitle: { type: String },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: "INR" },
    status: { type: String, enum: ["pending", "processing", "completed", "cancelled"], default: "pending" },
    notes: { type: String },
    details: {
      fromSide: String,
      groomSurname: String,
      brideSurname: String,
      groomName: String,
      groomFather: String,
      brideName: String,
      brideFather: String,
      haldiDate: String,
      muhurat: String,
      venue: String,
      inviter: String,
      language: { type: String, default: "mr" },
    },
  },
  { timestamps: true }
);

// In dev, Next.js hot-reloads can reuse an old compiled model without new fields.
// Ensure we drop the old model so the updated schema (with details) is applied.
if (mongoose.models.Order) {
  try {
    mongoose.deleteModel("Order");
  } catch {
    // ignore
  }
}

export default models.Order || mongoose.model<IOrder>("Order", OrderSchema);



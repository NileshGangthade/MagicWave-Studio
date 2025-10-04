import mongoose, { Schema, models, model } from "mongoose";

interface OtpDoc extends mongoose.Document {
  phone: string;
  code: string;
  expiresAt: Date;
  attempts: number;
  createdAt: Date;
}

const OtpSchema = new Schema<OtpDoc>({
  phone: { type: String, required: true, index: true },
  code: { type: String, required: true },
  expiresAt: { type: Date, required: true, index: true },
  attempts: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now, expires: 600 }, // auto-remove after 10m
});

export default models.Otp || model<OtpDoc>("Otp", OtpSchema);



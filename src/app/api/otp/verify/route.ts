import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import { isValidIndianPhone, normalizePhone } from "@/lib/phone";
import Otp from "@/models/Otp";

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const { phone, code } = await req.json();
    const cleanPhone = normalizePhone(phone);
    if (!phone || !isValidIndianPhone(cleanPhone) || !/^\d{4}$/.test(code)) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }

    const doc = await Otp.findOne({ phone: cleanPhone });
    if (!doc) return NextResponse.json({ error: "OTP not found" }, { status: 404 });
    if (doc.expiresAt < new Date()) return NextResponse.json({ error: "OTP expired" }, { status: 400 });
    if (doc.code !== code) {
      doc.attempts += 1;
      await doc.save();
      return NextResponse.json({ error: "Incorrect OTP" }, { status: 400 });
    }

    await Otp.deleteOne({ _id: doc._id });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}



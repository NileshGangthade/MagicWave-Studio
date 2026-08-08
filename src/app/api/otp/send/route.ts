// app/api/send-otp/route.ts
import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import { isValidIndianPhone, normalizePhone } from "@/lib/phone";
import Otp from "@/models/Otp";

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const { phone } = await req.json();

    const cleanPhone = normalizePhone(phone);
    if (!isValidIndianPhone(cleanPhone)) {
      return NextResponse.json({ error: "Invalid phone" }, { status: 400 });
    }

    // ✅ Generate OTP
    const code = Math.floor(1000 + Math.random() * 9000).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 mins
    console.log("Generated OTP:", code);

    // ✅ Save to DB
    await Otp.findOneAndUpdate(
      { phone: cleanPhone },
      { code, expiresAt, attempts: 0, createdAt: new Date() },
      { upsert: true }
    );

    // ✅ Send WhatsApp message
    if (process.env.APP_ENV === "production") {
      const token = process.env.WHATSAPP_TOKEN;
      const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;

      const payload = {
        messaging_product: "whatsapp",
        to: cleanPhone.replace("+", ""), // Meta API expects without '+'
        type: "text",
        text: { body: `Your OTP for verification is ${code}. It expires in 5 minutes.` },
      };

      const res = await fetch(`https://graph.facebook.com/v21.0/${phoneNumberId}/messages`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      // console.log("WhatsApp API response:", data);

      if (!res.ok) {
        return NextResponse.json({ error: "Failed to send WhatsApp message", data }, { status: 500 });
      }
    } else {
      console.log(`Dev Mode OTP (not sent): ${code}`);
    }

    // ✅ Return response
    return NextResponse.json({
      ok: true,
      devCode: process.env.APP_ENV !== "production" ? code : undefined,
    });
  } catch (e) {
    console.error("OTP Error:", e);
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}

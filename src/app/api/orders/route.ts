import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Order from "@/models/Order";

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const body = await req.json();

    const {
      templateId,
      templateTitle,
      amount,
      currency = "INR",
      userEmail,
      userName,
      details,
    } = body || {};

    if (!templateId || !amount || !userEmail) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const safeDetails = typeof details === "object" && details
      ? Object.fromEntries(
          Object.entries(details).map(([k, v]) => [k, typeof v === "string" ? v.trim() : v])
        )
      : {};

    const order = await Order.create({
      templateId,
      templateTitle,
      amount,
      currency,
      userEmail,
      userName,
      status: "pending",
      details: { ...safeDetails, language: "mr" },
    });

    return NextResponse.json(order, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}



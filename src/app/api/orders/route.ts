import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Order from "@/models/Order";
import { sendMail } from "@/lib/mailer";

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
      userMobile,
      details,
    } = body || {};

    // ✅ basic manual check (not strict, just avoids empty values)
    if (!templateId || !amount || !userEmail) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const safeDetails =
      typeof details === "object" && details
        ? Object.fromEntries(
            Object.entries(details).map(([k, v]) => [
              k,
              typeof v === "string" ? v.trim() : v,
            ])
          )
        : {};

    // ✅ Save order
    const order = await Order.create({
      templateId,
      templateTitle,
      amount,
      currency,
      userEmail,
      userName,
      userMobile,
      status: "pending",
      details: { ...safeDetails, language: "mr" },
    });

    // ✅ Send emails (fire & forget)
    const adminEmail = process.env.ADMIN_EMAIL;
    const userEmailHtml = `
      <h2>Order Confirmation</h2>
      <p>Hi ${userName || "there"},</p>
      <p>Your order for <strong>${
        templateTitle || templateId
      }</strong> has been placed successfully.</p>
      <p>Amount: <strong>${amount} ${currency}</strong></p>
      <p>We will contact you shortly.</p>
    `;
    const adminEmailHtml = `
      <h2>New Order Received</h2>
      <p>Template: <strong>${templateTitle || templateId}</strong></p>
      <p>User: <strong>${userName || "-"}</strong> (${userEmail})</p>
      <p>Amount: <strong>${amount} ${currency}</strong></p>
    `;

  Promise.allSettled([
      sendMail({
        to: userEmail,
        subject: "Your order is confirmed",
        html: userEmailHtml,
      }),
      adminEmail
        ? sendMail({
            to: adminEmail,
            subject: "New order received",
            html: adminEmailHtml,
          })
        : Promise.resolve(),
    ]).catch(() => {});

    return NextResponse.json(order, { status: 201 });
  } catch (e) {
    return NextResponse.json(
      { error: (e as Error).message },
      { status: 500 }
    );
  }
}

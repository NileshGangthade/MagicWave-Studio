import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import dbConnect from "@/lib/mongodb";
import Order from "@/models/Order";

async function assertAdmin(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  if (!token || token.isAdmin !== true) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  return null;
}

export async function GET(req: NextRequest) {
  const forbidden = await assertAdmin(req);
  if (forbidden) return forbidden;

  await dbConnect();
  const orders = await Order.find().sort({ createdAt: -1 }).lean();
  return NextResponse.json(orders);
}

export async function PATCH(req: NextRequest) {
  const forbidden = await assertAdmin(req);
  if (forbidden) return forbidden;

  await dbConnect();
  const body = await req.json();
  const { id, status, notes } = body || {};
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const update: Record<string, unknown> = {};
  if (status) update.status = status;
  if (typeof notes === "string") update.notes = notes;

  const updated = await Order.findByIdAndUpdate(id, update, { new: true }).lean();
  return NextResponse.json(updated);
}

export async function DELETE(req: NextRequest) {
  const forbidden = await assertAdmin(req);
  if (forbidden) return forbidden;

  await dbConnect();
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  await Order.findByIdAndDelete(id);
  return NextResponse.json({ success: true });
}



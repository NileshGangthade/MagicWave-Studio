import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import dbConnect from "@/lib/mongodb";
import Template from "@/models/Template";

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
  const templates = await Template.find().sort({ createdAt: -1 }).lean();
  return NextResponse.json(templates);
}

export async function PATCH(req: NextRequest) {
  const forbidden = await assertAdmin(req);
  if (forbidden) return forbidden;
  await dbConnect();
  const body = await req.json();
  const { id, ...update } = body || {};
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  const updated = await Template.findByIdAndUpdate(id, update, { new: true }).lean();
  return NextResponse.json(updated);
}

export async function DELETE(req: NextRequest) {
  const forbidden = await assertAdmin(req);
  if (forbidden) return forbidden;
  await dbConnect();
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  await Template.findByIdAndDelete(id);
  return NextResponse.json({ success: true });
}



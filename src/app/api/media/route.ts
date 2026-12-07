import { NextResponse } from "next/server";
import { media as fallback } from "@/lib/data";
import { prisma } from "@/lib/prisma";
export async function GET() {
  try { const item = await prisma.mediaContent.findFirst(); if (item) return NextResponse.json(item); }
  catch { /* Use bundled MVP content until a database is connected. */ }
  return NextResponse.json(fallback);
}

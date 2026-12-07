import { NextResponse } from "next/server";
import { lessons as fallback } from "@/lib/data";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const lessons = await prisma.lessonCard.findMany({ orderBy: { order: "asc" } });
    if (lessons.length) return NextResponse.json(lessons);
  } catch { /* Use bundled MVP content until a database is connected. */ }
  return NextResponse.json(fallback);
}

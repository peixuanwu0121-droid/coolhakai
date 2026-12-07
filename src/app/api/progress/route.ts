import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const { cardId, score = 100, email = "demo@hakkapulse.app", dialect = "sixian" } = await request.json();
  if (!cardId || typeof cardId !== "string") return NextResponse.json({ error: "cardId is required" }, { status: 400 });
  try {
    const now = new Date();
    const today = new Date(now); today.setHours(0, 0, 0, 0);
    const user = await prisma.user.upsert({ where: { email }, update: {}, create: { email, dialect } });
    const previous = await prisma.userProgress.findFirst({ where: { userId: user.id, cardId, completedAt: { gte: today } } });
    if (previous) return NextResponse.json({ ok: true, xp: user.totalXp, streak: user.streakCount, alreadyCompleted: true });
    const last = user.lastPracticeDate ? new Date(user.lastPracticeDate) : null;
    const yesterday = new Date(today); yesterday.setDate(yesterday.getDate() - 1);
    const streak = last && last >= today ? user.streakCount : last && last >= yesterday ? user.streakCount + 1 : 1;
    await prisma.$transaction([
      prisma.userProgress.create({ data: { userId: user.id, cardId, score: Math.max(0, Math.min(100, Number(score))), xpAwarded: 20 } }),
      prisma.user.update({ where: { id: user.id }, data: { totalXp: { increment: 20 }, streakCount: streak, lastPracticeDate: now } }),
    ]);
    return NextResponse.json({ ok: true, xp: user.totalXp + 20, streak });
  } catch { return NextResponse.json({ error: "Database is unavailable. Progress remains on this device." }, { status: 503 }); }
}

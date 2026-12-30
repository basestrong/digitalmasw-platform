import { NextRequest, NextResponse } from "next/server";
import { getSessionUser, readDb, writeDb } from "@/lib/store";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ completedLessonIds: [] });
  const db = readDb();
  const record = db.academyProgress.find((p) => p.userId === user.id);
  return NextResponse.json({ completedLessonIds: record?.completedLessonIds || [] });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in to save Academy progress." }, { status: 401 });

  const { lessonId } = (await req.json()) as { lessonId?: string };
  if (!lessonId) return NextResponse.json({ error: "lessonId required" }, { status: 400 });

  const db = readDb();
  let record = db.academyProgress.find((p) => p.userId === user.id);
  if (!record) {
    record = { userId: user.id, completedLessonIds: [] };
    db.academyProgress.push(record);
  }

  if (record.completedLessonIds.includes(lessonId)) {
    record.completedLessonIds = record.completedLessonIds.filter((id) => id !== lessonId);
  } else {
    record.completedLessonIds.push(lessonId);
  }
  writeDb(db);
  return NextResponse.json({ ok: true, completedLessonIds: record.completedLessonIds });
}

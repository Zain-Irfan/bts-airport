import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authStaff } from "@/lib/auth";
import { cmsRoute } from "@/lib/cms/admin-api";
import { settingsFields } from "@/lib/cms/validate";

export async function GET() {
  const session = await authStaff();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rows = await prisma.setting.findMany();
  const settings: Record<string, string> = {};
  for (const row of rows) settings[row.key] = row.value;
  return NextResponse.json(settings);
}

/** Saves site settings. Every key has its own check (see SETTINGS in src/lib/cms/validate.ts). */
export async function POST(req: Request) {
  return cmsRoute(async () => {
    const entries = settingsFields(await req.json());
    await prisma.$transaction(
      entries.map(([key, value]) =>
        prisma.setting.upsert({ where: { key }, update: { value }, create: { key, value } }),
      ),
    );
  });
}

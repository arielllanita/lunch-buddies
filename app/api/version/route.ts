import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    commit: process.env.GIT_COMMIT_SHA ?? "unknown",
    shortCommit: process.env.GIT_COMMIT_SHORT ?? "unknown",
  });
}

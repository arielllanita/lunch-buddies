import prisma from "@/prisma/client";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export async function GET(req: NextRequest) {
  const results: Record<string, any> = {};

  console.log("--- Starting Backfill Migration ---");

  const models: Record<string, string> = {
    user: "users",
    supplier: "suppliers",
    group: "groups",
    dish: "dishes",
  };

  for (const [model, collection] of Object.entries(models)) {
    try {
      // Use raw MongoDB command to update documents where isActive field doesn't exist
      const result = await prisma.$runCommandRaw({
        update: collection,
        updates: [
          {
            q: { isActive: { $exists: false } },
            u: { $set: { isActive: true } },
            multi: true,
          },
        ],
      });

      const updatedCount = result.nModified || 0;
      results[model] = { status: "success", updatedCount };
      console.log(`✅ Model "${model}": Updated ${updatedCount} documents.`);
    } catch (error: any) {
      results[model] = { status: "error", message: error?.message ?? "Unknown error" };
      console.error(`❌ Error updating model "${model}": ${error?.message ?? "Unknown error"}`);
    }
  }

  return NextResponse.json({
    message: "Migration Complete",
    details: results,
  });
}

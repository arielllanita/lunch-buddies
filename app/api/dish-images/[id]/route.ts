import { dishImageGet } from "@/lib/dish_image";
import { notFound } from "next/navigation";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const { id } = params;
  const imageFile = await dishImageGet(id);

  if (!imageFile) return notFound();

  const headers = new Headers();

  const type = id.split(".").at(-1) ?? "*";
  headers.set("Content-Type", `image/${type}`);

  return new NextResponse(imageFile, { status: 200, statusText: "OK", headers });
}

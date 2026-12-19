import { NextResponse } from "next/server";
import { lookupBin } from "@/lib/bin-lookup";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const bin = searchParams.get("bin") ?? "";
  return NextResponse.json(lookupBin(bin));
}

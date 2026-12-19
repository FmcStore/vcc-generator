import { NextResponse } from "next/server";
import { validateIban } from "@/lib/iban-validate";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Send a JSON body." }, { status: 400 });
  }
  const iban =
    body && typeof body === "object" && "iban" in body
      ? (body as { iban?: unknown }).iban
      : undefined;
  if (typeof iban !== "string") {
    return NextResponse.json({ error: "Send a JSON body." }, { status: 400 });
  }
  return NextResponse.json(validateIban(iban));
}

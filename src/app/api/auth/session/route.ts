import { NextResponse } from "next/server";
import { readToken } from "@/lib/session";


/** Lightweight client check: is there a session cookie? Used to hide the sign-up offer for logged-in users. */
export async function GET() {
  const token = await readToken();
  return NextResponse.json(
    { signedIn: Boolean(token) },
    { headers: { "Cache-Control": "no-store" } },
  );
}

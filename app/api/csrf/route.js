import { NextResponse } from "next/server";
import { createToken } from "@/lib/csrf";

export const dynamic = 'force-dynamic';

export async function GET() {
  const token = createToken();
  return NextResponse.json({ token });
}

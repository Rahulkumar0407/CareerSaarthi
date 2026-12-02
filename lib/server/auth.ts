import { NextRequest } from "next/server";
import jwt from "jsonwebtoken";

export const runtime = "nodejs";

export async function getAuthUserId(req: NextRequest): Promise<string | null> {
  const secret = process.env.JWT_SECRET;
  if (!secret) return null;

  const auth = req.headers.get("authorization");
  if (!auth) return null;
  const match = auth.match(/^Bearer\s+(.+)$/i);
  if (!match) return null;
  const token = match[1].trim();
  if (!token) return null;

  try {
    const decoded = jwt.verify(token, secret);
    if (typeof decoded === "string") return null;
    const userId = (decoded as any)?.userId;
    if (!userId || typeof userId !== "string") return null;
    return userId;
  } catch {
    return null;
  }
}
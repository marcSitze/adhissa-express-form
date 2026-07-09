import { cookies } from "next/headers";
import crypto from "crypto";

const SECRET = process.env.ADMIN_SESSION_SECRET || "default-secret-change-me-1234567890";
const COOKIE_NAME = "admin_session";

export interface SessionData {
  role: string;
  expiresAt: number;
}

export function signSession(data: SessionData): string {
  const dataStr = JSON.stringify(data);
  const dataBase64 = Buffer.from(dataStr).toString("base64");
  const hmac = crypto.createHmac("sha256", SECRET).update(dataStr).digest("hex");
  return `${dataBase64}.${hmac}`;
}

export function verifySession(cookieValue: string): SessionData | null {
  try {
    const [dataBase64, hmac] = cookieValue.split(".");
    if (!dataBase64 || !hmac) return null;
    
    const dataStr = Buffer.from(dataBase64, "base64").toString("utf-8");
    const expectedHmac = crypto.createHmac("sha256", SECRET).update(dataStr).digest("hex");
    
    if (hmac !== expectedHmac) {
      return null;
    }
    
    const data = JSON.parse(dataStr) as SessionData;
    if (data.expiresAt < Date.now()) {
      return null;
    }
    
    return data;
  } catch (error) {
    return null;
  }
}

export async function getAdminSession(): Promise<SessionData | null> {
  const cookieStore = await cookies();
  const cookie = cookieStore.get(COOKIE_NAME);
  if (!cookie) return null;
  
  return verifySession(cookie.value);
}

export async function setAdminSession() {
  const sessionData: SessionData = {
    role: "admin",
    expiresAt: Date.now() + 2 * 60 * 60 * 1000, // 2 hours
  };
  
  const token = signSession(sessionData);
  const cookieStore = await cookies();
  cookieStore.set({
    name: COOKIE_NAME,
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 2 * 60 * 60, // 2 hours in seconds
  });
}

export async function clearAdminSession() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

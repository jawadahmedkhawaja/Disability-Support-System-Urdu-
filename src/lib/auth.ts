import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "./prisma";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "ajk-social-welfare-disability-support-secret-2026"
);

export const COOKIE_NAME = "ajk_sw_token";

export interface SessionPayload {
  user_id: number;
  email: string;
  role: "admin" | "donor" | "beneficiary";
  name: string;
}

export async function signToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(JWT_SECRET);
}

export async function verifyToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  const payload = await verifyToken(token);
  if (!payload) return null;

  const user = await prisma.user.findUnique({
    where: { user_id: payload.user_id },
    select: {
      user_id: true,
      name: true,
      email: true,
      role: true,
      phone_number: true,
      is_verified: true,
      created_at: true,
    },
  });

  if (!user) return null;

  return {
    ...user,
    username: user.email.split("@")[0],
  };
}

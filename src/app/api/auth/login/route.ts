import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { COOKIE_NAME, signToken } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { username, email, password } = body;
    const identifier = String(username || email || "")
      .toLowerCase()
      .trim();

    if (!identifier || !password) {
      return NextResponse.json(
        { error: "یوزر نیم اور پاس ورڈ درج کرنا لازمی ہے۔" },
        { status: 400 }
      );
    }

    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { username: identifier },
          { email: identifier },
          { email: `${identifier}@ajk.gov.pk` },
        ],
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: "یوزر نیم یا پاس ورڈ غلط ہے۔" },
        { status: 401 }
      );
    }

    const valid = await bcrypt.compare(String(password), user.password_hash);
    if (!valid) {
      return NextResponse.json(
        { error: "یوزر نیم یا پاس ورڈ غلط ہے۔" },
        { status: 401 }
      );
    }

    const token = await signToken({
      user_id: user.user_id,
      email: user.email,
      role: user.role as "admin" | "donor" | "beneficiary",
      name: user.name,
    });

    const res = NextResponse.json({
      user: {
        user_id: user.user_id,
        username: user.username,
        name: user.name,
        email: user.email,
        role: user.role,
        phone_number: user.phone_number,
        is_verified: user.is_verified,
      },
    });

    res.cookies.set(COOKIE_NAME, token, {
      httpOnly: true,
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
      sameSite: "lax",
    });

    return res;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      { error: "لاگ ان کے دوران خرابی پیش آئی۔" },
      { status: 500 }
    );
  }
}

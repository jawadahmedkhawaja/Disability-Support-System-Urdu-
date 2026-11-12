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

    const rawPassword = typeof password === "string" ? password : "";

    if (!identifier) {
      return NextResponse.json(
        { error: "براہ کرم اپنا یوزر نیم درج کریں۔", field: "username" },
        { status: 400 }
      );
    }

    if (identifier.length < 3 || identifier.length > 50) {
      return NextResponse.json(
        { error: "یوزر نیم کم از کم 3 اور زیادہ سے زیادہ 50 حروف پر مشتمل ہونا چاہیے۔", field: "username" },
        { status: 400 }
      );
    }

    if (!/^[a-z0-9_.-]+(@[a-z0-9.-]+\.[a-z]{2,})?$/i.test(identifier)) {
      return NextResponse.json(
        { error: "یوزر نیم میں صرف انگریزی حروف، نمبرز یا انڈرسکور (_) استعمال کریں (خالی جگہ نہیں)۔", field: "username" },
        { status: 400 }
      );
    }

    if (!rawPassword) {
      return NextResponse.json(
        { error: "براہ کرم اپنا پاس ورڈ درج کریں۔", field: "password" },
        { status: 400 }
      );
    }

    if (rawPassword.length < 6 || rawPassword.length > 64) {
      return NextResponse.json(
        { error: "پاس ورڈ کم از کم 6 حروف پر مشتمل ہونا چاہیے۔", field: "password" },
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

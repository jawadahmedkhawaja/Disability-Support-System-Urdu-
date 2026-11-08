import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { COOKIE_NAME, signToken } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { username, name, email, password, role, phone_number } = body;

    const cleanUsername = String(username || email || "")
      .toLowerCase()
      .trim()
      .split("@")[0];

    if (!cleanUsername || !name || !password || !role || !phone_number) {
      return NextResponse.json(
        { error: "تمام مطلوبہ خانے (یوزر نیم، نام، فون نمبر اور پاس ورڈ) پُر کرنا لازمی ہیں۔" },
        { status: 400 }
      );
    }

    if (!["donor", "beneficiary"].includes(role)) {
      return NextResponse.json(
        { error: "صرف مستحق فرد یا عطیہ دہندہ کے طور پر رجسٹریشن ممکن ہے۔" },
        { status: 400 }
      );
    }

    if (String(password).length < 6) {
      return NextResponse.json(
        { error: "پاس ورڈ کم از کم 6 حروف پر مشتمل ہونا چاہیے۔" },
        { status: 400 }
      );
    }

    const cleanEmail = `${cleanUsername}@ajk.gov.pk`;

    const existing = await prisma.user.findFirst({
      where: {
        OR: [{ username: cleanUsername }, { email: cleanEmail }],
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: "یہ یوزر نیم پہلے سے موجود ہے۔ براہ کرم کوئی دوسرا یوزر نیم منتخب کریں۔" },
        { status: 409 }
      );
    }

    const password_hash = await bcrypt.hash(String(password), 10);

    const user = await prisma.user.create({
      data: {
        username: cleanUsername,
        name: String(name).trim(),
        email: cleanEmail,
        password_hash,
        role,
        phone_number: String(phone_number).trim(),
        is_verified: role === "donor",
      },
    });

    await prisma.notification.create({
      data: {
        user_id: user.user_id,
        title: "خوش آمدید — محکمہ سماجی بہبود حکومت آزاد جموں و کشمیر",
        message:
          role === "beneficiary"
            ? "آپ کا اکاؤنٹ بن چکا ہے۔ معاون آلات کی درخواست دینے کے لیے براہ کرم اپنے معذوری سرٹیفکیٹ اور شناختی کارڈ کی تصاویر اپ لوڈ کر کے تصدیق مکمل کریں۔"
            : "آپ کا بطور عطیہ دہندہ اکاؤنٹ بن چکا ہے۔ آپ نقد رقم یا معاون آلات کا عطیہ دے سکتے ہیں۔",
      },
    });

    const token = await signToken({
      user_id: user.user_id,
      email: user.email,
      role: user.role as "donor" | "beneficiary",
      name: user.name,
    });

    const res = NextResponse.json(
      {
        user: {
          user_id: user.user_id,
          username: user.username,
          name: user.name,
          email: user.email,
          role: user.role,
          phone_number: user.phone_number,
          is_verified: user.is_verified,
        },
      },
      { status: 201 }
    );

    res.cookies.set(COOKIE_NAME, token, {
      httpOnly: true,
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
      sameSite: "lax",
    });

    return res;
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json(
      { error: "رجسٹریشن کے دوران خرابی پیش آئی۔" },
      { status: 500 }
    );
  }
}

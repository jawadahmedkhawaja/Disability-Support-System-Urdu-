import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { COOKIE_NAME, signToken } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { username, name, email, password, role, phone_number } = body;

    const rawUsername = String(username || email || "")
      .trim()
      .split("@")[0];
    const cleanUsername = rawUsername.toLowerCase();
    const cleanName = String(name || "").trim();
    const rawPhone = String(phone_number || "").trim();
    const rawPassword = typeof password === "string" ? password : "";

    if (!cleanUsername || !cleanName || !rawPassword || !role || !rawPhone) {
      return NextResponse.json(
        { error: "تمام مطلوبہ خانے (یوزر نیم، نام، فون نمبر اور پاس ورڈ) پُر کرنا لازمی ہیں۔" },
        { status: 400 }
      );
    }

    if (!["donor", "beneficiary"].includes(role)) {
      return NextResponse.json(
        { error: "صرف مستحق فرد یا عطیہ دہندہ کے طور پر رجسٹریشن ممکن ہے۔", field: "role" },
        { status: 400 }
      );
    }

    if (cleanUsername.length < 3 || cleanUsername.length > 25) {
      return NextResponse.json(
        { error: "یوزر نیم 3 سے 25 حروف کے درمیان ہونا چاہیے۔", field: "regUsername" },
        { status: 400 }
      );
    }

    if (!/^[a-zA-Z][a-zA-Z0-9_]*$/.test(rawUsername)) {
      return NextResponse.json(
        {
          error:
            "یوزر نیم انگریزی حرف سے شروع ہونا چاہیے اور اس میں صرف انگریزی حروف، نمبرز یا انڈرسکور (_) ہو سکتے ہیں۔",
          field: "regUsername",
        },
        { status: 400 }
      );
    }

    if (cleanName.length < 3 || cleanName.length > 60) {
      return NextResponse.json(
        { error: "مکمل نام 3 سے 60 حروف کے درمیان ہونا چاہیے۔", field: "name" },
        { status: 400 }
      );
    }

    if (!/^[\u0600-\u06FFa-zA-Z\s.()-]+$/.test(cleanName)) {
      return NextResponse.json(
        {
          error: "مکمل نام میں صرف اردو یا انگریزی حروف ہونے چاہئیں (نمبرز یا خصوصی علامات نہیں)۔",
          field: "name",
        },
        { status: 400 }
      );
    }

    const digitsOnlyPhone = rawPhone.replace(/[\s-]/g, "");
    if (!/^03\d{9}$/.test(digitsOnlyPhone)) {
      return NextResponse.json(
        {
          error: "درست پاکستانی/آزاد کشمیر موبائل نمبر درج کریں (مثال: 0300-1234567)۔",
          field: "phone",
        },
        { status: 400 }
      );
    }
    const formattedPhone = `${digitsOnlyPhone.slice(0, 4)}-${digitsOnlyPhone.slice(4)}`;

    if (rawPassword.length < 6 || rawPassword.length > 64) {
      return NextResponse.json(
        { error: "پاس ورڈ کم از کم 6 حروف پر مشتمل ہونا چاہیے۔", field: "regPassword" },
        { status: 400 }
      );
    }

    if (!/^(?=.*[A-Za-z])(?=.*\d).{6,64}$/.test(rawPassword)) {
      return NextResponse.json(
        {
          error: "مضبوط پاس ورڈ کے لیے کم از کم ایک انگریزی حرف اور ایک نمبر شامل ہونا لازمی ہے۔",
          field: "regPassword",
        },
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
        {
          error: "یہ یوزر نیم پہلے سے موجود ہے۔ براہ کرم کوئی دوسرا یوزر نیم منتخب کریں۔",
          field: "regUsername",
        },
        { status: 409 }
      );
    }

    const password_hash = await bcrypt.hash(rawPassword, 10);

    const user = await prisma.user.create({
      data: {
        username: cleanUsername,
        name: cleanName,
        email: cleanEmail,
        password_hash,
        role,
        phone_number: formattedPhone,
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

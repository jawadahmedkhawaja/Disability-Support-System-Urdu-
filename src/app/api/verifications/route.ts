import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "لاگ ان ہونا ضروری ہے۔" }, { status: 401 });
  }

  if (user.role === "admin") {
    const verifications = await prisma.beneficiaryVerification.findMany({
      include: {
        beneficiary: {
          select: {
            user_id: true,
            name: true,
            email: true,
            phone_number: true,
            is_verified: true,
          },
        },
        verifier: {
          select: { user_id: true, name: true },
        },
      },
      orderBy: { created_at: "desc" },
    });
    return NextResponse.json({ verifications });
  }

  if (user.role === "beneficiary") {
    const verifications = await prisma.beneficiaryVerification.findMany({
      where: { beneficiary_id: user.user_id },
      include: {
        verifier: { select: { user_id: true, name: true } },
      },
      orderBy: { created_at: "desc" },
    });
    return NextResponse.json({ verifications });
  }

  return NextResponse.json({ error: "غیر مجاز رسائی۔" }, { status: 403 });
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "beneficiary") {
      return NextResponse.json(
        { error: "صرف مستحق افراد دستاویزات کی تصاویر جمع کروا سکتے ہیں۔" },
        { status: 403 }
      );
    }

    if (user.is_verified) {
      return NextResponse.json(
        { error: "آپ کی دستاویزات پہلے ہی تصدیق شدہ ہیں۔" },
        { status: 400 }
      );
    }

    const existingActive = await prisma.beneficiaryVerification.findFirst({
      where: {
        beneficiary_id: user.user_id,
        status: { in: ["pending", "approved"] },
      },
    });

    if (existingActive) {
      return NextResponse.json(
        {
          error:
            "آپ کی دستاویزات کی تصاویر پہلے ہی ایڈمن کو منظوری کے لیے بھیجی جا چکی ہیں۔",
        },
        { status: 400 }
      );
    }

    const body = await req.json();
    const { disability_details, document_images, document_url } = body;

    const images: string[] = Array.isArray(document_images)
      ? document_images.filter(Boolean)
      : document_url
      ? [String(document_url)]
      : [];

    if (images.length === 0) {
      return NextResponse.json(
        {
          error:
            "براہ کرم دستاویزات (معذوری سرٹیفکیٹ / شناختی کارڈ) کی کم از کم ایک تصویر اپ لوڈ کریں۔",
        },
        { status: 400 }
      );
    }

    const detailsText = disability_details
      ? String(disability_details).trim()
      : "معذوری سرٹیفکیٹ اور شناختی کارڈ کی تصاویر منسلک ہیں";

    const verification = await prisma.beneficiaryVerification.create({
      data: {
        beneficiary_id: user.user_id,
        disability_details: detailsText,
        document_url: JSON.stringify(images),
        status: "pending",
      },
    });

    await prisma.notification.create({
      data: {
        user_id: user.user_id,
        title: "دستاویزات تصدیق کے لیے موصول ہو گئیں",
        message:
          "آپ کے معذوری سرٹیفکیٹ اور شناختی کارڈ کی تصاویر ایڈمنسٹریٹر کو معائنے کے لیے بھجوا دی گئی ہیں۔ تصدیق مکمل ہوتے ہی آپ کو یہاں اطلاع مل جائے گی۔",
        is_read: false,
      },
    });

    return NextResponse.json({ verification }, { status: 201 });
  } catch (err) {
    console.error("Verification submit error:", err);
    return NextResponse.json(
      { error: "تصدیقی دستاویزات کی تصاویر جمع کروانے میں خرابی پیش آئی۔" },
      { status: 500 }
    );
  }
}

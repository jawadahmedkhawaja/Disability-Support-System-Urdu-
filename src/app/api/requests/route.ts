import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "لاگ ان ہونا ضروری ہے۔" }, { status: 401 });
  }

  if (user.role === "admin") {
    const requests = await prisma.resourceRequest.findMany({
      include: {
        beneficiary: {
          select: { user_id: true, name: true, email: true, phone_number: true, is_verified: true },
        },
        resource: true,
        reviewer: { select: { user_id: true, name: true } },
        issues: true,
      },
      orderBy: { requested_at: "desc" },
    });
    return NextResponse.json({ requests });
  }

  if (user.role === "beneficiary") {
    const requests = await prisma.resourceRequest.findMany({
      where: { beneficiary_id: user.user_id },
      include: {
        resource: true,
        reviewer: { select: { user_id: true, name: true } },
        issues: {
          include: {
            donation: {
              include: { donor: { select: { name: true } } },
            },
          },
        },
      },
      orderBy: { requested_at: "desc" },
    });
    return NextResponse.json({ requests });
  }

  return NextResponse.json({ error: "غیر مجاز رسائی۔" }, { status: 403 });
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "beneficiary") {
      return NextResponse.json(
        { error: "صرف مستحق افراد معاون آلات کی درخواست جمع کروا سکتے ہیں۔" },
        { status: 403 }
      );
    }

    if (!user.is_verified) {
      return NextResponse.json(
        {
          error:
            "درخواست جمع کروانے سے قبل آپ کے معذوری سرٹیفکیٹ کی تصدیق ہونا لازمی ہے۔ براہ کرم پہلے اپنی دستاویزات کی تصدیق کروائیں۔",
        },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { resource_id, quantity, notes } = body;

    const resId = Number(resource_id);
    const qty = Number(quantity ?? 1);

    if (!resId || isNaN(qty) || qty <= 0) {
      return NextResponse.json(
        { error: "معاون آلہ اور درست مقدار منتخب کرنا لازمی ہے۔" },
        { status: 400 }
      );
    }

    const request = await prisma.resourceRequest.create({
      data: {
        beneficiary_id: user.user_id,
        resource_id: resId,
        quantity: qty,
        status: "pending",
        notes: notes ? String(notes).trim() : null,
      },
      include: {
        resource: true,
      },
    });

    await prisma.notification.create({
      data: {
        user_id: user.user_id,
        title: `درخواست جمع ہو گئی: ${request.resource.resource_name}`,
        message: `آپ کی ${qty} عدد ${request.resource.resource_name} کے حصول کی درخواست موصول ہو گئی ہے اور ایڈمنسٹریٹر کی منظوری کے لیے زیرِ غور ہے۔`,
        is_read: false,
      },
    });

    return NextResponse.json({ request }, { status: 201 });
  } catch (err) {
    console.error("Create request error:", err);
    return NextResponse.json(
      { error: "درخواست جمع کروانے میں خرابی پیش آئی۔" },
      { status: 500 }
    );
  }
}

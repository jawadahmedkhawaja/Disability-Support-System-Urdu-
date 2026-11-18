import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "لاگ ان ہونا ضروری ہے۔" }, { status: 401 });
  }

  if (user.role === "admin") {
    const issues = await prisma.resourceIssue.findMany({
      include: {
        resource: true,
        beneficiary: { select: { user_id: true, name: true, phone_number: true } },
        issuer: { select: { user_id: true, name: true } },
        return_recorder: { select: { user_id: true, name: true } },
        donation: {
          include: { donor: { select: { user_id: true, name: true } } },
        },
        request: true,
      },
      orderBy: { issued_at: "desc" },
    });
    return NextResponse.json({ issues });
  }

  if (user.role === "beneficiary") {
    const issues = await prisma.resourceIssue.findMany({
      where: { beneficiary_id: user.user_id },
      include: {
        resource: true,
        issuer: { select: { user_id: true, name: true } },
        donation: {
          include: { donor: { select: { name: true } } },
        },
        request: true,
      },
      orderBy: { issued_at: "desc" },
    });
    return NextResponse.json({ issues });
  }

  return NextResponse.json({ error: "غیر مجاز رسائی۔" }, { status: 403 });
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json(
        { error: "صرف ایڈمنسٹریٹر معاون آلات جاری کر سکتا ہے۔" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { request_id, donation_id, quantity } = body;

    const reqId = Number(request_id);
    if (!reqId) {
      return NextResponse.json(
        { error: "منظور شدہ درخواست منتخب کرنا لازمی ہے۔" },
        { status: 400 }
      );
    }

    const requestRecord = await prisma.resourceRequest.findUnique({
      where: { request_id: reqId },
      include: { resource: true, beneficiary: true },
    });

    if (!requestRecord) {
      return NextResponse.json(
        { error: "درخواست کا ریکارڈ نہیں ملا۔" },
        { status: 404 }
      );
    }

    if (requestRecord.status !== "approved") {
      return NextResponse.json(
        { error: "صرف منظور شدہ (approved) درخواستوں پر سامان جاری کیا جا سکتا ہے۔" },
        { status: 400 }
      );
    }

    const issueQty = Number(quantity ?? requestRecord.quantity);
    if (isNaN(issueQty) || issueQty <= 0) {
      return NextResponse.json(
        { error: "جاری کرنے کی مقدار صفر سے زیادہ ہونی چاہیے۔" },
        { status: 400 }
      );
    }

    if (requestRecord.resource.quantity_available < issueQty) {
      return NextResponse.json(
        {
          error: `سٹاک میں مطلوبہ مقدار دستیاب نہیں ہے۔ (دستیاب: ${requestRecord.resource.quantity_available}، مطلوبہ: ${issueQty})`,
        },
        { status: 400 }
      );
    }

    const issue = await prisma.$transaction(async (tx) => {
      // 1. Decrease stock
      await tx.resource.update({
        where: { resource_id: requestRecord.resource_id },
        data: {
          quantity_available: { decrement: issueQty },
        },
      });

      // 2. Mark request fulfilled
      await tx.resourceRequest.update({
        where: { request_id: reqId },
        data: { status: "fulfilled" },
      });

      // 3. Create ResourceIssue record
      const createdIssue = await tx.resourceIssue.create({
        data: {
          request_id: reqId,
          resource_id: requestRecord.resource_id,
          donation_id: donation_id ? Number(donation_id) : null,
          beneficiary_id: requestRecord.beneficiary_id,
          issued_by: user.user_id,
          quantity: issueQty,
        },
        include: {
          resource: true,
          beneficiary: true,
          donation: true,
        },
      });

      // 4. Notify beneficiary (in-app alert)
      await tx.notification.create({
        data: {
          user_id: requestRecord.beneficiary_id,
          title: `معاون آلہ جاری کر دیا گیا: ${requestRecord.resource.resource_name}`,
          message: `محترم ${requestRecord.beneficiary.name}، آپ کے لیے ${issueQty} عدد ${requestRecord.resource.resource_name} جاری کر دیا گیا ہے۔ براہ کرم اپنا اصل شناختی کارڈ دکھا کر ضلعی دفتر سماجی بہبود سے وصول کریں۔`,
          is_read: false,
        },
      });

      // 5. If linked to a donor's donation, notify the donor too
      if (createdIssue.donation) {
        await tx.notification.create({
          data: {
            user_id: createdIssue.donation.donor_id,
            title: "آپ کے عطیے سے مستحق فرد کو آلہ جاری کیا گیا",
            message: `آپ کے عطیے سے ${issueQty} عدد ${requestRecord.resource.resource_name} مستحق فرد (${requestRecord.beneficiary.name}) کو جاری کر دیا گیا ہے۔`,
            is_read: false,
          },
        });
      }

      return createdIssue;
    });

    return NextResponse.json({ issue }, { status: 201 });
  } catch (err) {
    console.error("Create issue error:", err);
    return NextResponse.json(
      { error: "سامان جاری کرنے کے دوران خرابی پیش آئی۔" },
      { status: 500 }
    );
  }
}

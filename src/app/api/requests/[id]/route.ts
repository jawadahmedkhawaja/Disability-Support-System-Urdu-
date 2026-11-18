import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "لاگ ان ہونا ضروری ہے۔" }, { status: 401 });
    }

    const { id } = await params;
    const requestId = Number(id);
    const body = await req.json();
    const { status, notes } = body;

    const existing = await prisma.resourceRequest.findUnique({
      where: { request_id: requestId },
      include: { resource: true, beneficiary: true },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "درخواست کا ریکارڈ نہیں ملا۔" },
        { status: 404 }
      );
    }

    // Beneficiary can cancel their own pending request
    if (user.role === "beneficiary") {
      if (existing.beneficiary_id !== user.user_id || status !== "cancelled") {
        return NextResponse.json({ error: "غیر مجاز عمل۔" }, { status: 403 });
      }
      const cancelled = await prisma.resourceRequest.update({
        where: { request_id: requestId },
        data: { status: "cancelled" },
      });
      return NextResponse.json({ request: cancelled });
    }

    if (user.role !== "admin") {
      return NextResponse.json({ error: "غیر مجاز رسائی۔" }, { status: 403 });
    }

    if (!["approved", "rejected"].includes(status)) {
      return NextResponse.json(
        { error: "حیثیت approved یا rejected ہونی چاہیے۔" },
        { status: 400 }
      );
    }

    if (status === "rejected" && !notes) {
      return NextResponse.json(
        { error: "درخواست مسترد کرنے کی وجہ درج کرنا لازمی ہے۔" },
        { status: 400 }
      );
    }

    if (status === "approved" && !existing.beneficiary.is_verified) {
      return NextResponse.json(
        { error: "غیر تصدیق شدہ مستحق فرد کی درخواست منظور نہیں کی جا سکتی۔" },
        { status: 400 }
      );
    }

    const beneficiaryName = existing.beneficiary.name;
    const resourceName = existing.resource.resource_name;

    const notifTitle =
      status === "approved"
        ? `درخواست منظور کر لی گئی: ${resourceName}`
        : `درخواست مسترد کر دی گئی: ${resourceName}`;

    const notifMessage =
      status === "approved"
        ? `محترم ${beneficiaryName}، آپ کی ${existing.quantity} عدد ${resourceName} کے حصول کی درخواست ایڈمنسٹریٹر کی جانب سے منظور کر لی گئی ہے۔ جلد ہی آپ کو آلہ جاری کر دیا جائے گا۔`
        : `محترم ${beneficiaryName}، آپ کی ${resourceName} کے حصول کی درخواست مسترد کر دی گئی ہے۔ وجہ: ${notes}`;

    const updated = await prisma.$transaction(async (tx) => {
      const reqUpdate = await tx.resourceRequest.update({
        where: { request_id: requestId },
        data: {
          status,
          notes: notes ? String(notes).trim() : existing.notes,
          reviewed_by: user.user_id,
          reviewed_at: new Date(),
        },
      });

      await tx.notification.create({
        data: {
          user_id: existing.beneficiary_id,
          title: notifTitle,
          message: notifMessage,
          is_read: false,
        },
      });

      return reqUpdate;
    });

    return NextResponse.json({ request: updated });
  } catch (err) {
    console.error("Request PATCH error:", err);
    return NextResponse.json(
      { error: "درخواست اپ ڈیٹ کرنے میں خرابی پیش آئی۔" },
      { status: 500 }
    );
  }
}

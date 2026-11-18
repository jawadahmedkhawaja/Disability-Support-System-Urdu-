import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json(
        { error: "صرف ایڈمنسٹریٹر تصدیق یا مسترد کر سکتا ہے۔" },
        { status: 403 }
      );
    }

    const { id } = await params;
    const verificationId = Number(id);
    const body = await req.json();
    const { status, notes } = body;

    if (!["approved", "rejected"].includes(status)) {
      return NextResponse.json(
        { error: "حیثیت approved یا rejected ہونی چاہیے۔" },
        { status: 400 }
      );
    }

    if (status === "rejected" && !notes) {
      return NextResponse.json(
        { error: "مسترد کرنے کی صورت میں وجہ درج کرنا لازمی ہے۔" },
        { status: 400 }
      );
    }

    const existing = await prisma.beneficiaryVerification.findUnique({
      where: { verification_id: verificationId },
      include: { beneficiary: true },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "تصدیقی ریکارڈ نہیں ملا۔" },
        { status: 404 }
      );
    }

    const beneficiaryName = existing.beneficiary.name;

    const notifTitle =
      status === "approved"
        ? "آپ کے معذوری سرٹیفکیٹ اور دستاویزات کی تصدیق منظور کر لی گئی ہے"
        : "آپ کی دستاویزات کی تصدیق مسترد کر دی گئی ہے";

    const notifMessage =
      status === "approved"
        ? `محترم ${beneficiaryName}، آپ کی جمع کردہ دستاویزات اور معذوری سرٹیفکیٹ کی تصدیق ایڈمنسٹریٹر کی جانب سے منظور کر لی گئی ہے۔ اب آپ معاون آلات کے لیے درخواست جمع کروا سکتے ہیں۔`
        : `محترم ${beneficiaryName}، آپ کی دستاویزات کی تصدیق مسترد کر دی گئی ہے۔ وجہ: ${notes}۔ براہ کرم واضح تصاویر دوبارہ اپ لوڈ کریں۔`;

    const updated = await prisma.$transaction(async (tx) => {
      const ver = await tx.beneficiaryVerification.update({
        where: { verification_id: verificationId },
        data: {
          status,
          notes: notes ? String(notes).trim() : null,
          verified_by: user.user_id,
          verified_at: new Date(),
        },
      });

      await tx.user.update({
        where: { user_id: existing.beneficiary_id },
        data: { is_verified: status === "approved" },
      });

      await tx.notification.create({
        data: {
          user_id: existing.beneficiary_id,
          title: notifTitle,
          message: notifMessage,
          is_read: false,
        },
      });

      return ver;
    });

    return NextResponse.json({ verification: updated });
  } catch (err) {
    console.error("Verification PATCH error:", err);
    return NextResponse.json(
      { error: "تصدیق اپ ڈیٹ کرنے میں خرابی پیش آئی۔" },
      { status: 500 }
    );
  }
}

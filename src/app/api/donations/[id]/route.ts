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
        { error: "صرف ایڈمنسٹریٹر عطیات کی جانچ اور خریداری کر سکتا ہے۔" },
        { status: 403 }
      );
    }

    const { id } = await params;
    const donationId = Number(id);
    const body = await req.json();
    const { status, notes, procure_resource_id, procure_quantity } = body;

    const existing = await prisma.donation.findUnique({
      where: { donation_id: donationId },
      include: { resource: true },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "عطیہ کا ریکارڈ نہیں ملا۔" },
        { status: 404 }
      );
    }

    // Case 1: Admin procures stock using an accepted money donation
    if (existing.donation_type === "money" && procure_resource_id && procure_quantity) {
      const resId = Number(procure_resource_id);
      const qty = Number(procure_quantity);
      if (isNaN(qty) || qty <= 0) {
        return NextResponse.json(
          { error: "خریدے گئے سامان کی مقدار درست ہونی چاہیے۔" },
          { status: 400 }
        );
      }

      const updated = await prisma.$transaction(async (tx) => {
        const targetRes = await tx.resource.update({
          where: { resource_id: resId },
          data: {
            quantity_available: { increment: qty },
          },
        });

        const don = await tx.donation.update({
          where: { donation_id: donationId },
          data: {
            resource_id: resId,
            quantity: (existing.quantity || 0) + qty,
            status: "accepted",
            reviewed_by: user.user_id,
            reviewed_at: new Date(),
            notes: notes
              ? String(notes).trim()
              : `نقد عطیہ سے ${qty} عدد ${targetRes.resource_name} خرید کر سٹاک میں شامل کیے گئے۔`,
          },
        });

        await tx.notification.create({
          data: {
            user_id: existing.donor_id,
            title: "آپ کے نقد عطیے سے سامان خرید لیا گیا",
            message: `آپ کے نقد عطیے سے ${qty} عدد ${targetRes.resource_name} خرید کر مستحقین کے لیے سٹاک میں شامل کر دیے گئے ہیں۔`,
          },
        });

        return don;
      });

      return NextResponse.json({ donation: updated });
    }

    // Case 2: Reviewing a physical resource donation (or rejecting/accepting)
    if (!["accepted", "rejected"].includes(status)) {
      return NextResponse.json(
        { error: "حیثیت accepted یا rejected ہونی چاہیے۔" },
        { status: 400 }
      );
    }

    if (status === "rejected" && !notes) {
      return NextResponse.json(
        { error: "عطیہ مسترد کرنے کی وجہ درج کرنا لازمی ہے۔" },
        { status: 400 }
      );
    }

    const updated = await prisma.$transaction(async (tx) => {
      const don = await tx.donation.update({
        where: { donation_id: donationId },
        data: {
          status,
          notes: notes ? String(notes).trim() : existing.notes,
          reviewed_by: user.user_id,
          reviewed_at: new Date(),
        },
      });

      if (
        status === "accepted" &&
        existing.status !== "accepted" &&
        existing.donation_type === "resource" &&
        existing.resource_id &&
        existing.quantity
      ) {
        await tx.resource.update({
          where: { resource_id: existing.resource_id },
          data: {
            quantity_available: { increment: existing.quantity },
          },
        });
      }

      await tx.notification.create({
        data: {
          user_id: existing.donor_id,
          title:
            status === "accepted"
              ? "آپ کا عطیہ قبول کر لیا گیا ہے"
              : "عطیہ کی پیشکش مسترد کر دی گئی",
          message:
            status === "accepted"
              ? `آپ کا عطیہ (${existing.quantity || ""} ${existing.resource?.resource_name || ""}) منظور کر کے سٹاک میں شامل کر لیا گیا ہے۔`
              : `آپ کا عطیہ منظور نہیں ہو سکا۔ وجہ: ${notes}`,
        },
      });

      return don;
    });

    return NextResponse.json({ donation: updated });
  } catch (err) {
    console.error("Donation PATCH error:", err);
    return NextResponse.json(
      { error: "عطیہ اپ ڈیٹ کرنے میں خرابی پیش آئی۔" },
      { status: 500 }
    );
  }
}

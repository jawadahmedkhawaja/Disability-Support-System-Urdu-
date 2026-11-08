import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "لاگ ان ہونا ضروری ہے۔" }, { status: 401 });
  }

  if (user.role === "admin") {
    const donations = await prisma.donation.findMany({
      include: {
        donor: { select: { user_id: true, name: true, email: true, phone_number: true } },
        resource: true,
        reviewer: { select: { user_id: true, name: true } },
        issues: {
          include: {
            beneficiary: { select: { user_id: true, name: true } },
            resource: true,
          },
        },
      },
      orderBy: { donated_at: "desc" },
    });
    return NextResponse.json({ donations });
  }

  // Both donor and beneficiary (who visits /donate) can see their own donations & allocations
  const donations = await prisma.donation.findMany({
    where: { donor_id: user.user_id },
    include: {
      resource: true,
      reviewer: { select: { user_id: true, name: true } },
      issues: {
        include: {
          beneficiary: { select: { user_id: true, name: true } },
          resource: true,
        },
      },
    },
    orderBy: { donated_at: "desc" },
  });
  return NextResponse.json({ donations });
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "عطیہ جمع کروانے کے لیے لاگ ان ہونا ضروری ہے۔" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { donation_type, resource_id, amount, quantity, notes } = body;

    if (!["money", "resource"].includes(donation_type)) {
      return NextResponse.json(
        { error: "عطیہ کی قسم (نقد رقم یا سامان) منتخب کریں۔" },
        { status: 400 }
      );
    }

    if (donation_type === "money") {
      const amt = Number(amount);
      if (isNaN(amt) || amt <= 0) {
        return NextResponse.json(
          { error: "عطیہ کی رقم صفر سے زیادہ ہونی چاہیے۔" },
          { status: 400 }
        );
      }

      const donation = await prisma.$transaction(async (tx) => {
        const created = await tx.donation.create({
          data: {
            donor_id: user.user_id,
            donation_type: "money",
            resource_id: resource_id ? Number(resource_id) : null,
            amount: amt,
            quantity: null,
            status: "accepted",
            notes: notes ? String(notes).trim() : "آن لائن پیمنٹ کے ذریعے نقد عطیہ موصول ہوا۔",
          },
        });

        await tx.notification.create({
          data: {
            user_id: user.user_id,
            title: "نقد عطیہ کی رسید — محکمہ سماجی بہبود آزاد جموں و کشمیر",
            message: `آپ کا مبلغ ${amt.toLocaleString()} روپے کا نقد عطیہ موصول ہو گیا ہے۔ محکمہ سماجی بہبود حکومت آزاد جموں و کشمیر آپ کا مشکور ہے۔`,
          },
        });

        return created;
      });

      return NextResponse.json({ donation }, { status: 201 });
    } else {
      const resId = Number(resource_id);
      const qty = Number(quantity);

      if (!resId || isNaN(qty) || qty <= 0) {
        return NextResponse.json(
          { error: "معاون آلہ اور درست مقدار (صفر سے زیادہ) منتخب کریں۔" },
          { status: 400 }
        );
      }

      const donation = await prisma.donation.create({
        data: {
          donor_id: user.user_id,
          donation_type: "resource",
          resource_id: resId,
          amount: null,
          quantity: qty,
          status: "pending",
          notes: notes ? String(notes).trim() : null,
        },
      });

      return NextResponse.json({ donation }, { status: 201 });
    }
  } catch (err) {
    console.error("Create donation error:", err);
    return NextResponse.json(
      { error: "عطیہ جمع کروانے میں خرابی پیش آئی۔" },
      { status: 500 }
    );
  }
}

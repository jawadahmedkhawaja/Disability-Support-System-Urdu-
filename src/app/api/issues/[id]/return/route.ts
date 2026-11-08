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
        { error: "صرف ایڈمنسٹریٹر واپس شدہ سامان کی حالت درج کر سکتا ہے۔" },
        { status: 403 }
      );
    }

    const { id } = await params;
    const issueId = Number(id);
    const body = await req.json();
    const { returned_quantity, return_condition } = body;

    if (!["reusable", "damaged", "lost"].includes(return_condition)) {
      return NextResponse.json(
        { error: "واپسی کی حالت (reusable, damaged, lost) منتخب کرنا لازمی ہے۔" },
        { status: 400 }
      );
    }

    const existing = await prisma.resourceIssue.findUnique({
      where: { issue_id: issueId },
      include: { resource: true },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "اجراء کا ریکارڈ نہیں ملا۔" },
        { status: 404 }
      );
    }

    const retQty = Number(returned_quantity ?? existing.quantity);
    const remainingToReturn = existing.quantity - existing.returned_quantity;

    if (isNaN(retQty) || retQty <= 0 || retQty > remainingToReturn) {
      return NextResponse.json(
        {
          error: `واپس کی جانے والی مقدار 1 سے ${remainingToReturn} کے درمیان ہونی چاہیے۔`,
        },
        { status: 400 }
      );
    }

    const conditionUrdu: Record<string, string> = {
      reusable: "قابلِ استعمال (سٹاک میں واپس شامل)",
      damaged: "خراب / مرمت طلب",
      lost: "گمشدہ",
    };

    const updated = await prisma.$transaction(async (tx) => {
      const iss = await tx.resourceIssue.update({
        where: { issue_id: issueId },
        data: {
          returned_quantity: { increment: retQty },
          return_condition,
          return_recorded_by: user.user_id,
          returned_at: new Date(),
        },
      });

      // Per PLAN.md: Increase resource stock only if condition is reusable
      if (return_condition === "reusable") {
        await tx.resource.update({
          where: { resource_id: existing.resource_id },
          data: {
            quantity_available: { increment: retQty },
          },
        });
      }

      await tx.notification.create({
        data: {
          user_id: existing.beneficiary_id,
          title: `معاون آلے کی واپسی کا اندراج: ${existing.resource.resource_name}`,
          message: `آپ کی جانب سے ${retQty} عدد ${existing.resource.resource_name} کی واپسی بطور "${conditionUrdu[return_condition]}" درج کر لی گئی ہے۔`,
        },
      });

      return iss;
    });

    return NextResponse.json({ issue: updated });
  } catch (err) {
    console.error("Issue return PATCH error:", err);
    return NextResponse.json(
      { error: "سامان کی واپسی درج کرنے میں خرابی پیش آئی۔" },
      { status: 500 }
    );
  }
}

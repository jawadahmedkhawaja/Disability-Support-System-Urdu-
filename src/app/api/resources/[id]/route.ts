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
        { error: "صرف ایڈمنسٹریٹر سٹاک اپ ڈیٹ کر سکتا ہے۔" },
        { status: 403 }
      );
    }

    const { id } = await params;
    const resourceId = Number(id);
    const body = await req.json();
    const { quantity_available, resource_name } = body;

    const qty = Number(quantity_available);
    if (isNaN(qty) || qty < 0) {
      return NextResponse.json(
        { error: "سٹاک کی مقدار منفی نہیں ہو سکتی۔" },
        { status: 400 }
      );
    }

    const resource = await prisma.resource.update({
      where: { resource_id: resourceId },
      data: {
        quantity_available: qty,
        ...(resource_name ? { resource_name: String(resource_name).trim() } : {}),
      },
    });

    return NextResponse.json({ resource });
  } catch (err) {
    console.error("Resource PATCH error:", err);
    return NextResponse.json(
      { error: "سٹاک اپ ڈیٹ کرنے میں خرابی پیش آئی۔" },
      { status: 500 }
    );
  }
}

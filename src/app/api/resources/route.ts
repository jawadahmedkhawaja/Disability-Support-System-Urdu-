import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const resources = await prisma.resource.findMany({
    orderBy: { resource_id: "asc" },
  });
  return NextResponse.json({ resources });
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json(
        { error: "صرف ایڈمنسٹریٹر کو وسائل شامل کرنے کی اجازت ہے۔" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { resource_name, resource_type, quantity_available } = body;

    if (!resource_name || !resource_type) {
      return NextResponse.json(
        { error: "سامان کا نام اور قسم درج کرنا لازمی ہے۔" },
        { status: 400 }
      );
    }

    const qty = Number(quantity_available ?? 0);
    if (isNaN(qty) || qty < 0) {
      return NextResponse.json(
        { error: "مقدار منفی نہیں ہو سکتی۔" },
        { status: 400 }
      );
    }

    const resource = await prisma.resource.create({
      data: {
        resource_name: String(resource_name).trim(),
        resource_type: String(resource_type).trim(),
        quantity_available: qty,
      },
    });

    return NextResponse.json({ resource }, { status: 201 });
  } catch (err) {
    console.error("Create resource error:", err);
    return NextResponse.json(
      { error: "وسائل محفوظ کرنے میں خرابی پیش آئی۔" },
      { status: 500 }
    );
  }
}

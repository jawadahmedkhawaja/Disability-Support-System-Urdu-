import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "لاگ ان ہونا ضروری ہے۔" }, { status: 401 });
  }

  const notifications = await prisma.notification.findMany({
    where: { user_id: user.user_id },
    orderBy: { created_at: "desc" },
  });

  return NextResponse.json({ notifications });
}

export async function PATCH(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "لاگ ان ہونا ضروری ہے۔" }, { status: 401 });
    }

    const body = await req.json();
    const { notification_id, mark_all } = body;

    if (mark_all) {
      await prisma.notification.updateMany({
        where: { user_id: user.user_id, is_read: false },
        data: { is_read: true },
      });
    } else if (notification_id) {
      await prisma.notification.updateMany({
        where: {
          notification_id: Number(notification_id),
          user_id: user.user_id,
        },
        data: { is_read: true },
      });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Notifications PATCH error:", err);
    return NextResponse.json(
      { error: "اطلاعات اپ ڈیٹ کرنے میں خرابی پیش آئی۔" },
      { status: 500 }
    );
  }
}

"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  Bell,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  CheckCircle2,
  Send,
  X,
} from "lucide-react";
import { ThemeToggle } from "./ThemeProvider";

export interface HeaderUser {
  user_id: number;
  username?: string;
  name: string;
  email: string;
  role: "admin" | "donor" | "beneficiary";
  phone_number: string;
  is_verified: boolean;
}

export interface NotificationItem {
  notification_id: number;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export function AjkHeader({
  user,
  notifications = [],
  onRefresh,
  subtitlePill = "معذور افراد کے لیے معاون آلات کی فراہمی",
}: {
  user: HeaderUser | null;
  notifications?: NotificationItem[];
  onRefresh?: () => void;
  subtitlePill?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [showNotifs, setShowNotifs] = useState(false);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  const handleMarkAllRead = async () => {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mark_all: true }),
    });
    if (onRefresh) onRefresh();
  };

  return (
    <div className="w-full">
      {/* Main Full-Width Official AJ&K Green Header Banner */}
      <header className="relative bg-gradient-to-b from-[#1b3f27] via-[#265335] to-[#2d5f3e] text-white border-b-[6px] border-[#d4c34a] shadow-xl overflow-hidden">
        <div className="pointer-events-none absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_top,_#ffffff_0%,_transparent_70%)]" />

        {/* Top User Bar (when logged in) */}
        {user && (
          <div className="relative z-10 bg-black/25 backdrop-blur-md border-b border-white/15 px-4 sm:px-8 py-3">
            <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
              {/* Right side: User info */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white/15 border border-[#d4c34a] flex items-center justify-center font-bold text-lg text-[#fcfbe9]">
                  {user.name.charAt(0)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-base sm:text-lg text-white">
                      {user.name}
                    </span>
                    <span className="text-xs px-3 py-0.5 rounded-full bg-[#fcfbe9] text-[#1e462b] font-bold shadow-sm">
                      {user.role === "admin"
                        ? "ایڈمنسٹریٹر"
                        : user.role === "donor"
                        ? "عطیہ دہندہ"
                        : user.is_verified
                        ? "تصدیق شدہ مستحق"
                        : "زیرِ تصدیق مستحق"}
                    </span>
                  </div>
                  {user.username && (
                    <p className="text-xs text-emerald-200">
                      یوزر نیم: <span className="font-mono">{user.username}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Left side: Role-specific Navigation Links, Notifications, Logout */}
              <div className="flex flex-wrap items-center gap-3">
                {user.role === "admin" && pathname !== "/admin" && (
                  <Link
                    href="/admin"
                    className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 text-white px-4 py-2 rounded-xl text-sm font-bold transition border border-white/25"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>ایڈمن ڈیش بورڈ</span>
                  </Link>
                )}

                {user.role === "beneficiary" && pathname !== "/beneficiary" && (
                  <Link
                    href="/beneficiary"
                    className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 text-white px-4 py-2 rounded-xl text-sm font-bold transition border border-white/25"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    <span>دستیاب سامان اور ڈیش بورڈ</span>
                  </Link>
                )}

                {user.role === "beneficiary" && pathname !== "/beneficiary/request" && (
                  <Link
                    href="/beneficiary/request"
                    className="inline-flex items-center gap-2 bg-[#fcfbe9] text-[#1e462b] hover:bg-white px-4 py-2 rounded-xl text-sm font-bold shadow-sm transition border border-[#d4c34a]"
                  >
                    <Send className="w-4 h-4 text-[#2d5f3e]" />
                    <span>درخواست فارم</span>
                  </Link>
                )}

                {user.role === "donor" && pathname !== "/donate" && (
                  <Link
                    href="/donate"
                    className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 text-white px-4 py-2 rounded-xl text-sm font-bold transition border border-white/25"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    <span>عطیہ ڈیش بورڈ</span>
                  </Link>
                )}

                {user.role === "donor" && pathname !== "/donate/submit" && (
                  <Link
                    href="/donate/submit"
                    className="inline-flex items-center gap-2 bg-[#fcfbe9] text-[#1e462b] hover:bg-white px-4 py-2 rounded-xl text-sm font-bold shadow-sm transition border border-[#d4c34a]"
                  >
                    <Send className="w-4 h-4 text-[#2d5f3e]" />
                    <span>عطیہ فارم</span>
                  </Link>
                )}

                <ThemeToggle variant="header" />

                <button
                  type="button"
                  onClick={() => setShowNotifs(true)}
                  className="relative p-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 transition"
                  title="اطلاعات اور ایس ایم ایس الرٹس"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold shadow">
                      {unreadCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 bg-red-600/90 hover:bg-red-600 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-sm transition"
                >
                  <LogOut className="w-4 h-4" />
                  <span>لاگ آؤٹ</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Official AJ&K Banner Content */}
        <div className="relative z-10 max-w-7xl mx-auto text-center py-8 px-4">
          <div className="flex justify-center mb-4">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-white p-3 shadow-xl border-4 border-[#d4c34a] flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/disability-support-icon.png"
                alt="معذور افراد کی معاونت کا نشان"
                className="w-full h-full object-contain"
              />
            </div>
          </div>

          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 px-5 py-1 rounded-full mb-3">
            <span className="w-2.5 h-2.5 rounded-full bg-[#d4c34a]" />
            <p className="text-xl sm:text-2xl font-bold tracking-wide nastaliq-heading text-[#fcfbe9]">
              حکومت آزاد جموں و کشمیر
            </p>
            <span className="w-2.5 h-2.5 rounded-full bg-[#d4c34a]" />
          </div>

          <h1 className="text-3xl sm:text-5xl font-bold mb-5 nastaliq-heading leading-tight drop-shadow-sm">
            محکمہ سماجی بہبود و ترقی خواتین
          </h1>

          <div className="inline-block bg-white text-[#1e462b] rounded-full px-8 sm:px-10 py-2 shadow-lg border-2 border-[#d4c34a] mb-3">
            <span className="text-lg sm:text-2xl font-bold nastaliq-heading">
              {subtitlePill}
            </span>
          </div>

          <p className="text-sm sm:text-base text-emerald-100 mt-1 font-medium">
            (آزاد جموں و کشمیر کے تمام اضلاع کے معذور افراد کے لیے)
          </p>
        </div>
      </header>

      {/* SIDE POPUP / DRAWER FOR NOTIFICATIONS */}
      {showNotifs && user && (
        <div
          onClick={() => setShowNotifs(false)}
          className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex justify-end"
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white h-full shadow-2xl border-r-4 border-[#2d5f3e] flex flex-col justify-between overflow-hidden"
          >
            {/* Side Popup Header */}
            <div className="bg-gradient-to-l from-[#1e462b] to-[#2d5f3e] text-white p-5 flex items-center justify-between border-b-4 border-[#d4c34a]">
              <div className="flex items-center gap-2.5">
                <Bell className="w-6 h-6 text-[#fcfbe9]" />
                <div>
                  <h3 className="text-xl font-bold nastaliq-heading">
                    اطلاعات اور الرٹس
                  </h3>
                  <p className="text-xs text-emerald-100">
                    کل اطلاعات: {notifications.length} | نئی: {unreadCount}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowNotifs(false)}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
                title="بند کریں"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Action Subbar */}
            {unreadCount > 0 && (
              <div className="bg-[#f1f9f4] px-5 py-2.5 border-b border-[#cfe8d6] flex items-center justify-between">
                <span className="text-xs font-bold text-[#1e462b]">
                  آپ کے پاس {unreadCount} نئی اطلاعات ہیں
                </span>
                <button
                  onClick={handleMarkAllRead}
                  className="inline-flex items-center gap-1 text-xs bg-[#2d5f3e] text-white px-3.5 py-1 rounded-full hover:bg-[#1e462b] font-bold transition"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>سب کو پڑھا ہوا نشان زد کریں</span>
                </button>
              </div>
            )}

            {/* Notifications List inside Side Popup */}
            <div className="flex-1 overflow-y-auto p-5 space-y-3.5">
              {notifications.length === 0 ? (
                <div className="text-center py-16 text-gray-500">
                  <Bell className="w-12 h-12 mx-auto text-gray-300 mb-2" />
                  <p className="font-bold">کوئی اطلاع موجود نہیں ہے۔</p>
                </div>
              ) : (
                notifications.map((n) => (
                  <div
                    key={n.notification_id}
                    className={`p-4 rounded-2xl border transition ${
                      n.is_read
                        ? "bg-gray-50 border-gray-200"
                        : "bg-[#f1f9f4] border-2 border-[#338a4e] shadow-sm"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-bold text-[#1e462b] text-base">
                        {n.title}
                      </h4>
                      <span className="text-[11px] text-gray-500 shrink-0">
                        {new Date(n.created_at).toLocaleDateString("ur-PK")}
                      </span>
                    </div>
                    <p className="text-gray-700 text-sm mt-1.5 leading-relaxed">
                      {n.message}
                    </p>
                  </div>
                ))
              )}
            </div>

            {/* Side Popup Footer */}
            <div className="p-4 border-t bg-gray-50 text-center">
              <button
                onClick={() => setShowNotifs(false)}
                className="w-full py-2.5 rounded-xl bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold text-sm transition"
              >
                بند کریں
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  CheckCircle2,
  FileCheck2,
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
}: {
  user: HeaderUser | null;
  notifications?: NotificationItem[];
  onRefresh?: () => void;
  subtitlePill?: string;
}) {
  const pathname = usePathname();
  const [showNotifs, setShowNotifs] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const unreadNotifications = notifications.filter((n) => !n.is_read);
  const unreadCount = unreadNotifications.length;

  // Automatically refresh notifications when tab gains focus or every 8 seconds
  useEffect(() => {
    if (!user || !onRefresh) return;
    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        onRefresh();
      }
    };
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        onRefresh();
      }
    }, 8000);
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [user, onRefresh]);

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        cache: "no-store",
        credentials: "include",
      });
    } catch {
      // ignore network errors and still navigate out
    }
    window.location.replace("/");
  };

  const handleMarkAllRead = async () => {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mark_all: true }),
    });
    if (onRefresh) onRefresh();
  };

  const handleMarkOneRead = async (notificationId: number) => {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notification_id: notificationId }),
    });
    if (onRefresh) onRefresh();
  };

  const roleBadgeLabel =
    user?.role === "admin"
      ? "ایڈمنسٹریٹر"
      : user?.role === "donor"
      ? "عطیہ دہندہ"
      : user?.is_verified
      ? "تصدیق شدہ مستحق"
      : "زیرِ تصدیق مستحق";

  return (
    <div className="w-full">
      {/* Clean 3-Part RTL Navbar:
          1. Right (start): AJ&K Logo + Largest Department Title
          2. Center: Dashboard Owner's Name & Role Badge
          3. Left (end): Action Buttons */}
      <header className="w-full bg-gradient-to-l from-[#1b3f27] via-[#234e31] to-[#2d5f3e] text-white border-b-4 border-[#d4c34a] shadow-lg">
        <div className="w-full max-w-[1560px] mx-auto px-4 sm:px-6 py-3 flex flex-col lg:flex-row items-center justify-between gap-3">
          {/* 1. RIGHT SIDE (Start in RTL): Logo + Largest Department Title */}
          <div className="flex items-center justify-center lg:justify-start gap-3 min-w-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/ajk-logo.png"
              alt="حکومت آزاد جموں و کشمیر لوگو"
              className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white p-0.5 object-contain border-2 border-[#d4c34a] shadow-md shrink-0"
            />
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold nastaliq-heading text-white leading-snug text-center lg:text-right">
              حکومت آزاد جموں و کشمیر — محکمہ سماجی بہبود و ترقی خواتین
            </h1>
          </div>

          {/* 2. CENTER: Person's Name Whose Dashboard It Is */}
          <div className="flex items-center justify-center shrink-0">
            {user && (
              <div className="inline-flex items-center gap-2 bg-black/25 border border-white/20 px-4 py-1.5 rounded-full whitespace-nowrap shadow-xs">
                <span className="font-bold text-base text-white">
                  {user.name}
                </span>
                <span className="text-sm px-3 py-0.5 rounded-full bg-[#d4c34a] text-[#163520] font-bold">
                  {roleBadgeLabel}
                </span>
              </div>
            )}
          </div>

          {/* 3. LEFT SIDE (End in RTL): Action Buttons */}
          <div className="flex flex-wrap lg:flex-nowrap items-center justify-center lg:justify-end gap-2 shrink-0 whitespace-nowrap">
            {user?.role === "admin" && pathname !== "/admin" && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 bg-white/15 hover:bg-white/25 text-white h-10 px-3.5 rounded-xl text-sm font-bold transition border border-white/25"
              >
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>ایڈمن ڈیش بورڈ</span>
              </Link>
            )}

            {user?.role === "beneficiary" && pathname !== "/beneficiary" && (
              <Link
                href="/beneficiary"
                className="inline-flex items-center gap-1.5 bg-white/15 hover:bg-white/25 text-white h-10 px-3.5 rounded-xl text-sm font-bold transition border border-white/25"
              >
                <LayoutDashboard className="w-4 h-4 shrink-0" />
                <span>ڈیش بورڈ</span>
              </Link>
            )}

            {user?.role === "beneficiary" &&
              pathname !== "/beneficiary/verification" && (
                <Link
                  href="/beneficiary/verification"
                  className="inline-flex items-center gap-1.5 bg-white/15 hover:bg-white/25 text-white h-10 px-3.5 rounded-xl text-sm font-bold transition border border-white/25"
                >
                  <FileCheck2 className="w-4 h-4 shrink-0" />
                  <span>تصدیق کی صورتحال</span>
                </Link>
              )}

            {user?.role === "beneficiary" && pathname !== "/beneficiary/request" && (
              <Link
                href="/beneficiary/request"
                className="inline-flex items-center gap-1.5 bg-[#d4c34a] hover:bg-[#e0d058] text-[#163520] h-10 px-3.5 rounded-xl text-sm font-bold shadow-xs transition"
              >
                <Send className="w-4 h-4 shrink-0" />
                <span>درخواست فارم</span>
              </Link>
            )}

            {user?.role === "donor" && pathname !== "/donate" && (
              <Link
                href="/donate"
                className="inline-flex items-center gap-1.5 bg-white/15 hover:bg-white/25 text-white h-10 px-3.5 rounded-xl text-sm font-bold transition border border-white/25"
              >
                <LayoutDashboard className="w-4 h-4 shrink-0" />
                <span>عطیہ ڈیش بورڈ</span>
              </Link>
            )}

            {user?.role === "donor" && pathname !== "/donate/submit" && (
              <Link
                href="/donate/submit"
                className="inline-flex items-center gap-1.5 bg-[#d4c34a] hover:bg-[#e0d058] text-[#163520] h-10 px-3.5 rounded-xl text-sm font-bold shadow-xs transition"
              >
                <Send className="w-4 h-4 shrink-0" />
                <span>عطیہ فارم</span>
              </Link>
            )}

            <ThemeToggle variant="header" />

            {user && (
              <>
                <button
                  type="button"
                  onClick={() => setShowNotifs(true)}
                  className="relative inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-sm font-bold transition cursor-pointer"
                  title="اطلاعات دیکھیں"
                >
                  <Bell className="w-4 h-4 shrink-0" />
                  <span>اطلاعات</span>
                  {unreadCount > 0 && (
                    <span className="bg-red-500 text-white text-xs px-2 rounded-full font-bold shadow animate-pulse">
                      {unreadCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="inline-flex items-center gap-1.5 bg-red-600/90 hover:bg-red-600 disabled:opacity-60 text-white h-10 px-3.5 rounded-xl text-sm font-bold shadow-xs transition cursor-pointer"
                >
                  <LogOut className="w-4 h-4 shrink-0" />
                  <span>{loggingOut ? "لاگ آؤٹ..." : "لاگ آؤٹ"}</span>
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* PROMINENT IN-PAGE NOTIFICATION BANNER FOR UNREAD ALERTS */}
      {user && unreadNotifications.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 sm:px-8 mt-4">
          <div className="bg-white/95 border-2 border-[#338a4e] rounded-3xl p-4 sm:p-5 shadow-md space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#cfe8d6] pb-2.5">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-[#2d5f3e]" />
                <h3 className="text-xl font-bold text-[#1e462b] nastaliq-heading">
                  نئی اطلاعات ({unreadCount})
                </h3>
              </div>
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="inline-flex items-center gap-1 bg-[#2d5f3e] hover:bg-[#1e462b] text-white px-4 py-1.5 rounded-full text-sm font-bold transition cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>سب کو پڑھا ہوا نشان زد کریں</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {unreadNotifications.map((n) => (
                <div
                  key={n.notification_id}
                  className="bg-[#f1f9f4] rounded-2xl p-4 border border-[#cfe8d6] flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="space-y-1 flex-1 min-w-[220px]">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#338a4e] shrink-0" />
                      <h4 className="font-bold text-[#1e462b] text-lg">
                        {n.title}
                      </h4>
                      <span className="text-sm text-gray-500">
                        ({new Date(n.created_at).toLocaleDateString("ur-PK")})
                      </span>
                    </div>
                    <p className="text-gray-800 text-base pr-4 leading-relaxed">
                      {n.message}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleMarkOneRead(n.notification_id)}
                    className="shrink-0 bg-white hover:bg-[#e1f2e7] text-[#1e462b] border border-[#338a4e] px-4 py-2 rounded-xl text-sm font-bold transition cursor-pointer"
                  >
                    پڑھ لیا گیا ✓
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SIDE POPUP / DRAWER FOR ALL NOTIFICATIONS */}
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
                    اطلاعات اور اپ ڈیٹس
                  </h3>
                  <p className="text-sm text-emerald-100">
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
                <span className="text-sm font-bold text-[#1e462b]">
                  آپ کے پاس {unreadCount} نئی اطلاعات ہیں
                </span>
                <button
                  onClick={handleMarkAllRead}
                  className="inline-flex items-center gap-1 text-sm bg-[#2d5f3e] text-white px-3.5 py-1 rounded-full hover:bg-[#1e462b] font-bold transition"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>سب کو پڑھا ہوا نشان زد کریں</span>
                </button>
              </div>
            )}

            {/* Notifications List inside Side Popup */}
            <div className="flex-1 overflow-y-auto p-5 space-y-3.5">
              {notifications.length === 0 ? (
                <div className="text-center py-16 text-gray-500">
                  <Bell className="w-12 h-12 mx-auto text-gray-300 mb-2" />
                  <p className="font-bold text-base">کوئی اطلاع موجود نہیں ہے۔</p>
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
                      <h4 className="font-bold text-[#1e462b] text-lg">
                        {n.title}
                      </h4>
                      <span className="text-sm text-gray-500 shrink-0">
                        {new Date(n.created_at).toLocaleDateString("ur-PK")}
                      </span>
                    </div>
                    <p className="text-gray-700 text-base mt-1.5 leading-relaxed">
                      {n.message}
                    </p>
                    {!n.is_read && (
                      <div className="mt-2.5 flex justify-end">
                        <button
                          type="button"
                          onClick={() => handleMarkOneRead(n.notification_id)}
                          className="text-sm font-bold text-[#2d5f3e] hover:underline"
                        >
                          پڑھ لیا گیا ✓
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

            {/* Side Popup Footer */}
            <div className="p-4 border-t bg-gray-50 text-center">
              <button
                onClick={() => setShowNotifs(false)}
                className="w-full py-2.5 rounded-xl bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold text-base transition"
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

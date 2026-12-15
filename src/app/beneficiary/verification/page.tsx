"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FileCheck2,
  Image as ImageIcon,
  RefreshCw,
  XCircle,
} from "lucide-react";
import { AjkHeader, HeaderUser, NotificationItem } from "@/components/AjkHeader";
import { BeneficiaryDashboardSkeleton } from "@/components/SkeletonLoader";

interface Verification {
  verification_id: number;
  disability_details: string;
  document_url: string;
  status: "pending" | "approved" | "rejected";
  notes: string | null;
  created_at: string;
}

function parseDocumentImages(raw: string): string[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter(
        (value): value is string =>
          typeof value === "string" && value.startsWith("data:image/")
      );
    }
    return [];
  } catch {
    return raw.startsWith("data:image/") ? [raw] : [];
  }
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("ur-PK", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function BeneficiaryVerificationPage() {
  const router = useRouter();
  const [user, setUser] = useState<HeaderUser | null>(null);
  const [verifications, setVerifications] = useState<Verification[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setError("");
    try {
      const response = await fetch("/api/dashboard", { cache: "no-store" });
      if (!response.ok) {
        throw new Error("Verification status request failed");
      }
      const data = await response.json();

      if (!data.user) {
        router.replace(
          "/login?next=%2Fbeneficiary%2Fverification"
        );
        return;
      }
      if (data.user.role === "admin") {
        router.replace("/admin");
        return;
      }
      if (data.user.role === "donor") {
        router.replace("/donate");
        return;
      }

      setUser(data.user);
      setVerifications(data.verifications || []);
      setNotifications(data.notifications || []);
    } catch {
      setError("تصدیق کی معلومات حاصل نہیں ہو سکیں۔ براہ کرم دوبارہ کوشش کریں۔");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) {
    return <BeneficiaryDashboardSkeleton />;
  }

  const latestVerification = verifications[0];
  const isApproved = user?.is_verified || latestVerification?.status === "approved";
  const isRejected = !isApproved && latestVerification?.status === "rejected";
  const statusLabel = isApproved
    ? "دستاویزات کی تصدیق مکمل"
    : isRejected
    ? "دستاویزات میں ترمیم درکار ہے"
    : latestVerification
    ? "دستاویزات زیرِ معائنہ ہیں"
    : "دستاویزات ابھی جمع نہیں ہوئیں";
  const statusDescription = isApproved
    ? "آپ کی اہلیت کی تصدیق ہو گئی ہے۔ اب آپ دستیاب معاون آلات کے لیے درخواست دے سکتے ہیں۔"
    : isRejected
    ? "آپ کی دستاویزات منظور نہیں ہو سکیں۔ ایڈمن کے ریمارکس دیکھیں، پھر نئی تصاویر ڈیش بورڈ سے جمع کروائیں۔"
    : latestVerification
    ? "آپ کی دستاویزات موصول ہو گئی ہیں اور ایڈمنسٹریٹر کے معائنے کا انتظار ہے۔ فیصلہ مکمل ہونے پر آپ کو اطلاع ملے گی۔"
    : "دستاویزات جمع کروانے کے بعد ان کا موجودہ اسٹیٹس اور ایڈمن کے ریمارکس یہاں دیکھ سکیں گے۔";

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#eef5f0] to-white pb-20">
      <AjkHeader
        user={user}
        notifications={notifications}
        onRefresh={loadData}
      />

      <main className="mx-auto mt-6 max-w-5xl space-y-6 px-4 sm:px-8">
        <Link
          href="/beneficiary"
          className="inline-flex items-center gap-2 rounded-xl border border-[#cfe8d6] bg-white px-4 py-2 font-bold text-[#1e462b] shadow-sm transition hover:bg-[#f1f9f4]"
        >
          <ArrowRight className="h-4 w-4" />
          ڈیش بورڈ پر واپس جائیں
        </Link>

        <section className="overflow-hidden rounded-3xl border border-[#cfe8d6] bg-white shadow-lg">
          <div className="bg-gradient-to-l from-[#1e462b] to-[#2d5f3e] p-6 text-white sm:p-8">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15">
                <FileCheck2 className="h-7 w-7 text-[#f4e992]" />
              </div>
              <div>
                <p className="text-sm font-bold text-emerald-100">
                  محکمہ سماجی بہبود — ضلع نیلم
                </p>
                <h1 className="mt-1 text-2xl font-bold nastaliq-heading sm:text-3xl">
                  دستاویزات کی تصدیق
                </h1>
                <p className="mt-2 text-base text-white/90">
                  جمع کروائی گئی تصاویر اور ان کی جانچ کی صورتحال یہاں دیکھیں۔
                </p>
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-8">
            {error ? (
              <div
                role="alert"
                className="rounded-2xl border border-red-200 bg-red-50 p-5 text-red-800"
              >
                <p className="font-bold">{error}</p>
                <button
                  type="button"
                  onClick={loadData}
                  className="mt-3 inline-flex items-center gap-2 rounded-xl bg-red-700 px-4 py-2 font-bold text-white"
                >
                  <RefreshCw className="h-4 w-4" />
                  دوبارہ کوشش کریں
                </button>
              </div>
            ) : (
              <>
                <div
                  className={`flex items-start gap-4 rounded-2xl border p-5 ${
                    isApproved
                      ? "border-emerald-300 bg-emerald-50"
                      : isRejected
                      ? "border-red-200 bg-red-50"
                      : "border-amber-300 bg-[#fcfbe9]"
                  }`}
                >
                  {isApproved ? (
                    <CheckCircle2 className="h-8 w-8 shrink-0 text-emerald-700" />
                  ) : isRejected ? (
                    <XCircle className="h-8 w-8 shrink-0 text-red-700" />
                  ) : (
                    <Clock className="h-8 w-8 shrink-0 text-amber-700" />
                  )}
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 nastaliq-heading">
                      {statusLabel}
                    </h2>
                    <p className="mt-1 text-base text-gray-700">
                      {statusDescription}
                    </p>
                  </div>
                </div>

                {latestVerification?.status === "pending" && (
                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
                      <p className="text-sm text-gray-600">حوالہ نمبر</p>
                      <p className="font-bold text-gray-900">
                        #{latestVerification.verification_id}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
                      <p className="text-sm text-gray-600">جمع کروانے کی تاریخ</p>
                      <time
                        dateTime={latestVerification.created_at}
                        className="font-bold text-gray-900"
                      >
                        {formatDate(latestVerification.created_at)}
                      </time>
                    </div>
                  </div>
                )}

                {verifications.length > 0 ? (
                  <div className="mt-8 space-y-4">
                    <h2 className="text-xl font-bold text-[#1e462b] nastaliq-heading">
                      دستاویزات اور جانچ کی تفصیل
                    </h2>
                    {verifications.map((verification) => {
                      const images = parseDocumentImages(verification.document_url);
                      const approved = verification.status === "approved";
                      const rejected = verification.status === "rejected";
                      return (
                        <article
                          key={verification.verification_id}
                          className="rounded-2xl border border-[#cfe8d6] bg-[#f8fbf9] p-5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <h3 className="font-bold text-gray-900">
                                درخواست حوالہ #{verification.verification_id}
                              </h3>
                              <time
                                dateTime={verification.created_at}
                                className="text-sm text-gray-600"
                              >
                                {formatDate(verification.created_at)}
                              </time>
                            </div>
                            <span
                              className={`rounded-full px-3 py-1 text-sm font-bold ${
                                approved
                                  ? "bg-emerald-100 text-emerald-800"
                                  : rejected
                                  ? "bg-red-100 text-red-800"
                                  : "bg-amber-100 text-amber-800"
                              }`}
                            >
                              {approved
                                ? "منظور شدہ"
                                : rejected
                                ? "مسترد شدہ"
                                : "زیرِ معائنہ"}
                            </span>
                          </div>
                          <p className="mt-3 text-gray-700">
                            {verification.disability_details}
                          </p>
                          {verification.notes && (
                            <p
                              className={`mt-3 rounded-xl border p-3 text-sm ${
                                rejected
                                  ? "border-red-200 bg-red-50 text-red-800"
                                  : "border-gray-200 bg-white text-gray-700"
                              }`}
                            >
                              <strong>ایڈمن کے ریمارکس:</strong>{" "}
                              {verification.notes}
                            </p>
                          )}
                          {images.length > 0 ? (
                            <div className="mt-4">
                              <p className="mb-2 flex items-center gap-2 font-bold text-[#1e462b]">
                                <ImageIcon className="h-4 w-4" />
                                جمع شدہ تصاویر ({images.length})
                              </p>
                              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                                {images.map((image, index) => (
                                  <a
                                    key={`${verification.verification_id}-${index}`}
                                    href={image}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="overflow-hidden rounded-xl border border-[#cfe8d6] bg-white"
                                  >
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                      src={image}
                                      alt={`جمع شدہ دستاویز ${index + 1}`}
                                      className="h-36 w-full object-cover"
                                    />
                                    <span className="block p-2 text-center text-sm font-bold text-[#2d5f3e]">
                                      تصویر {index + 1} دیکھیں
                                    </span>
                                  </a>
                                ))}
                              </div>
                            </div>
                          ) : (
                            <p className="mt-3 text-sm text-gray-600">
                              اس درخواست کے ساتھ تصویر دستیاب نہیں۔
                            </p>
                          )}
                        </article>
                      );
                    })}
                  </div>
                ) : (
                  <div className="mt-6 rounded-2xl border border-dashed border-[#b8dcc6] bg-[#f8fbf9] p-6 text-center">
                    <p className="font-bold text-gray-800">
                      ابھی کوئی دستاویز جمع نہیں ہوئی۔
                    </p>
                    <p className="mt-1 text-sm text-gray-600">
                      تصدیق کا عمل شروع کرنے کے لیے ڈیش بورڈ پر معذوری سرٹیفکیٹ اور شناختی کارڈ کی تصاویر اپ لوڈ کریں۔
                    </p>
                  </div>
                )}

                <div className="mt-6 flex flex-wrap gap-3">
                  {isApproved && (
                    <Link
                      href="/beneficiary/request"
                      className="rounded-xl bg-[#2d5f3e] px-5 py-3 font-bold text-white shadow-sm transition hover:bg-[#1e462b]"
                    >
                      معاون آلے کے لیے درخواست دیں
                    </Link>
                  )}
                  {(isRejected || verifications.length === 0) && (
                    <Link
                      href="/beneficiary"
                      className="rounded-xl bg-[#2d5f3e] px-5 py-3 font-bold text-white shadow-sm transition hover:bg-[#1e462b]"
                    >
                      {isRejected
                        ? "نئی دستاویزات جمع کروائیں"
                        : "دستاویزات اپ لوڈ کریں"}
                    </Link>
                  )}
                </div>
              </>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

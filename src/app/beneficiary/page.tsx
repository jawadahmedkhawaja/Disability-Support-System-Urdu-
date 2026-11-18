"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { AjkHeader, HeaderUser, NotificationItem } from "@/components/AjkHeader";
import { ResourceIcon } from "@/components/ResourceIcons";
import { BeneficiaryDashboardSkeleton } from "@/components/SkeletonLoader";
import {
  CheckCircle2,
  XCircle,
  Clock,
  FileCheck2,
  UploadCloud,
  Image as ImageIcon,
  Trash2,
  Eye,
  ArrowLeft,
} from "lucide-react";

interface Resource {
  resource_id: number;
  resource_name: string;
  resource_type: string;
  quantity_available: number;
}

interface Verification {
  verification_id: number;
  disability_details: string;
  document_url: string;
  status: "pending" | "approved" | "rejected";
  notes: string | null;
  created_at: string;
}

interface RequestItem {
  request_id: number;
  resource_id: number;
  quantity: number;
  status: "pending" | "approved" | "rejected" | "fulfilled" | "cancelled";
  notes: string | null;
  requested_at: string;
  resource: Resource;
}

interface IssueItem {
  issue_id: number;
  quantity: number;
  returned_quantity: number;
  return_condition: string | null;
  issued_at: string;
  resource: Resource;
  donation?: { donor?: { name: string } } | null;
}

function parseDocumentImages(raw: string): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
    return [String(raw)];
  } catch {
    return [raw];
  }
}

export default function BeneficiaryDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<HeaderUser | null>(null);
  const [resources, setResources] = useState<Resource[]>([]);
  const [verifications, setVerifications] = useState<Verification[]>([]);
  const [requests, setRequests] = useState<RequestItem[]>([]);
  const [issues, setIssues] = useState<IssueItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Document Picture Upload State (No certificate number text field!)
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [submittingVer, setSubmittingVer] = useState(false);

  // Image Lightbox state
  const [previewImg, setPreviewImg] = useState<string | null>(null);

  const showMessage = (type: "success" | "error", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 5000);
  };

  const loadData = useCallback(async () => {
    try {
      const res = await fetch("/api/dashboard", { cache: "no-store" });
      const data = await res.json();
      if (!data.user) {
        router.push("/login");
        return;
      }
      if (data.user.role === "admin") {
        router.push("/admin");
        return;
      }
      if (data.user.role === "donor") {
        router.push("/donate");
        return;
      }
      setUser(data.user);
      setResources(data.resources || []);
      setVerifications(data.verifications || []);
      setRequests(data.requests || []);
      setIssues(data.issues || []);
      setNotifications(data.notifications || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Handle selecting picture files from computer/phone
  const handleImageFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      if (!file.type.startsWith("image/")) {
        showMessage("error", "صرف تصاویر (JPG, PNG, WEBP) اپ لوڈ کی جا سکتی ہیں۔");
        return;
      }
      const reader = new FileReader();
      reader.onload = (ev) => {
        const result = ev.target?.result as string;
        if (result) {
          setUploadedImages((prev) => [...prev, result]);
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = "";
  };

  const removeUploadedImage = (idx: number) => {
    setUploadedImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleVerificationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (uploadedImages.length === 0) {
      showMessage(
        "error",
        "براہ کرم اپنے معذوری سرٹیفکیٹ اور شناختی کارڈ کی کم از کم ایک تصویر منتخب کریں۔"
      );
      return;
    }

    setSubmittingVer(true);
    try {
      const res = await fetch("/api/verifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          document_images: uploadedImages,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showMessage("error", data.error);
        setSubmittingVer(false);
        return;
      }
      setUploadedImages([]);
      showMessage(
        "success",
        "آپ کی دستاویزات کی تصاویر ایڈمنسٹریٹر کو معائنے اور تصدیق کے لیے بھجوا دی گئی ہیں!"
      );
      loadData();
    } catch {
      showMessage("error", "تصاویر اپ لوڈ کرنے میں خرابی پیش آئی۔");
    } finally {
      setSubmittingVer(false);
    }
  };

  if (loading) {
    return <BeneficiaryDashboardSkeleton />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#eef5f0] to-white pb-20">
      <AjkHeader
        user={user}
        notifications={notifications}
        onRefresh={loadData}
      />

      {toast && (
        <div className="fixed bottom-6 left-6 z-50 max-w-md">
          <div
            className={`px-5 py-4 rounded-2xl shadow-2xl border flex items-center gap-3 text-white ${
              toast.type === "success"
                ? "bg-[#1e462b] border-emerald-400"
                : "bg-red-700 border-red-400"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle2 className="w-6 h-6 shrink-0 text-emerald-300" />
            ) : (
              <XCircle className="w-6 h-6 shrink-0 text-red-200" />
            )}
            <p className="text-base font-bold">{toast.text}</p>
          </div>
        </div>
      )}

      {/* Full-Screen Image Preview Lightbox */}
      {previewImg && (
        <div
          onClick={() => setPreviewImg(null)}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-3xl w-full p-4 shadow-2xl"
          >
            <div className="flex items-center justify-between mb-3 px-2">
              <h4 className="font-bold text-[#1e462b] text-lg">
                اپ لوڈ کردہ دستاویز کی تصویر
              </h4>
              <button
                onClick={() => setPreviewImg(null)}
                className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-3 py-1 rounded-full text-sm font-bold"
              >
                بند کریں ✕
              </button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewImg}
              alt="Document Preview"
              className="w-full max-h-[75vh] object-contain rounded-2xl border border-gray-200 bg-gray-50"
            />
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-8 mt-5 space-y-6">
        {/* Intro Line */}
        <div className="bg-white border border-[#cfe8d6] rounded-2xl px-5 py-3 shadow-sm text-center">
          <p className="text-gray-800 text-base font-medium">
            محکمہ سماجی بہبود حکومت آزاد جموں و کشمیر کی جانب سے معذور افراد کے لیے مفت معاون آلات کے لیے درخواستیں مطلوب ہیں۔ کسی بھی آلے پر کلک کر کے درخواست کا صفحہ کھولیں۔
          </p>
        </div>

        {/* FULL-WIDTH DESKTOP SECTION: دستیاب سامان (Clicking any item shifts to Resource Request Page!) */}
        <section className="bg-[#f1f9f4] border-2 border-[#cfe8d6] rounded-3xl p-5 sm:p-6 shadow-md">
          <div className="text-center mb-5">
            <div className="inline-flex items-center justify-center gap-2.5 border-b-2 border-[#a8d5ba] pb-2 px-10">
              <span className="text-xl text-[#2d5f3e]">♿</span>
              <h2 className="text-xl sm:text-2xl font-bold text-[#1e462b] nastaliq-heading">
                دستیاب سامان
              </h2>
            </div>
            <p className="text-base font-medium text-[#2d5f3e] mt-1.5">
              کسی بھی معاون آلے پر کلک کریں تو آپ براہِ راست درخواست کے صفحے پر منتقل ہو جائیں گے
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {resources.map((res) => {
              const available = res.quantity_available > 0;
              return (
                <button
                  key={res.resource_id}
                  type="button"
                  onClick={() =>
                    router.push(`/beneficiary/request?resource_id=${res.resource_id}`)
                  }
                  className="group bg-white rounded-2xl py-6 px-5 flex flex-col items-center justify-center text-center transition-all duration-200 border-2 border-white hover:border-[#2d5f3e] shadow-sm hover:shadow-xl hover:-translate-y-1"
                >
                  <div className="w-16 h-16 rounded-2xl bg-[#f1f9f4] group-hover:bg-[#2d5f3e] flex items-center justify-center mb-3 transition-colors">
                    <ResourceIcon
                      type={res.resource_type}
                      className="w-10 h-10 text-[#338a4e] group-hover:text-white transition-colors"
                    />
                  </div>
                  <span className="text-lg sm:text-xl font-bold text-gray-900 nastaliq-heading">
                    {res.resource_name}
                  </span>
                  <span
                    className={`mt-2.5 text-sm px-3.5 py-1 rounded-full font-bold ${
                      available
                        ? "bg-[#f1f9f4] text-[#2d5f3e] border border-[#cfe8d6]"
                        : "bg-red-50 text-red-700 border border-red-200"
                    }`}
                  >
                    {available
                      ? `دستیاب تعداد: ${res.quantity_available} عدد`
                      : "اس وقت دستیاب نہیں"}
                  </span>
                  <span className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-[#2d5f3e] group-hover:underline">
                    <span>درخواست کے لیے کلک کریں</span>
                    <ArrowLeft className="w-4 h-4" />
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* TWO-COLUMN DESKTOP WORKFLOW SECTION */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Right 7 Cols: Document Picture Upload Only (No Certificate Number Option) */}
          <div className="lg:col-span-7 space-y-8">
            <section className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-[#cfe8d6] shadow-md">
              <div
                className={`p-4 rounded-2xl border flex items-center gap-3.5 mb-6 ${
                  user?.is_verified
                    ? "bg-[#f1f9f4] border-[#338a4e]"
                    : "bg-[#fcfbe9] border-[#d4c34a]"
                }`}
              >
                {user?.is_verified ? (
                  <CheckCircle2 className="w-9 h-9 text-[#338a4e] shrink-0" />
                ) : (
                  <Clock className="w-9 h-9 text-amber-700 shrink-0" />
                )}
                <div>
                  <h3 className="text-xl font-bold text-gray-900 nastaliq-heading">
                    اہلیت اور دستاویزات کی تصدیق:{" "}
                    <span
                      className={
                        user?.is_verified ? "text-[#2d5f3e]" : "text-amber-800"
                      }
                    >
                      {user?.is_verified
                        ? "تصدیق شدہ (منظور شدہ)"
                        : verifications.some((v) => v.status === "pending")
                        ? "تصاویر ایڈمن کو بھجوا دی گئی ہیں (تصدیق زیرِ التواء)"
                        : "زیرِ التواء (دستاویزات کی تصاویر اپ لوڈ کریں)"}
                    </span>
                  </h3>
                  <p className="text-base text-gray-700 mt-0.5">
                    {user?.is_verified
                      ? "آپ کے معذوری سرٹیفکیٹ اور شناختی کارڈ کی تصاویر ایڈمنسٹریٹر کی جانب سے تصدیق شدہ ہیں۔ اوپر کسی بھی آلے پر کلک کر کے درخواست دیں۔"
                      : verifications.some((v) => v.status === "pending")
                      ? "آپ کی اپ لوڈ کردہ دستاویزات کی تصاویر ایڈمنسٹریٹر کو منظوری کے لیے بھجوا دی گئی ہیں۔ ایڈمن کی منظوری کے بعد آپ کو مطلع کر دیا جائے گا۔"
                      : "براہ کرم اپنے سوشل ویلفیئر معذوری سرٹیفکیٹ اور قومی شناختی کارڈ (یا فارم ب) کی تصاویر اپ لوڈ کریں۔ ایڈمنسٹریٹر ان تصاویر کو دیکھ کر آپ کی تصدیق کرے گا۔"}
                  </p>
                </div>
              </div>

              {/* Upload Document Pictures Form: ONLY shown when not verified and no pending/approved submission exists */}
              {!user?.is_verified &&
                !verifications.some(
                  (v) => v.status === "pending" || v.status === "approved"
                ) && (
                  <form onSubmit={handleVerificationSubmit} className="space-y-5">
                    <h4 className="text-lg font-bold text-[#1e462b] flex items-center gap-2">
                      <ImageIcon className="w-5 h-5 text-[#338a4e]" />
                      <span>
                        دستاویزات کی تصاویر اپ لوڈ کریں (معذوری سرٹیفکیٹ اور شناختی کارڈ)
                      </span>
                    </h4>

                    {/* Visual Image Picker Dropzone */}
                    <div>
                      <label className="cursor-pointer flex flex-col items-center justify-center border-2 border-dashed border-[#338a4e] bg-[#f1f9f4]/70 hover:bg-[#f1f9f4] rounded-2xl p-8 text-center transition">
                        <UploadCloud className="w-12 h-12 text-[#2d5f3e] mb-2.5" />
                        <span className="font-bold text-[#1e462b] text-base">
                          یہاں کلک کر کے دستاویزات کی تصاویر منتخب کریں
                        </span>
                        <span className="text-sm text-gray-600 mt-1">
                          سوشل ویلفیئر معذوری سرٹیفکیٹ اور قومی شناختی کارڈ یا فارم &quot;ب&quot; کی تصاویر (JPG, PNG) منتخب کریں
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={handleImageFilesChange}
                          className="hidden"
                        />
                      </label>
                    </div>

                    {/* Selected Image Thumbnails Preview */}
                    {uploadedImages.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-sm font-bold text-[#2d5f3e]">
                          منتخب کردہ تصاویر ({uploadedImages.length}):
                        </p>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                          {uploadedImages.map((imgSrc, idx) => (
                            <div
                              key={idx}
                              className="relative group rounded-2xl overflow-hidden border-2 border-[#338a4e] bg-gray-50 h-32"
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={imgSrc}
                                alt={`منتخب دستاویز ${idx + 1}`}
                                className="w-full h-full object-cover"
                              />
                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => setPreviewImg(imgSrc)}
                                  className="p-2 rounded-full bg-white text-[#1e462b] shadow"
                                  title="بڑا کر کے دیکھیں"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => removeUploadedImage(idx)}
                                  className="p-2 rounded-full bg-red-600 text-white shadow"
                                  title="حذف کریں"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submittingVer}
                      className="w-full bg-gradient-to-l from-[#1e462b] to-[#2d5f3e] hover:brightness-110 text-white px-6 py-3.5 rounded-2xl font-bold text-lg shadow-md transition"
                    >
                      {submittingVer
                        ? "تصاویر اپ لوڈ ہو رہی ہیں..."
                        : "تصدیق کے لیے دستاویزات کی تصاویر ایڈمن کو بھیجیں"}
                    </button>
                  </form>
                )}

              {/* Previously Submitted Verifications & Their Uploaded Pictures */}
              {verifications.length > 0 && (
                <div className="mt-7 pt-6 border-t border-gray-200 space-y-4">
                  <h5 className="font-bold text-lg text-[#1e462b]">
                    آپ کی جمع کروائی گئی دستاویزات کی تصاویر:
                  </h5>
                  {verifications.map((v) => {
                    const docs = parseDocumentImages(v.document_url);
                    return (
                      <div
                        key={v.verification_id}
                        className="p-4 rounded-2xl bg-[#f8fbf9] border border-[#cfe8d6] space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="font-bold text-gray-900 text-base">
                            دستاویزات کی تصاویر (#{v.verification_id})
                          </p>
                          <span
                            className={`px-3 py-1 rounded-full text-sm font-bold ${
                              v.status === "approved"
                                ? "bg-emerald-100 text-emerald-800"
                                : v.status === "rejected"
                                ? "bg-red-100 text-red-800"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {v.status === "approved"
                              ? "ایڈمن سے تصدیق شدہ"
                              : v.status === "rejected"
                              ? "مسترد شدہ"
                              : "ایڈمن کے معائنے کا انتظار"}
                          </span>
                        </div>
                        {v.notes && (
                          <p className="text-sm text-gray-600">
                            ایڈمن ریمارکس: {v.notes}
                          </p>
                        )}
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                          {docs.map((src, i) => (
                            <button
                              key={i}
                              type="button"
                              onClick={() => setPreviewImg(src)}
                              className="group relative h-24 rounded-xl overflow-hidden border border-[#cfe8d6] bg-white"
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={src}
                                alt={`دستاویز ${i + 1}`}
                                className="w-full h-full object-cover group-hover:scale-105 transition"
                              />
                              <span className="absolute bottom-1 right-1 bg-black/60 text-white text-xs px-2 py-0.5 rounded">
                                تصویر #{i + 1} دیکھیں
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          {/* Left 5 Cols: اہم شرائط اور اہلیت + My Requests History */}
          <div className="lg:col-span-5 space-y-8">
            {/* Exact Eligibility Card from ui.jpeg */}
            <section className="bg-[#fcfbe9] border-r-[6px] border-[#d4c34a] rounded-3xl p-6 sm:p-7 shadow-md">
              <div className="flex items-center gap-2.5 mb-4 border-b border-[#d4c34a]/40 pb-3">
                <span className="text-[#6d6523] font-bold text-xl">☰</span>
                <h3 className="text-xl sm:text-2xl font-bold text-gray-800 nastaliq-heading">
                  اہم شرائط اور اہلیت
                </h3>
              </div>

              <ul className="space-y-3.5 text-gray-800 text-base pr-1">
                <li className="flex items-start gap-2.5">
                  <span className="text-[#8a8435] text-xl leading-none mt-1">•</span>
                  <span>
                    درخواست گزار کا آزاد جموں و کشمیر کا مستقل رہائشی ہونا لازمی ہے۔
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-[#8a8435] text-xl leading-none mt-1">•</span>
                  <span>سال 2024-25 میں ان آلات کے لیے پہلے درخواست نہ دی ہو۔</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-[#8a8435] text-xl leading-none mt-1">•</span>
                  <span>
                    سوشل ویلفیئر کا معذوری سرٹیفکیٹ لازمی ہے۔ (یا 20 دن میں بنوائیں)۔
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-[#8a8435] text-xl leading-none mt-1">•</span>
                  <span>
                    قومی شناختی کارڈ یا فارم &quot;ب&quot; کی تصویر اپ لوڈ کرنا ضروری ہے۔
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-[#8a8435] text-xl leading-none mt-1">•</span>
                  <span>درخواستیں اشتہار کے ایک ماہ کے اندر جمع کروانی ہوں گی۔</span>
                </li>
              </ul>
            </section>

            {/* In-App Notifications Card for Verification & Resource Requests */}
            <section className="bg-white border-2 border-[#338a4e] rounded-3xl p-6 sm:p-7 shadow-md">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4 border-b border-[#cfe8d6] pb-3">
                <h3 className="text-xl font-bold text-[#1e462b] nastaliq-heading">
                  🔔 اطلاعات اور اپ ڈیٹس
                </h3>
                <span className="bg-[#f1f9f4] text-[#1e462b] border border-[#338a4e] px-3 py-0.5 rounded-full text-sm font-bold">
                  کل اطلاعات: {notifications.length}
                </span>
              </div>

              {notifications.length === 0 ? (
                <p className="text-gray-500 text-base">
                  ابھی تک کوئی اطلاع موجود نہیں ہے۔
                </p>
              ) : (
                <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                  {notifications.map((n) => (
                    <div
                      key={n.notification_id}
                      className={`p-4 rounded-2xl border space-y-1.5 ${
                        n.is_read
                          ? "bg-gray-50 border-gray-200"
                          : "bg-[#f1f9f4] border-2 border-[#338a4e] shadow-xs"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-bold text-[#1e462b] text-base">
                          {n.title}
                        </p>
                        <span className="text-sm text-gray-500 shrink-0">
                          {new Date(n.created_at).toLocaleDateString("ur-PK")}
                        </span>
                      </div>
                      <p className="text-base text-gray-800 leading-relaxed">
                        {n.message}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* My Requests & Issued Items */}
            <section className="bg-white border-2 border-[#cfe8d6] rounded-3xl p-6 sm:p-7 shadow-md">
              <div className="flex items-center gap-2 mb-4 border-b border-gray-100 pb-3">
                <FileCheck2 className="w-5 h-5 text-[#2d5f3e]" />
                <h3 className="text-xl font-bold text-[#1e462b] nastaliq-heading">
                  میری درخواستوں اور جاری کردہ آلات کا ریکارڈ
                </h3>
              </div>

              {requests.length === 0 ? (
                <p className="text-gray-500 text-base">
                  ابھی تک کوئی درخواست جمع نہیں کروائی گئی۔
                </p>
              ) : (
                <div className="space-y-3">
                  {requests.map((req) => (
                    <div
                      key={req.request_id}
                      className="bg-[#f8fbf9] p-4 rounded-2xl border border-[#cfe8d6] flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="font-bold text-gray-900 text-base">
                          {req.resource?.resource_name} ({req.quantity} عدد)
                        </p>
                        {req.notes && (
                          <p className="text-sm text-gray-600 mt-0.5">{req.notes}</p>
                        )}
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-bold shrink-0 ${
                          req.status === "fulfilled"
                            ? "bg-[#2d5f3e] text-white"
                            : req.status === "approved"
                            ? "bg-emerald-100 text-emerald-800"
                            : req.status === "rejected"
                            ? "bg-red-100 text-red-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {req.status === "fulfilled"
                          ? "جاری شدہ"
                          : req.status === "approved"
                          ? "منظور شدہ"
                          : req.status === "rejected"
                          ? "مسترد شدہ"
                          : "زیرِ غور"}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {issues.length > 0 && (
                <div className="mt-5 pt-4 border-t border-gray-100 space-y-2">
                  <p className="text-base font-bold text-[#2d5f3e]">
                    وصول شدہ / جاری کردہ آلات:
                  </p>
                  {issues.map((iss) => (
                    <div
                      key={iss.issue_id}
                      className="bg-[#f1f9f4] p-3.5 rounded-2xl border border-[#338a4e] text-sm flex items-center justify-between"
                    >
                      <span className="font-bold text-gray-900">
                        {iss.resource?.resource_name} — {iss.quantity} عدد
                      </span>
                      <span className="text-[#2d5f3e] font-bold">
                        {iss.returned_quantity > 0
                          ? `واپس شدہ (${iss.return_condition})`
                          : "جاری شدہ"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}

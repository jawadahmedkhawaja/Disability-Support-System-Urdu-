"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { AjkHeader, HeaderUser, NotificationItem } from "@/components/AjkHeader";
import { ResourceIcon } from "@/components/ResourceIcons";
import {
  CheckCircle2,
  XCircle,
  ShieldCheck,
  FileCheck2,
  HeartHandshake,
  RotateCcw,
  PackagePlus,
  Eye,
  ZoomIn,
} from "lucide-react";

interface Resource {
  resource_id: number;
  resource_name: string;
  resource_type: string;
  quantity_available: number;
}

interface Verification {
  verification_id: number;
  beneficiary_id: number;
  disability_details: string;
  document_url: string;
  status: "pending" | "approved" | "rejected";
  notes: string | null;
  beneficiary?: {
    username?: string;
    name: string;
    phone_number: string;
  };
}

interface RequestItem {
  request_id: number;
  beneficiary_id: number;
  resource_id: number;
  quantity: number;
  status: "pending" | "approved" | "rejected" | "fulfilled" | "cancelled";
  notes: string | null;
  resource: Resource;
  beneficiary?: {
    name: string;
    phone_number: string;
  };
}

interface DonationItem {
  donation_id: number;
  donation_type: "money" | "resource";
  amount: number | null;
  quantity: number | null;
  status: "pending" | "accepted" | "rejected";
  notes: string | null;
  resource?: Resource | null;
  donor?: { name: string; phone_number: string };
}

interface IssueItem {
  issue_id: number;
  quantity: number;
  returned_quantity: number;
  return_condition: string | null;
  resource: Resource;
  beneficiary?: { name: string; phone_number: string };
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

export default function AdminDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<HeaderUser | null>(null);
  const [resources, setResources] = useState<Resource[]>([]);
  const [verifications, setVerifications] = useState<Verification[]>([]);
  const [requests, setRequests] = useState<RequestItem[]>([]);
  const [donations, setDonations] = useState<DonationItem[]>([]);
  const [issues, setIssues] = useState<IssueItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<
    "verifications" | "requests" | "donations" | "issues" | "stock"
  >("verifications");
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Document Lightbox Inspector State for Admin
  const [inspectModal, setInspectModal] = useState<{
    verification: Verification;
    images: string[];
    activeIndex: number;
  } | null>(null);

  const [issueDonationMap, setIssueDonationMap] = useState<Record<number, string>>({});
  const [procureResMap, setProcureResMap] = useState<Record<number, number>>({});
  const [procureQtyMap, setProcureQtyMap] = useState<Record<number, number>>({});
  const [returnCondMap, setReturnCondMap] = useState<Record<number, string>>({});

  const showMessage = (type: "success" | "error", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 5000);
  };

  const loadData = useCallback(async () => {
    try {
      const res = await fetch("/api/dashboard");
      const data = await res.json();
      if (!data.user || data.user.role !== "admin") {
        router.push("/login");
        return;
      }
      setUser(data.user);
      setResources(data.resources || []);
      setVerifications(data.verifications || []);
      setRequests(data.requests || []);
      setDonations(data.donations || []);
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

  const handleVerify = async (id: number, status: "approved" | "rejected") => {
    let notes = "دستاویزات کی تصاویر کا معائنہ کیا گیا اور درست پائی گئیں۔";
    if (status === "rejected") {
      const reason = window.prompt(
        "مسترد کرنے کی وجہ درج کریں:",
        "معذوری سرٹیفکیٹ یا شناختی کارڈ کی تصویر واضح نہیں ہے"
      );
      if (!reason) return;
      notes = reason;
    }
    const res = await fetch(`/api/verifications/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, notes }),
    });
    const data = await res.json();
    if (!res.ok) {
      showMessage("error", data.error);
      return;
    }
    setInspectModal(null);
    showMessage(
      "success",
      status === "approved"
        ? "دستاویزات کی تصاویر کی تصدیق منظور کر لی گئی ہے!"
        : "تصدیق مسترد کر دی گئی اور مستحق فرد کو مطلع کر دیا گیا۔"
    );
    loadData();
  };

  const handleRequestReview = async (id: number, status: "approved" | "rejected") => {
    let notes = "";
    if (status === "rejected") {
      const reason = window.prompt(
        "درخواست مسترد کرنے کی وجہ درج کریں:",
        "مطلوبہ شرائط پوری نہیں ہوتیں"
      );
      if (!reason) return;
      notes = reason;
    }
    const res = await fetch(`/api/requests/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, notes }),
    });
    const data = await res.json();
    if (!res.ok) {
      showMessage("error", data.error);
      return;
    }
    showMessage("success", "درخواست کی حیثیت اپ ڈیٹ کر دی گئی ہے۔");
    loadData();
  };

  const handleIssue = async (reqItem: RequestItem) => {
    const donationId = issueDonationMap[reqItem.request_id] || null;
    const res = await fetch("/api/issues", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        request_id: reqItem.request_id,
        donation_id: donationId ? Number(donationId) : null,
        quantity: reqItem.quantity,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      showMessage("error", data.error);
      return;
    }
    showMessage("success", "معاون آلہ جاری کر دیا گیا اور مستحق فرد کو اطلاع بھیج دی گئی!");
    loadData();
  };

  const handleDonationReview = async (
    donationId: number,
    status: "accepted" | "rejected"
  ) => {
    let notes = "";
    if (status === "rejected") {
      const reason = window.prompt(
        "عطیہ مسترد کرنے کی وجہ درج کریں:",
        "سامان قابلِ استعمال نہیں ہے"
      );
      if (!reason) return;
      notes = reason;
    }
    const res = await fetch(`/api/donations/${donationId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, notes }),
    });
    const data = await res.json();
    if (!res.ok) {
      showMessage("error", data.error);
      return;
    }
    showMessage("success", "عطیہ اپ ڈیٹ کر دیا گیا ہے۔");
    loadData();
  };

  const handleProcureFromMoney = async (donationId: number) => {
    const resId = procureResMap[donationId] || resources[0]?.resource_id;
    const qty = procureQtyMap[donationId] || 1;
    const res = await fetch(`/api/donations/${donationId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        procure_resource_id: resId,
        procure_quantity: qty,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      showMessage("error", data.error);
      return;
    }
    showMessage(
      "success",
      "نقد عطیہ سے معاون آلات خرید کر گودام کے سٹاک میں شامل کر دیے گئے!"
    );
    loadData();
  };

  const handleRecordReturn = async (issue: IssueItem) => {
    const condition = returnCondMap[issue.issue_id] || "reusable";
    const qty = issue.quantity - issue.returned_quantity;
    const res = await fetch(`/api/issues/${issue.issue_id}/return`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        return_condition: condition,
        returned_quantity: qty,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      showMessage("error", data.error);
      return;
    }
    showMessage("success", "واپسی کی حالت درج کر لی گئی اور سٹاک اپ ڈیٹ کر دیا گیا۔");
    loadData();
  };

  const handleUpdateStock = async (resource: Resource, delta: number) => {
    const nextQty = Math.max(0, resource.quantity_available + delta);
    const res = await fetch(`/api/resources/${resource.resource_id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quantity_available: nextQty }),
    });
    if (res.ok) loadData();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#eef5f0] flex items-center justify-center text-xl font-bold text-[#2d5f3e]">
        لوڈ ہو رہا ہے...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#eef5f0] to-white pb-20">
      <AjkHeader
        user={user}
        notifications={notifications}
        onRefresh={loadData}
        subtitlePill="ایڈمنسٹریٹر ڈیش بورڈ — محکمہ سماجی بہبود حکومت آزاد جموں و کشمیر"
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
            <p className="text-sm font-bold">{toast.text}</p>
          </div>
        </div>
      )}

      {/* ADMIN DOCUMENT IMAGE INSPECTION LIGHTBOX MODAL */}
      {inspectModal && (
        <div
          onClick={() => setInspectModal(null)}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-4xl w-full p-6 shadow-2xl border-t-8 border-[#2d5f3e] space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
              <div>
                <h3 className="text-2xl font-bold text-[#1e462b] nastaliq-heading">
                  دستاویزات کی تصاویر کا معائنہ — {inspectModal.verification.beneficiary?.name}
                </h3>
                <p className="text-sm text-gray-600 mt-0.5">
                  {inspectModal.verification.disability_details}
                </p>
              </div>
              <button
                onClick={() => setInspectModal(null)}
                className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-4 py-1.5 rounded-full text-sm font-bold"
              >
                بند کریں ✕
              </button>
            </div>

            {/* Active Large Document Image */}
            <div className="bg-gray-900 rounded-2xl p-3 flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={inspectModal.images[inspectModal.activeIndex]}
                alt="Document Inspection"
                className="max-h-[60vh] w-auto object-contain rounded-xl"
              />
            </div>

            {/* Thumbnail Strip if multiple images */}
            {inspectModal.images.length > 1 && (
              <div className="flex items-center justify-center gap-3">
                {inspectModal.images.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() =>
                      setInspectModal({ ...inspectModal, activeIndex: i })
                    }
                    className={`h-16 w-28 rounded-xl overflow-hidden border-2 transition ${
                      inspectModal.activeIndex === i
                        ? "border-[#2d5f3e] ring-2 ring-[#2d5f3e]"
                        : "border-gray-300 opacity-70"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img}
                      alt={`دستاویز ${i + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Admin Manual Verification Decision Buttons Inside Lightbox */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t">
              <span className="text-sm font-bold text-gray-700">
                دستاویز کی تصویر دیکھنے کے بعد اپنا فیصلہ منتخب کریں:
              </span>
              <div className="flex gap-3">
                <button
                  onClick={() =>
                    handleVerify(inspectModal.verification.verification_id, "approved")
                  }
                  className="bg-[#2d5f3e] hover:bg-[#1e462b] text-white px-6 py-2.5 rounded-xl font-bold text-sm shadow-md transition"
                >
                  ✓ تصاویر درست ہیں — تصدیق منظور کریں
                </button>
                <button
                  onClick={() =>
                    handleVerify(inspectModal.verification.verification_id, "rejected")
                  }
                  className="bg-red-600 hover:bg-red-700 text-white px-6 py-2.5 rounded-xl font-bold text-sm shadow-md transition"
                >
                  ✕ مسترد کریں
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-8 mt-8 space-y-8">
        {/* Top Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="bg-white border-2 border-[#cfe8d6] rounded-3xl p-5 text-center shadow-sm">
            <p className="text-sm font-bold text-gray-600">زیرِ التواء تصدیقات (تصاویر)</p>
            <p className="text-3xl font-bold text-[#2d5f3e] mt-1">
              {verifications.filter((v) => v.status === "pending").length}
            </p>
          </div>
          <div className="bg-[#fcfbe9] border-2 border-[#d4c34a] rounded-3xl p-5 text-center shadow-sm">
            <p className="text-sm font-bold text-gray-700">زیرِ التواء درخواستیں</p>
            <p className="text-3xl font-bold text-amber-800 mt-1">
              {requests.filter((r) => r.status === "pending" || r.status === "approved").length}
            </p>
          </div>
          <div className="bg-white border-2 border-[#cfe8d6] rounded-3xl p-5 text-center shadow-sm">
            <p className="text-sm font-bold text-gray-600">کل عطیات</p>
            <p className="text-3xl font-bold text-[#2d5f3e] mt-1">{donations.length}</p>
          </div>
          <div className="bg-[#fcfbe9] border-2 border-[#d4c34a] rounded-3xl p-5 text-center shadow-sm">
            <p className="text-sm font-bold text-gray-700">جاری شدہ آلات</p>
            <p className="text-3xl font-bold text-amber-800 mt-1">{issues.length}</p>
          </div>
        </div>

        {/* Full-Width Admin Tabs Box */}
        <section className="bg-[#f1f9f4] border-2 border-[#cfe8d6] rounded-3xl p-6 sm:p-8 shadow-md">
          <div className="flex flex-wrap gap-3 border-b border-[#cfe8d6] pb-5 mb-6">
            {[
              {
                id: "verifications",
                label: "مستحقین کی تصدیق (دستاویزات کی تصاویر)",
                icon: ShieldCheck,
              },
              { id: "requests", label: "درخواستیں اور اجراء", icon: FileCheck2 },
              { id: "donations", label: "عطیات اور خریداری", icon: HeartHandshake },
              { id: "issues", label: "جاری شدہ آلات و واپسی", icon: RotateCcw },
              { id: "stock", label: "دستیاب سامان اور گودام", icon: PackagePlus },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as typeof activeTab)}
                  className={`flex items-center gap-2 px-5 py-3 rounded-2xl font-bold text-sm transition ${
                    activeTab === tab.id
                      ? "bg-[#2d5f3e] text-white shadow-md"
                      : "bg-white text-gray-700 border border-[#cfe8d6] hover:border-[#2d5f3e]"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* TAB 1: BENEFICIARY DOCUMENT PICTURE VERIFICATIONS */}
          {activeTab === "verifications" && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-[#1e462b] nastaliq-heading">
                  مستحق افراد کی جمع کردہ دستاویزات کی تصاویر کا معائنہ اور تصدیق
                </h3>
                <span className="text-xs text-gray-600">
                  کسی بھی تصویر پر کلک کر کے بڑا کر کے معائنہ کریں
                </span>
              </div>

              {verifications.map((v) => {
                const docImages = parseDocumentImages(v.document_url);
                return (
                  <div
                    key={v.verification_id}
                    className="bg-white p-6 rounded-2xl border-2 border-[#cfe8d6] space-y-4 shadow-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-bold text-xl text-gray-900">
                          {v.beneficiary?.name}{" "}
                          <span className="text-sm font-normal text-gray-500">
                            ({v.beneficiary?.phone_number})
                          </span>
                        </p>
                        <p className="text-sm text-[#1e462b] font-medium mt-1">
                          {v.disability_details}
                        </p>
                      </div>
                      <span
                        className={`px-4 py-1.5 rounded-full text-xs font-bold ${
                          v.status === "approved"
                            ? "bg-emerald-100 text-emerald-800"
                            : v.status === "rejected"
                            ? "bg-red-100 text-red-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {v.status === "approved"
                          ? "تصدیق شدہ"
                          : v.status === "rejected"
                          ? "مسترد شدہ"
                          : "معائنہ زیرِ التواء"}
                      </span>
                    </div>

                    {/* Visual Document Pictures Grid */}
                    <div>
                      <p className="text-xs font-bold text-gray-600 mb-2">
                        منسلک دستاویزات کی تصاویر ({docImages.length}):
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                        {docImages.map((imgSrc, idx) => (
                          <div
                            key={idx}
                            onClick={() =>
                              setInspectModal({
                                verification: v,
                                images: docImages,
                                activeIndex: idx,
                              })
                            }
                            className="cursor-pointer group relative rounded-2xl overflow-hidden border-2 border-[#338a4e]/40 hover:border-[#2d5f3e] bg-gray-50 h-44 shadow-sm transition"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={imgSrc}
                              alt={`دستاویز ${idx + 1}`}
                              className="w-full h-full object-cover group-hover:scale-105 transition duration-200"
                            />
                            <div className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                              <span className="inline-flex items-center gap-1.5 bg-white text-[#1e462b] px-4 py-2 rounded-full text-xs font-bold shadow">
                                <ZoomIn className="w-4 h-4" />
                                <span>بڑا کر کے معائنہ کریں</span>
                              </span>
                            </div>
                            <span className="absolute bottom-2 right-2 bg-[#1e462b]/90 text-white text-xs px-2.5 py-0.5 rounded-lg font-bold">
                              دستاویز تصویر #{idx + 1}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-gray-100">
                      <button
                        type="button"
                        onClick={() =>
                          setInspectModal({
                            verification: v,
                            images: docImages,
                            activeIndex: 0,
                          })
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2d5f3e] bg-[#f1f9f4] hover:bg-[#e1f3e7] px-4 py-2 rounded-xl border border-[#cfe8d6]"
                      >
                        <Eye className="w-4 h-4" />
                        <span>مکمل اسکرین پر دستاویزات کا معائنہ کریں</span>
                      </button>

                      <div className="flex gap-3">
                        <button
                          onClick={() => handleVerify(v.verification_id, "approved")}
                          className="bg-[#2d5f3e] hover:bg-[#1e462b] text-white px-5 py-2 rounded-xl text-xs font-bold shadow-sm transition"
                        >
                          ✓ تصدیق منظور کریں
                        </button>
                        <button
                          onClick={() => handleVerify(v.verification_id, "rejected")}
                          className="bg-red-600 hover:bg-red-700 text-white px-5 py-2 rounded-xl text-xs font-bold shadow-sm transition"
                        >
                          ✕ مسترد کریں
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 2: REQUESTS */}
          {activeTab === "requests" && (
            <div className="space-y-4">
              {requests.map((req) => (
                <div
                  key={req.request_id}
                  className="bg-white p-5 rounded-2xl border border-[#cfe8d6] space-y-3 shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-bold text-lg text-gray-900">
                        {req.beneficiary?.name} ({req.beneficiary?.phone_number})
                      </span>
                      <span className="mx-3 text-gray-300">|</span>
                      <span className="font-bold text-lg text-[#2d5f3e]">
                        {req.quantity} عدد {req.resource?.resource_name}
                      </span>
                      <span className="mr-3 text-xs text-gray-500">
                        (گودام میں دستیاب: {req.resource?.quantity_available})
                      </span>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold ${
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
                        : "زیرِ التواء"}
                    </span>
                  </div>

                  {req.notes && <p className="text-sm text-gray-600">{req.notes}</p>}

                  {req.status === "pending" && (
                    <div className="flex gap-3 pt-2">
                      <button
                        onClick={() => handleRequestReview(req.request_id, "approved")}
                        className="bg-[#2d5f3e] text-white px-5 py-2 rounded-xl text-xs font-bold"
                      >
                        درخواست منظور کریں
                      </button>
                      <button
                        onClick={() => handleRequestReview(req.request_id, "rejected")}
                        className="bg-red-600 text-white px-5 py-2 rounded-xl text-xs font-bold"
                      >
                        مسترد کریں
                      </button>
                    </div>
                  )}

                  {req.status === "approved" && (
                    <div className="pt-3 border-t flex flex-wrap items-center gap-3">
                      <select
                        value={issueDonationMap[req.request_id] || ""}
                        onChange={(e) =>
                          setIssueDonationMap({
                            ...issueDonationMap,
                            [req.request_id]: e.target.value,
                          })
                        }
                        className="rounded-xl border border-[#cfe8d6] px-3.5 py-2 text-xs bg-[#f1f9f4]"
                      >
                        <option value="">
                          عطیہ دہندہ کے عطیے کے ساتھ منسلک کریں (اختیاری)
                        </option>
                        {donations
                          .filter((d) => d.status === "accepted")
                          .map((d) => (
                            <option key={d.donation_id} value={d.donation_id}>
                              عطیہ #{d.donation_id} — {d.donor?.name} (
                              {d.resource?.resource_name || `${d.amount} روپے`})
                            </option>
                          ))}
                      </select>

                      <button
                        onClick={() => handleIssue(req)}
                        className="bg-[#2d5f3e] text-white px-5 py-2 rounded-xl text-xs font-bold hover:bg-[#1e462b]"
                      >
                        معاون آلہ جاری کریں اور SMS الرٹ بھیجیں
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* TAB 3: DONATIONS */}
          {activeTab === "donations" && (
            <div className="space-y-4">
              {donations.map((d) => (
                <div
                  key={d.donation_id}
                  className="bg-white p-5 rounded-2xl border border-[#cfe8d6] space-y-3 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-bold text-gray-900">
                        عطیہ دہندہ: {d.donor?.name} ({d.donor?.phone_number})
                      </p>
                      <p className="text-base font-bold text-[#2d5f3e]">
                        {d.donation_type === "money"
                          ? `نقد عطیہ: ${d.amount?.toLocaleString()} روپے`
                          : `سامان: ${d.quantity} عدد ${d.resource?.resource_name}`}
                      </p>
                      {d.notes && <p className="text-xs text-gray-600">{d.notes}</p>}
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold ${
                        d.status === "accepted"
                          ? "bg-emerald-100 text-emerald-800"
                          : d.status === "rejected"
                          ? "bg-red-100 text-red-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {d.status === "accepted"
                        ? "منظور شدہ"
                        : d.status === "rejected"
                        ? "مسترد شدہ"
                        : "زیرِ التواء"}
                    </span>
                  </div>

                  {d.status === "pending" && d.donation_type === "resource" && (
                    <div className="flex gap-3">
                      <button
                        onClick={() => handleDonationReview(d.donation_id, "accepted")}
                        className="bg-[#2d5f3e] text-white px-5 py-2 rounded-xl text-xs font-bold"
                      >
                        عطیہ قبول کریں اور سٹاک میں شامل کریں
                      </button>
                      <button
                        onClick={() => handleDonationReview(d.donation_id, "rejected")}
                        className="bg-red-600 text-white px-5 py-2 rounded-xl text-xs font-bold"
                      >
                        مسترد کریں
                      </button>
                    </div>
                  )}

                  {d.donation_type === "money" && (
                    <div className="pt-3 border-t flex flex-wrap items-center gap-3">
                      <span className="text-xs font-bold text-gray-700">
                        اس نقد عطیے سے آلات خرید کر سٹاک بڑھائیں:
                      </span>
                      <select
                        value={procureResMap[d.donation_id] || resources[0]?.resource_id}
                        onChange={(e) =>
                          setProcureResMap({
                            ...procureResMap,
                            [d.donation_id]: Number(e.target.value),
                          })
                        }
                        className="rounded-xl border border-[#cfe8d6] px-3 py-1.5 text-xs bg-[#f1f9f4]"
                      >
                        {resources.map((r) => (
                          <option key={r.resource_id} value={r.resource_id}>
                            {r.resource_name}
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min={1}
                        value={procureQtyMap[d.donation_id] || 1}
                        onChange={(e) =>
                          setProcureQtyMap({
                            ...procureQtyMap,
                            [d.donation_id]: Number(e.target.value),
                          })
                        }
                        className="w-20 rounded-xl border border-[#cfe8d6] px-3 py-1.5 text-xs"
                      />
                      <button
                        onClick={() => handleProcureFromMoney(d.donation_id)}
                        className="bg-[#2d5f3e] text-white px-4 py-1.5 rounded-xl text-xs font-bold"
                      >
                        سٹاک میں شامل کریں
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* TAB 4: ISSUES & RETURNS */}
          {activeTab === "issues" && (
            <div className="space-y-4">
              {issues.map((iss) => {
                const canReturn = iss.returned_quantity < iss.quantity;
                return (
                  <div
                    key={iss.issue_id}
                    className="bg-white p-5 rounded-2xl border border-[#cfe8d6] space-y-3 shadow-sm"
                  >
                    <div className="flex flex-wrap justify-between gap-2">
                      <div>
                        <p className="font-bold text-gray-900">
                          مستحق فرد: {iss.beneficiary?.name} ({iss.beneficiary?.phone_number})
                        </p>
                        <p className="text-sm font-bold text-[#2d5f3e]">
                          آلہ: {iss.resource?.resource_name} | جاری شدہ: {iss.quantity} | واپس شدہ:{" "}
                          {iss.returned_quantity}
                        </p>
                      </div>
                      {iss.return_condition && (
                        <span className="text-xs bg-[#fcfbe9] border border-[#d4c34a] px-3 py-1 rounded-full font-bold">
                          واپسی کی حالت: {iss.return_condition}
                        </span>
                      )}
                    </div>

                    {canReturn && (
                      <div className="pt-3 border-t flex flex-wrap items-center gap-3">
                        <select
                          value={returnCondMap[iss.issue_id] || "reusable"}
                          onChange={(e) =>
                            setReturnCondMap({
                              ...returnCondMap,
                              [iss.issue_id]: e.target.value,
                            })
                          }
                          className="rounded-xl border border-[#cfe8d6] px-3 py-1.5 text-xs bg-[#f1f9f4]"
                        >
                          <option value="reusable">
                            قابلِ استعمال (Reusable — سٹاک میں واپس شامل ہو گا)
                          </option>
                          <option value="damaged">خراب (Damaged)</option>
                          <option value="lost">گمشدہ (Lost)</option>
                        </select>
                        <button
                          onClick={() => handleRecordReturn(iss)}
                          className="bg-[#2d5f3e] text-white px-4 py-1.5 rounded-xl text-xs font-bold"
                        >
                          واپسی درج کریں
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 5: STOCK GRID */}
          {activeTab === "stock" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {resources.map((res) => (
                <div
                  key={res.resource_id}
                  className="bg-white rounded-2xl py-6 px-4 flex flex-col items-center justify-center text-center shadow-sm border border-[#cfe8d6]"
                >
                  <div className="w-16 h-16 rounded-2xl bg-[#f1f9f4] flex items-center justify-center mb-3">
                    <ResourceIcon
                      type={res.resource_type}
                      className="w-10 h-10 text-[#338a4e]"
                    />
                  </div>
                  <span className="text-xl font-bold text-gray-800 nastaliq-heading">
                    {res.resource_name}
                  </span>
                  <span className="mt-2 text-sm font-bold text-[#2d5f3e]">
                    دستیاب سٹاک: {res.quantity_available} عدد
                  </span>
                  <div className="flex items-center gap-2 mt-4">
                    <button
                      onClick={() => handleUpdateStock(res, 1)}
                      className="px-3.5 py-1 rounded-xl bg-[#2d5f3e] text-white font-bold text-sm"
                    >
                      + اضافہ
                    </button>
                    <button
                      onClick={() => handleUpdateStock(res, -1)}
                      className="px-3.5 py-1 rounded-xl bg-gray-200 text-gray-800 font-bold text-sm"
                    >
                      - کمی
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

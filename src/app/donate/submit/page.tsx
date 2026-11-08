"use client";

import React, { useEffect, useState, useCallback, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AjkHeader, HeaderUser, NotificationItem } from "@/components/AjkHeader";
import { ResourceIcon } from "@/components/ResourceIcons";
import {
  CheckCircle2,
  XCircle,
  HeartHandshake,
  ArrowRight,
  Building2,
  Truck,
  MapPin,
} from "lucide-react";

interface Resource {
  resource_id: number;
  resource_name: string;
  resource_type: string;
}

function DonateSubmitContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialResId = Number(searchParams.get("resource_id") || 0);

  const [user, setUser] = useState<HeaderUser | null>(null);
  const [resources, setResources] = useState<Resource[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [selectedResourceId, setSelectedResourceId] = useState<number>(initialResId || 1);
  const [quantity, setQuantity] = useState<number>(1);
  const [deliveryMethod, setDeliveryMethod] = useState<"office_drop" | "pickup">("office_drop");
  const [pickupAddress, setPickupAddress] = useState("");
  const [extraNotes, setExtraNotes] = useState("");

  const showMessage = (type: "success" | "error", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 5000);
  };

  const loadData = useCallback(async () => {
    try {
      const res = await fetch("/api/dashboard");
      const data = await res.json();
      if (!data.user) {
        router.push("/login");
        return;
      }
      if (data.user.role === "beneficiary") {
        router.push("/beneficiary");
        return;
      }
      if (data.user.role === "admin") {
        router.push("/admin");
        return;
      }
      setUser(data.user);
      const list: Resource[] = data.resources || [];
      setResources(list);
      if (initialResId && list.some((r) => r.resource_id === initialResId)) {
        setSelectedResourceId(initialResId);
      } else if (list.length > 0) {
        setSelectedResourceId((prev) => prev || list[0].resource_id);
      }
      setNotifications(data.notifications || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [router, initialResId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const selectedResource = resources.find(
    (r) => r.resource_id === selectedResourceId
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (deliveryMethod === "pickup" && !pickupAddress.trim()) {
      showMessage(
        "error",
        "محکمے کی ٹیم کے ذریعے سامان وصول کروانے کے لیے اپنا مکمل پتہ درج کرنا لازمی ہے۔"
      );
      return;
    }

    const deliverySummary =
      deliveryMethod === "office_drop"
        ? "ترسیل کا طریقہ: عطیہ دہندہ خود دفتر پہنچائے گا۔"
        : `ترسیل کا طریقہ: محکمہ خود وصول کرے گا — پک اپ کا پتہ: ${pickupAddress.trim()}`;

    const combinedNotes = extraNotes.trim()
      ? `${deliverySummary} | نوٹس: ${extraNotes.trim()}`
      : deliverySummary;

    setSubmitting(true);
    try {
      const res = await fetch("/api/donations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          donation_type: "resource",
          resource_id: selectedResourceId,
          quantity,
          amount: null,
          notes: combinedNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showMessage("error", data.error);
        setSubmitting(false);
        return;
      }

      showMessage(
        "success",
        "آپ کے عطیے کی تفصیلات کامیابی سے درج کر لی گئی ہیں! آپ کو ڈیش بورڈ پر منتقل کیا جا رہا ہے..."
      );
      setTimeout(() => {
        router.push("/donate");
      }, 1500);
    } catch {
      showMessage("error", "عطیہ جمع کروانے میں خرابی پیش آئی۔");
      setSubmitting(false);
    }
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
        subtitlePill="معاون آلات کا عطیہ فارم"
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

      <main className="max-w-4xl mx-auto px-4 sm:px-8 mt-8 space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/donate"
            className="inline-flex items-center gap-2 bg-white hover:bg-[#f1f9f4] text-[#1e462b] border-2 border-[#cfe8d6] px-5 py-2.5 rounded-2xl text-sm font-bold shadow-sm transition"
          >
            <ArrowRight className="w-4 h-4" />
            <span>واپس عطیہ ڈیش بورڈ پر جائیں</span>
          </Link>
        </div>

        {/* Selected Resource Highlight Card */}
        {selectedResource && (
          <div className="bg-[#f1f9f4] border-2 border-[#2d5f3e] rounded-3xl p-6 flex items-center gap-4 shadow-md">
            <div className="w-20 h-20 rounded-2xl bg-white border border-[#cfe8d6] flex items-center justify-center shadow-sm">
              <ResourceIcon
                type={selectedResource.resource_type}
                className="w-12 h-12 text-[#338a4e]"
              />
            </div>
            <div>
              <span className="text-xs font-bold text-[#2d5f3e] bg-white px-3 py-0.5 rounded-full border border-[#cfe8d6]">
                عطیہ کے لیے منتخب کردہ معاون آلہ
              </span>
              <h2 className="text-3xl font-bold text-[#1e462b] nastaliq-heading mt-1">
                {selectedResource.resource_name}
              </h2>
            </div>
          </div>
        )}

        {/* Donating Form Card */}
        <section className="bg-white border-2 border-[#cfe8d6] rounded-3xl p-6 sm:p-8 shadow-lg">
          <div className="flex items-center gap-2.5 mb-6 border-b border-gray-100 pb-4">
            <HeartHandshake className="w-6 h-6 text-[#2d5f3e]" />
            <h3 className="text-2xl font-bold text-[#1e462b] nastaliq-heading">
              عطیہ کی تفصیلات اور ترسیل کا طریقہ درج کریں
            </h3>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-base font-bold text-gray-800 mb-2">
                  معاون آلہ منتخب کریں:
                </label>
                <select
                  value={selectedResourceId}
                  onChange={(e) => setSelectedResourceId(Number(e.target.value))}
                  className="w-full bg-[#f8fbf9] rounded-2xl border-2 border-[#cfe8d6] px-4 py-3 text-base focus:bg-white focus:border-[#2d5f3e] focus:outline-none"
                >
                  {resources.map((r) => (
                    <option key={r.resource_id} value={r.resource_id}>
                      {r.resource_name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-base font-bold text-gray-800 mb-2">
                  عطیہ کی جانے والی تعداد:
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="w-full bg-[#f8fbf9] rounded-2xl border-2 border-[#cfe8d6] px-4 py-3 text-base focus:bg-white focus:border-[#2d5f3e] focus:outline-none"
                />
              </div>
            </div>

            {/* Delivery / Handover Method Selector */}
            <div>
              <label className="block text-base font-bold text-gray-800 mb-3">
                آپ یہ سامان کس طرح جمع کروانا چاہیں گے؟
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setDeliveryMethod("office_drop")}
                  className={`p-4 rounded-2xl border-2 text-right flex items-start gap-3.5 transition ${
                    deliveryMethod === "office_drop"
                      ? "bg-[#f1f9f4] border-[#2d5f3e] ring-2 ring-[#2d5f3e]/20 shadow-sm"
                      : "bg-white border-gray-200 hover:border-[#cfe8d6]"
                  }`}
                >
                  <div className="w-11 h-11 rounded-xl bg-[#2d5f3e] text-white flex items-center justify-center shrink-0 mt-0.5">
                    <Building2 className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="font-bold text-base text-gray-900">
                      میں خود دفتر پہنچاؤں گا
                    </p>
                    <p className="text-xs text-gray-600 mt-1">
                      آپ خود محکمہ سماجی بہبود کے قریبی ضلعی دفتر میں سامان جمع کروائیں گے۔
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setDeliveryMethod("pickup")}
                  className={`p-4 rounded-2xl border-2 text-right flex items-start gap-3.5 transition ${
                    deliveryMethod === "pickup"
                      ? "bg-[#fcfbe9] border-[#d4c34a] ring-2 ring-[#d4c34a]/30 shadow-sm"
                      : "bg-white border-gray-200 hover:border-[#d4c34a]"
                  }`}
                >
                  <div className="w-11 h-11 rounded-xl bg-[#2d5f3e] text-white flex items-center justify-center shrink-0 mt-0.5">
                    <Truck className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="font-bold text-base text-gray-900">
                      محکمہ ہمارے پتے سے وصول کرے
                    </p>
                    <p className="text-xs text-gray-600 mt-1">
                      محکمے کی ٹیم آپ کے فراہم کردہ پتے پر آ کر سامان وصول کرے گی۔
                    </p>
                  </div>
                </button>
              </div>
            </div>

            {/* Conditional Mandatory Pickup Address Field */}
            {deliveryMethod === "pickup" && (
              <div className="bg-[#fcfbe9] border-2 border-[#d4c34a] rounded-2xl p-5 space-y-2">
                <label className="flex items-center gap-2 text-base font-bold text-[#1e462b]">
                  <MapPin className="w-5 h-5 text-[#2d5f3e]" />
                  <span>مکمل پتہ جہاں سے سامان وصول کیا جائے (لازمی):</span>
                </label>
                <textarea
                  rows={3}
                  required
                  value={pickupAddress}
                  onChange={(e) => setPickupAddress(e.target.value)}
                  placeholder="اپنا مکمل پتہ، محلہ، شہر / ضلع اور قریبی مشہور جگہ کا نام درج کریں تاکہ ہماری ٹیم باآسانی سامان وصول کر سکے..."
                  className="w-full bg-white rounded-xl border-2 border-[#d4c34a] px-4 py-3 text-base focus:border-[#2d5f3e] focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="block text-base font-bold text-gray-800 mb-2">
                اضافی معلومات یا نوٹس (اختیاری):
              </label>
              <input
                type="text"
                value={extraNotes}
                onChange={(e) => setExtraNotes(e.target.value)}
                placeholder="مثال: سامان کی حالت یا رابطے کا مناسب وقت..."
                className="w-full bg-[#f8fbf9] rounded-2xl border-2 border-[#cfe8d6] px-4 py-3 text-base focus:bg-white focus:border-[#2d5f3e] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-gradient-to-l from-[#1e462b] to-[#2d5f3e] hover:brightness-110 text-white font-bold py-4 rounded-2xl text-lg shadow-lg transition"
            >
              {submitting ? "عطیہ درج کیا جا رہا ہے..." : "عطیہ جمع کروائیں"}
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}

export default function DonateSubmitPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#eef5f0] flex items-center justify-center text-xl font-bold text-[#2d5f3e]">
          لوڈ ہو رہا ہے...
        </div>
      }
    >
      <DonateSubmitContent />
    </Suspense>
  );
}

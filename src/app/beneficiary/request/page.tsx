"use client";

import React, { useEffect, useState, useCallback, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AjkHeader, HeaderUser, NotificationItem } from "@/components/AjkHeader";
import { ResourceIcon } from "@/components/ResourceIcons";
import {
  CheckCircle2,
  XCircle,
  Send,
  ArrowRight,
  Clock,
} from "lucide-react";

interface Resource {
  resource_id: number;
  resource_name: string;
  resource_type: string;
  quantity_available: number;
}

function ResourceRequestContent() {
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
  const [notes, setNotes] = useState("");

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
    setSubmitting(true);
    try {
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resource_id: selectedResourceId,
          quantity,
          notes,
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
        "معاون آلے کے حصول کی درخواست کامیابی سے جمع ہو گئی ہے! آپ کو ڈیش بورڈ پر منتقل کیا جا رہا ہے..."
      );
      setTimeout(() => {
        router.push("/beneficiary");
      }, 1500);
    } catch {
      showMessage("error", "درخواست جمع کروانے میں خرابی پیش آئی۔");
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
        subtitlePill="معاون آلے کے حصول کی درخواست کا فارم"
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
            href="/beneficiary"
            className="inline-flex items-center gap-2 bg-white hover:bg-[#f1f9f4] text-[#1e462b] border-2 border-[#cfe8d6] px-5 py-2.5 rounded-2xl text-sm font-bold shadow-sm transition"
          >
            <ArrowRight className="w-4 h-4" />
            <span>واپس دستیاب سامان اور ڈیش بورڈ پر جائیں</span>
          </Link>
        </div>

        {!user?.is_verified && (
          <div className="bg-[#fcfbe9] border-2 border-[#d4c34a] rounded-3xl p-5 flex items-center justify-between gap-4 shadow-sm">
            <div className="flex items-center gap-3">
              <Clock className="w-8 h-8 text-amber-700 shrink-0" />
              <div>
                <h4 className="font-bold text-gray-900 text-lg">
                  آپ کے اکاؤنٹ کی تصدیق ابھی باقی ہے
                </h4>
                <p className="text-sm text-gray-700">
                  درخواست جمع کروانے سے قبل ڈیش بورڈ پر جا کر اپنے معذوری سرٹیفکیٹ اور شناختی کارڈ کی تصاویر اپ لوڈ کر کے ایڈمن سے تصدیق مکمل کروائیں۔
                </p>
              </div>
            </div>
            <Link
              href="/beneficiary"
              className="shrink-0 bg-[#2d5f3e] text-white px-5 py-2.5 rounded-xl text-sm font-bold"
            >
              تصاویر اپ لوڈ کریں
            </Link>
          </div>
        )}

        {/* Selected Resource Highlight Card */}
        {selectedResource && (
          <div className="bg-[#f1f9f4] border-2 border-[#2d5f3e] rounded-3xl p-6 flex flex-wrap items-center justify-between gap-4 shadow-md">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-2xl bg-white border border-[#cfe8d6] flex items-center justify-center shadow-sm">
                <ResourceIcon
                  type={selectedResource.resource_type}
                  className="w-12 h-12 text-[#338a4e]"
                />
              </div>
              <div>
                <span className="text-xs font-bold text-[#2d5f3e] bg-white px-3 py-0.5 rounded-full border border-[#cfe8d6]">
                  منتخب کردہ معاون آلہ
                </span>
                <h2 className="text-3xl font-bold text-[#1e462b] nastaliq-heading mt-1">
                  {selectedResource.resource_name}
                </h2>
              </div>
            </div>

            <div className="text-left">
              <span
                className={`inline-block px-4 py-1.5 rounded-full text-sm font-bold ${
                  selectedResource.quantity_available > 0
                    ? "bg-white text-[#2d5f3e] border border-[#338a4e]"
                    : "bg-red-50 text-red-700 border border-red-200"
                }`}
              >
                {selectedResource.quantity_available > 0
                  ? `گودام میں دستیاب تعداد: ${selectedResource.quantity_available} عدد`
                  : "اس وقت گودام میں دستیاب نہیں"}
              </span>
            </div>
          </div>
        )}

        {/* Request Form Card */}
        <section className="bg-white border-2 border-[#cfe8d6] rounded-3xl p-6 sm:p-8 shadow-lg">
          <div className="flex items-center gap-2.5 mb-6 border-b border-gray-100 pb-4">
            <Send className="w-6 h-6 text-[#2d5f3e]" />
            <h3 className="text-2xl font-bold text-[#1e462b] nastaliq-heading">
              معاون آلے کے حصول کی درخواست جمع کروائیں
            </h3>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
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
                      {r.resource_name} (دستیاب تعداد: {r.quantity_available})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-base font-bold text-gray-800 mb-2">
                  مطلوبہ تعداد:
                </label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  required
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="w-full bg-[#f8fbf9] rounded-2xl border-2 border-[#cfe8d6] px-4 py-3 text-base focus:bg-white focus:border-[#2d5f3e] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-base font-bold text-gray-800 mb-2">
                ضلع، مکمل پتہ اور ضرورت کی تفصیل:
              </label>
              <textarea
                rows={3}
                required
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="اپنا ضلع (مظفرآباد، میرپور، راولاکوٹ، باغ، کوٹلی وغیرہ) اور ضرورت کی تفصیل درج کریں..."
                className="w-full bg-[#f8fbf9] rounded-2xl border-2 border-[#cfe8d6] px-4 py-3 text-base focus:bg-white focus:border-[#2d5f3e] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={!user?.is_verified || submitting}
              className={`w-full py-4 rounded-2xl font-bold text-lg text-white transition ${
                user?.is_verified
                  ? "bg-gradient-to-l from-[#1e462b] to-[#2d5f3e] hover:brightness-110 shadow-lg"
                  : "bg-gray-400 cursor-not-allowed"
              }`}
            >
              {submitting
                ? "درخواست جمع ہو رہی ہے..."
                : user?.is_verified
                ? "درخواست جمع کروائیں"
                : "درخواست جمع کروانے کے لیے پہلے اکاؤنٹ کی تصدیق ضروری ہے"}
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}

export default function ResourceRequestPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#eef5f0] flex items-center justify-center text-xl font-bold text-[#2d5f3e]">
          لوڈ ہو رہا ہے...
        </div>
      }
    >
      <ResourceRequestContent />
    </Suspense>
  );
}

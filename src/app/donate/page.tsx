"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { AjkHeader, HeaderUser, NotificationItem } from "@/components/AjkHeader";
import { ResourceIcon } from "@/components/ResourceIcons";
import {
  Banknote,
  Clock,
  ArrowLeft,
  HeartHandshake,
} from "lucide-react";

interface Resource {
  resource_id: number;
  resource_name: string;
  resource_type: string;
  quantity_available: number;
}

interface DonationItem {
  donation_id: number;
  donation_type: "money" | "resource";
  amount: number | null;
  quantity: number | null;
  status: "pending" | "accepted" | "rejected";
  notes: string | null;
  donated_at: string;
  resource?: Resource | null;
  issues?: {
    issue_id: number;
    quantity: number;
    beneficiary: { name: string };
    resource: { resource_name: string };
  }[];
}

export default function DonateDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<HeaderUser | null>(null);
  const [resources, setResources] = useState<Resource[]>([]);
  const [donations, setDonations] = useState<DonationItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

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
      setResources(data.resources || []);
      setDonations(data.donations || []);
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
        subtitlePill="عطیہ دہندگان پورٹل — معذور افراد کے لیے معاون آلات کا عطیہ"
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-8 mt-8 space-y-8">
        {/* Full-Width Cards Grid: Clicking any item navigates to the Donating Form Page (/donate/submit) */}
        <section className="bg-[#f1f9f4] border-2 border-[#cfe8d6] rounded-3xl p-6 sm:p-9 shadow-md">
          <div className="text-center mb-7">
            <div className="inline-flex items-center justify-center gap-2.5 border-b-2 border-[#b8dcc6] pb-2.5 px-10">
              <span className="text-2xl text-[#2d5f3e]">♿</span>
              <h2 className="text-3xl sm:text-4xl font-bold text-[#1e462b] nastaliq-heading">
                عطیہ کرنے کے لیے معاون آلہ منتخب کریں
              </h2>
            </div>
            <p className="text-sm font-medium text-[#2d5f3e] mt-2">
              کسی بھی کارڈ پر کلک کریں تو آپ عطیہ فارم کے صفحے پر منتقل ہو جائیں گے
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {resources.map((res) => (
              <button
                key={res.resource_id}
                type="button"
                onClick={() =>
                  router.push(`/donate/submit?resource_id=${res.resource_id}`)
                }
                className="group bg-white rounded-2xl py-6 px-5 flex flex-col items-center justify-center text-center transition-all duration-200 border-2 border-white hover:border-[#2d5f3e] shadow-sm hover:shadow-xl hover:-translate-y-1"
              >
                <div className="w-16 h-16 rounded-2xl bg-[#f1f9f4] group-hover:bg-[#2d5f3e] flex items-center justify-center mb-3 transition-colors">
                  <ResourceIcon
                    type={res.resource_type}
                    className="w-10 h-10 text-[#338a4e] group-hover:text-white transition-colors"
                  />
                </div>
                <span className="text-2xl font-bold text-gray-900 nastaliq-heading">
                  {res.resource_name}
                </span>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#2d5f3e] group-hover:underline">
                  <span>عطیہ کرنے کے لیے کلک کریں</span>
                  <ArrowLeft className="w-3.5 h-3.5" />
                </span>
              </button>
            ))}

            {/* ONE CARD FOR CASH DONATION WITH "COMING SOON" */}
            <div className="bg-gradient-to-br from-[#fcfbe9] to-white rounded-2xl py-6 px-5 flex flex-col items-center justify-center text-center border-2 border-dashed border-[#d4c34a] shadow-sm opacity-95">
              <div className="w-16 h-16 rounded-2xl bg-amber-100/80 flex items-center justify-center mb-3">
                <Banknote className="w-10 h-10 text-amber-700" />
              </div>
              <span className="text-2xl font-bold text-gray-900 nastaliq-heading">
                نقد رقم کا عطیہ (Cash)
              </span>
              <span className="mt-2.5 inline-flex items-center gap-1.5 text-xs px-4 py-1 rounded-full bg-amber-100 text-amber-900 border border-[#d4c34a] font-bold">
                <Clock className="w-3.5 h-3.5" />
                <span>Coming Soon — جلد آ رہا ہے</span>
              </span>
            </div>
          </div>
        </section>

        {/* Donor Allocation History */}
        <section className="bg-[#fcfbe9] border-r-[6px] border-[#d4c34a] rounded-3xl p-6 sm:p-8 shadow-md">
          <div className="flex items-center gap-2.5 mb-5 border-b border-[#d4c34a]/40 pb-3">
            <HeartHandshake className="w-6 h-6 text-[#2d5f3e]" />
            <h3 className="text-2xl font-bold text-gray-800 nastaliq-heading">
              میرے عطیات اور مستحقین کو تفویض کردہ سامان کا ریکارڈ
            </h3>
          </div>

          {donations.length === 0 ? (
            <p className="text-gray-600 text-sm">
              ابھی تک آپ کی جانب سے کوئی عطیہ درج نہیں کیا گیا۔ اوپر کسی بھی آلے کے کارڈ پر کلک کر کے عطیہ جمع کروائیں۔
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {donations.map((d) => (
                <div
                  key={d.donation_id}
                  className="bg-white p-5 rounded-2xl border border-[#d4c34a]/50 space-y-2.5 shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-gray-900 text-lg">
                      {d.donation_type === "money"
                        ? `نقد عطیہ: ${d.amount?.toLocaleString()} روپے`
                        : `سامان کا عطیہ: ${d.quantity} عدد ${
                            d.resource?.resource_name || ""
                          }`}
                    </span>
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
                        : "زیرِ غور"}
                    </span>
                  </div>

                  {d.notes && (
                    <p className="text-xs text-gray-700 bg-gray-50 p-2.5 rounded-xl border border-gray-100">
                      {d.notes}
                    </p>
                  )}

                  {d.issues && d.issues.length > 0 && (
                    <div className="pt-2 border-t border-gray-100">
                      <p className="text-xs font-bold text-[#2d5f3e] mb-1.5">
                        اس عطیے سے مستفید ہونے والے مستحق افراد:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {d.issues.map((iss) => (
                          <span
                            key={iss.issue_id}
                            className="text-xs bg-[#f1f9f4] border border-[#cfe8d6] text-[#2d5f3e] px-3 py-1 rounded-lg font-bold"
                          >
                            ✓ {iss.beneficiary.name} ({iss.quantity} عدد{" "}
                            {iss.resource.resource_name})
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

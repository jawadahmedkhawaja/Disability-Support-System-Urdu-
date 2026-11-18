"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ResourceIcon } from "./ResourceIcons";
import { LogIn, UserPlus, X } from "lucide-react";
import { ThemeToggle } from "./ThemeProvider";

interface PublicResourceItem {
  resource_id: number;
  resource_name: string;
  resource_type: string;
}

const PUBLIC_RESOURCES: PublicResourceItem[] = [
  {
    resource_id: 1,
    resource_name: "الیکٹرک وہیل چیئر",
    resource_type: "electric_wheelchair",
  },
  {
    resource_id: 2,
    resource_name: "ٹرائی سائیکل",
    resource_type: "tricycle",
  },
  {
    resource_id: 3,
    resource_name: "وہیل چیئر",
    resource_type: "wheelchair",
  },
  {
    resource_id: 4,
    resource_name: "واکر",
    resource_type: "walker",
  },
  {
    resource_id: 5,
    resource_name: "بیساکھی",
    resource_type: "crutches",
  },
  {
    resource_id: 6,
    resource_name: "سماعت کا آلہ",
    resource_type: "listening_device",
  },
  {
    resource_id: 7,
    resource_name: "سفید چھڑی",
    resource_type: "white_stick",
  },
  {
    resource_id: 8,
    resource_name: "سلائی مشین",
    resource_type: "sewing_machine",
  },
  {
    resource_id: 9,
    resource_name: "مصنوعی اعضاء",
    resource_type: "artificial_limb",
  },
];

export function PublicLandingPage() {
  const router = useRouter();
  const [selectedResource, setSelectedResource] =
    useState<PublicResourceItem | null>(null);

  return (
    <div className="min-h-screen bg-[#f4f8f5] pb-16">
      {/* Unified Official Green Header with AJ&K Logo on Right (Largest Title) */}
      <header className="w-full bg-gradient-to-l from-[#1b3f27] via-[#234e31] to-[#2d5f3e] text-white border-b-4 border-[#d4c34a] shadow-lg">
        <div className="w-full max-w-[1560px] mx-auto py-3 px-4 sm:px-6 flex flex-col lg:flex-row items-center justify-between gap-3">
          {/* 1. Right: AJ&K Logo + Largest Department Title */}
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

          {/* 2. Center: Subtitle Pill */}
          <div className="flex items-center justify-center gap-2 shrink-0 whitespace-nowrap">
            <span className="inline-block bg-[#d4c34a] text-[#163520] rounded-full px-4 py-1 shadow-xs text-sm font-bold nastaliq-heading">
              معذور افراد کے لیے معاون آلات کی فراہمی
            </span>
            <span className="text-sm text-emerald-100 font-bold">
              (صرف ضلع نیلم کے لیے)
            </span>
          </div>

          {/* 3. Left: Theme Switcher */}
          <div className="flex items-center justify-center lg:justify-end gap-2 shrink-0">
            <ThemeToggle variant="header" />
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-8 mt-5 space-y-6">
        {/* Mint-Green Available Resources Box */}
        <section className="bg-[#eaf5ee] border border-[#cfe8d6] rounded-3xl p-5 sm:p-8 shadow-sm">
          <div className="text-center mb-6">
            <div className="inline-flex items-center gap-2 border-b-2 border-[#b5dcc0] pb-2 px-6">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-800 nastaliq-heading">
                محکمہ سماجی بہبود نیلم کی جانب سے نیلم کے معذور افراد کے لیے دستیاب مفت معاون آلات۔
              </h2>
            </div>
          </div>

          {/* 3-Column Resource Cards Grid (3 item boxes in one row) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
            {PUBLIC_RESOURCES.map((item) => (
              <button
                key={item.resource_id}
                type="button"
                onClick={() => setSelectedResource(item)}
                className="bg-white hover:bg-[#f8fcf9] rounded-2xl p-6 shadow-sm hover:shadow-md border border-white hover:border-[#2d5f3e] transition-all flex flex-col items-center justify-center text-center gap-3 cursor-pointer group"
              >
                <div className="w-14 h-14 rounded-2xl bg-[#f1f9f4] flex items-center justify-center group-hover:scale-110 transition-transform">
                  <ResourceIcon
                    type={item.resource_type}
                    className="w-10 h-10 text-[#338a4e]"
                  />
                </div>
                <span className="text-lg sm:text-xl font-bold text-gray-800 group-hover:text-[#1e462b] nastaliq-heading">
                  {item.resource_name}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Cream/Yellow Eligibility Terms Box */}
        <section className="bg-[#fcfbe9] border-r-[6px] border-[#c8c653] rounded-2xl p-6 sm:p-8 shadow-sm">
          <div className="flex items-center gap-2.5 mb-4">
            <span className="text-[#6d6523] font-bold text-xl">☰</span>
            <h3 className="text-xl sm:text-2xl font-bold text-gray-800 nastaliq-heading">
              اہم شرائط اور اہلیت
            </h3>
          </div>

          <ul className="space-y-3 text-gray-800 text-base pr-2">
            <li className="flex items-start gap-3">
              <span className="text-[#8a8435] text-xl leading-none mt-1">•</span>
              <span>
                درخواست گزار کا آزاد جموں و کشمیر کا مستقل رہائشی ہونا لازمی ہے۔
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-[#8a8435] text-xl leading-none mt-1">•</span>
              <span>سال 2024-25 میں ان آلات کے لیے پہلے درخواست نہ دی ہو۔</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-[#8a8435] text-xl leading-none mt-1">•</span>
              <span>
                سوشل ویلفیئر کا معذوری سرٹیفکیٹ لازمی ہے۔ (یا 20 دن میں بنوائیں)۔
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-[#8a8435] text-xl leading-none mt-1">•</span>
              <span>
                قومی شناختی کارڈ یا فارم &quot;ب&quot; منسلک کرنا ضروری ہے۔
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-[#8a8435] text-xl leading-none mt-1">•</span>
              <span>درخواستیں اشتہار کے ایک ماہ کے اندر جمع کروانی ہوں گی۔</span>
            </li>
          </ul>
        </section>
      </main>

      {/* Modal Prompt when clicking any Resource Card */}
      {selectedResource && (
        <div
          onClick={() => setSelectedResource(null)}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border-2 border-[#2d5f3e] text-center relative"
          >
            <button
              type="button"
              onClick={() => setSelectedResource(null)}
              className="absolute top-4 left-4 p-2 rounded-full text-gray-500 hover:bg-gray-100 transition"
              aria-label="بند کریں"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-16 h-16 rounded-2xl bg-[#eaf5ee] border border-[#cfe8d6] flex items-center justify-center mx-auto mb-4">
              <ResourceIcon
                type={selectedResource.resource_type}
                className="w-10 h-10 text-[#2d5f3e]"
              />
            </div>

            <h3 className="text-2xl font-bold text-[#1e462b] nastaliq-heading mb-2">
              {selectedResource.resource_name}
            </h3>

            <p className="text-gray-700 text-base mb-6 leading-relaxed">
              اس سہولت کے حصول یا درخواست جمع کروانے کے لیے براہ کرم اپنے اکاؤنٹ میں لاگ ان کریں یا نیا اکاؤنٹ بنائیں۔
            </p>

            <div className="space-y-3">
              <button
                type="button"
                onClick={() => router.push("/login")}
                className="w-full bg-[#2d5f3e] hover:bg-[#1e462b] text-white font-bold py-3.5 px-6 rounded-2xl text-lg shadow-md transition flex items-center justify-center gap-2"
              >
                <LogIn className="w-5 h-5" />
                <span>لاگ ان کریں (Login)</span>
              </button>

              <button
                type="button"
                onClick={() => router.push("/signup")}
                className="w-full bg-[#f1f9f4] hover:bg-[#e1f2e7] text-[#1e462b] border-2 border-[#2d5f3e] font-bold py-3.5 px-6 rounded-2xl text-lg transition flex items-center justify-center gap-2"
              >
                <UserPlus className="w-5 h-5 text-[#2d5f3e]" />
                <span>نیا اکاؤنٹ بنائیں (Sign Up)</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

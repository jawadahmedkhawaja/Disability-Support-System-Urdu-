"use client";

import React, { useState } from "react";
import Link from "next/link";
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
];

export function PublicLandingPage() {
  const router = useRouter();
  const [selectedResource, setSelectedResource] =
    useState<PublicResourceItem | null>(null);

  return (
    <div className="min-h-screen bg-[#f4f8f5] pb-16">
      {/* Official Green Banner matching ui.jpeg */}
      <header className="bg-gradient-to-b from-[#1e462b] via-[#265335] to-[#2d5f3e] text-white border-b-[6px] border-[#c8c653] shadow-lg">
        <div className="max-w-4xl mx-auto flex justify-end px-4 pt-4">
          <ThemeToggle variant="header" />
        </div>
        <div className="max-w-4xl mx-auto text-center pb-8 pt-2 px-4">
          <div className="flex justify-center mb-3">
            <div className="w-20 h-20 rounded-full bg-white p-2.5 shadow-lg border-4 border-[#c8c653] flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/disability-support-icon.png"
                alt="معذور افراد کی معاونت کا نشان"
                className="w-full h-full object-contain"
              />
            </div>
          </div>

          <p className="text-xl sm:text-2xl font-bold nastaliq-heading text-[#fcfbe9] mb-1">
            حکومت آزاد جموں و کشمیر
          </p>

          <h1 className="text-3xl sm:text-5xl font-bold mb-4 nastaliq-heading leading-tight">
            محکمہ سماجی بہبود و ترقی خواتین
          </h1>

          <div className="inline-block bg-white text-[#1e462b] rounded-full px-8 sm:px-10 py-2 shadow-md mb-3">
            <span className="text-lg sm:text-2xl font-bold nastaliq-heading">
              معذور افراد کے لیے معاون آلات کی فراہمی
            </span>
          </div>

          <p className="text-sm sm:text-base text-emerald-100 mt-1">
            (صرف آزاد جموں و کشمیر کے تمام اضلاع کے لیے)
          </p>
        </div>
      </header>

      {/* Main Content Container modeled after ui.jpeg */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 mt-6 space-y-6">
        {/* Introductory Text from ui.jpeg */}
        <p className="text-center text-gray-800 text-lg sm:text-2xl font-bold leading-relaxed px-2">
          محکمہ سماجی بہبود کی جانب سے آزاد جموں و کشمیر کے معذور افراد کے لیے مفت معاون آلات کے لیے درخواستیں مطلوب ہیں۔
        </p>

        {/* Mint-Green Available Resources Box matching ui.jpeg */}
        <section className="bg-[#eaf5ee] border border-[#cfe8d6] rounded-3xl p-5 sm:p-8 shadow-sm">
          <div className="text-center mb-6">
            <div className="inline-flex items-center gap-2 border-b-2 border-[#b5dcc0] pb-2 px-6">
              <span className="text-2xl text-gray-800">♿</span>
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 nastaliq-heading">
                دستیاب سامان
              </h2>
            </div>
          </div>

          {/* 2-Column Resource Cards Grid matching ui.jpeg */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {PUBLIC_RESOURCES.map((item) => (
              <button
                key={item.resource_id}
                type="button"
                onClick={() => setSelectedResource(item)}
                className="bg-white hover:bg-[#f8fcf9] rounded-2xl p-6 shadow-sm hover:shadow-md border border-white hover:border-[#2d5f3e] transition-all flex flex-col items-center justify-center text-center gap-3 cursor-pointer group"
              >
                <div className="w-12 h-12 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <ResourceIcon
                    type={item.resource_type}
                    className="w-10 h-10 text-[#338a4e]"
                  />
                </div>
                <span className="text-xl sm:text-2xl font-bold text-gray-800 group-hover:text-[#1e462b] nastaliq-heading">
                  {item.resource_name}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Cream/Yellow Eligibility Terms Box matching ui.jpeg */}
        <section className="bg-[#fcfbe9] border-r-[6px] border-[#c8c653] rounded-2xl p-6 sm:p-8 shadow-sm">
          <div className="flex items-center gap-2.5 mb-4">
            <span className="text-[#6d6523] font-bold text-xl">☰</span>
            <h3 className="text-2xl sm:text-3xl font-bold text-gray-800 nastaliq-heading">
              اہم شرائط اور اہلیت
            </h3>
          </div>

          <ul className="space-y-3 text-gray-800 text-base sm:text-xl pr-2">
            <li className="flex items-start gap-3">
              <span className="text-[#8a8435] text-2xl leading-none mt-1">•</span>
              <span>
                درخواست گزار کا آزاد جموں و کشمیر کا مستقل رہائشی ہونا لازمی ہے۔
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-[#8a8435] text-2xl leading-none mt-1">•</span>
              <span>سال 2024-25 میں ان آلات کے لیے پہلے درخواست نہ دی ہو۔</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-[#8a8435] text-2xl leading-none mt-1">•</span>
              <span>
                سوشل ویلفیئر کا معذوری سرٹیفکیٹ لازمی ہے۔ (یا 20 دن میں بنوائیں)۔
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-[#8a8435] text-2xl leading-none mt-1">•</span>
              <span>
                قومی شناختی کارڈ یا فارم &quot;ب&quot; منسلک کرنا ضروری ہے۔
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-[#8a8435] text-2xl leading-none mt-1">•</span>
              <span>درخواستیں اشتہار کے ایک ماہ کے اندر جمع کروانی ہوں گی۔</span>
            </li>
          </ul>
        </section>

        {/* Bottom Two Action Buttons: Login and Signup */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <Link
            href="/login"
            className="w-full bg-[#2d5f3e] hover:bg-[#1e462b] text-white font-bold py-4 px-6 rounded-2xl text-xl shadow-md hover:shadow-lg transition flex items-center justify-center gap-2.5 text-center"
          >
            <LogIn className="w-6 h-6" />
            <span>لاگ ان کریں (Login)</span>
          </Link>

          <Link
            href="/signup"
            className="w-full bg-white hover:bg-[#f1f9f4] text-[#1e462b] border-2 border-[#2d5f3e] font-bold py-4 px-6 rounded-2xl text-xl shadow-md hover:shadow-lg transition flex items-center justify-center gap-2.5 text-center"
          >
            <UserPlus className="w-6 h-6 text-[#2d5f3e]" />
            <span>سائن اپ / نیا اکاؤنٹ بنائیں (Sign Up)</span>
          </Link>
        </div>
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

            <p className="text-gray-700 text-base sm:text-lg mb-6 leading-relaxed">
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

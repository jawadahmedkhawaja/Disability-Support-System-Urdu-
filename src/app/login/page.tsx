"use client";

import React, { useState } from "react";
import { useRouter as useNextRouter } from "next/navigation";
import { AjkHeader } from "@/components/AjkHeader";
import {
  LogIn,
  UserPlus,
  HeartHandshake,
  Accessibility,
  Lock,
  User,
  Phone,
  BadgeCheck,
} from "lucide-react";

export default function LoginPage() {
  const router = useNextRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Login fields — strictly empty by default!
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  // Register fields
  const [regUsername, setRegUsername] = useState("");
  const [name, setName] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<"beneficiary" | "donor">("beneficiary");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "یوزر نیم یا پاس ورڈ غلط ہے۔");
        setLoading(false);
        return;
      }

      if (data.user.role === "admin") {
        router.push("/admin");
      } else if (data.user.role === "donor") {
        router.push("/donate");
      } else {
        router.push("/beneficiary");
      }
      router.refresh();
    } catch {
      setError("سرور سے رابطہ نہیں ہو سکا۔");
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: regUsername,
          name,
          password: regPassword,
          phone_number: phone,
          role,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "رجسٹریشن میں خرابی پیش آئی۔");
        setLoading(false);
        return;
      }

      if (data.user.role === "donor") {
        router.push("/donate");
      } else {
        router.push("/beneficiary");
      }
      router.refresh();
    } catch {
      setError("رجسٹریشن کے دوران خرابی پیش آئی۔");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#eef5f0] to-white pb-20">
      <AjkHeader user={null} />

      <main className="max-w-6xl mx-auto px-4 sm:px-8 mt-10 space-y-8">
        <div className="bg-white/90 backdrop-blur rounded-2xl border border-[#cfe8d6] px-6 py-4 shadow-sm text-center">
          <p className="text-gray-800 text-lg sm:text-xl font-medium">
            محکمہ سماجی بہبود حکومت آزاد جموں و کشمیر کی جانب سے معذور افراد کے لیے مفت معاون آلات اور عطیات کے پورٹل میں خوش آمدید۔
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Right Column (7 cols): Attractive Username & Password Login / Signup Card */}
          <div className="lg:col-span-7 bg-white rounded-3xl shadow-xl border border-[#cfe8d6] overflow-hidden">
            {/* Top Mode Tabs */}
            <div className="grid grid-cols-2 bg-[#f1f9f4] p-2 border-b border-[#cfe8d6]">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError("");
                }}
                className={`py-3.5 rounded-2xl font-bold text-base flex items-center justify-center gap-2 transition-all ${
                  mode === "login"
                    ? "bg-[#2d5f3e] text-white shadow-md"
                    : "text-gray-700 hover:text-[#2d5f3e]"
                }`}
              >
                <LogIn className="w-5 h-5" />
                <span>لاگ ان کریں</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setError("");
                }}
                className={`py-3.5 rounded-2xl font-bold text-base flex items-center justify-center gap-2 transition-all ${
                  mode === "register"
                    ? "bg-[#2d5f3e] text-white shadow-md"
                    : "text-gray-700 hover:text-[#2d5f3e]"
                }`}
              >
                <UserPlus className="w-5 h-5" />
                <span>نیا اکاؤنٹ بنائیں</span>
              </button>
            </div>

            <div className="p-6 sm:p-9">
              {error && (
                <div className="mb-6 p-4 rounded-2xl bg-red-50 border-r-4 border-red-600 text-red-800 text-sm font-bold">
                  {error}
                </div>
              )}

              {mode === "login" ? (
                <form onSubmit={handleLogin} className="space-y-6" autoComplete="off">
                  <div className="text-center mb-2">
                    <h2 className="text-2xl font-bold text-[#1e462b] nastaliq-heading">
                      اپنے یوزر نیم اور پاس ورڈ سے لاگ ان کریں
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                      مستحق فرد، عطیہ دہندہ یا ایڈمنسٹریٹر اپنا یوزر نیم اور پاس ورڈ درج کریں
                    </p>
                  </div>

                  <div>
                    <label className="block text-base font-bold text-gray-800 mb-2">
                      یوزر نیم (Username):
                    </label>
                    <div className="relative">
                      <User className="w-5 h-5 text-[#338a4e] absolute right-4 top-3.5" />
                      <input
                        type="text"
                        required
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="اپنا یوزر نیم درج کریں"
                        className="w-full bg-[#f8fbf9] rounded-2xl border-2 border-[#cfe8d6] pr-12 pl-4 py-3 text-base focus:bg-white focus:border-[#2d5f3e] focus:outline-none transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-base font-bold text-gray-800 mb-2">
                      پاس ورڈ (Password):
                    </label>
                    <div className="relative">
                      <Lock className="w-5 h-5 text-[#338a4e] absolute right-4 top-3.5" />
                      <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="اپنا پاس ورڈ درج کریں"
                        className="w-full bg-[#f8fbf9] rounded-2xl border-2 border-[#cfe8d6] pr-12 pl-4 py-3 text-base focus:bg-white focus:border-[#2d5f3e] focus:outline-none transition"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-gradient-to-l from-[#1e462b] to-[#2d5f3e] hover:brightness-110 text-white font-bold py-4 rounded-2xl text-lg shadow-lg transition"
                  >
                    {loading ? "لاگ ان ہو رہا ہے..." : "ڈیش بورڈ میں داخل ہوں"}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleRegister} className="space-y-5">
                  <div>
                    <label className="block text-base font-bold text-gray-800 mb-2.5">
                      اکاؤنٹ کی قسم منتخب کریں:
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <button
                        type="button"
                        onClick={() => setRole("beneficiary")}
                        className={`p-4 rounded-2xl border-2 text-right flex items-center gap-3.5 transition ${
                          role === "beneficiary"
                            ? "bg-[#f1f9f4] text-[#1e462b] border-[#2d5f3e] shadow-sm"
                            : "bg-white text-gray-700 border-gray-200 hover:border-[#cfe8d6]"
                        }`}
                      >
                        <div className="w-11 h-11 rounded-xl bg-[#2d5f3e] text-white flex items-center justify-center shrink-0">
                          <Accessibility className="w-6 h-6" />
                        </div>
                        <div>
                          <p className="font-bold text-base">مستحق فرد</p>
                          <p className="text-xs text-gray-600">معاون آلات کے حصول کے لیے</p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setRole("donor")}
                        className={`p-4 rounded-2xl border-2 text-right flex items-center gap-3.5 transition ${
                          role === "donor"
                            ? "bg-[#fcfbe9] text-[#1e462b] border-[#d4c34a] shadow-sm"
                            : "bg-white text-gray-700 border-gray-200 hover:border-[#d4c34a]"
                        }`}
                      >
                        <div className="w-11 h-11 rounded-xl bg-[#2d5f3e] text-white flex items-center justify-center shrink-0">
                          <HeartHandshake className="w-6 h-6" />
                        </div>
                        <div>
                          <p className="font-bold text-base">عطیہ دہندہ</p>
                          <p className="text-xs text-gray-600">نقد یا سامان عطیہ کرنے کے لیے</p>
                        </div>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-gray-800 mb-1.5">
                        یوزر نیم (Username):
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-[#338a4e] absolute right-3.5 top-3.5" />
                        <input
                          type="text"
                          required
                          value={regUsername}
                          onChange={(e) => setRegUsername(e.target.value)}
                          placeholder="مثال: ahmed_ajk"
                          className="w-full bg-[#f8fbf9] rounded-xl border-2 border-[#cfe8d6] pr-10 pl-3 py-2.5 text-sm focus:bg-white focus:border-[#2d5f3e] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-gray-800 mb-1.5">
                        مکمل نام:
                      </label>
                      <div className="relative">
                        <BadgeCheck className="w-4 h-4 text-[#338a4e] absolute right-3.5 top-3.5" />
                        <input
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="اپنا پورا نام درج کریں"
                          className="w-full bg-[#f8fbf9] rounded-xl border-2 border-[#cfe8d6] pr-10 pl-3 py-2.5 text-sm focus:bg-white focus:border-[#2d5f3e] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-gray-800 mb-1.5">
                        موبائل نمبر (SMS الرٹس کے لیے):
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-[#338a4e] absolute right-3.5 top-3.5" />
                        <input
                          type="text"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="0300-1234567"
                          className="w-full bg-[#f8fbf9] rounded-xl border-2 border-[#cfe8d6] pr-10 pl-3 py-2.5 text-sm focus:bg-white focus:border-[#2d5f3e] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-gray-800 mb-1.5">
                        پاس ورڈ (کم از کم 6 حروف):
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-[#338a4e] absolute right-3.5 top-3.5" />
                        <input
                          type="password"
                          required
                          value={regPassword}
                          onChange={(e) => setRegPassword(e.target.value)}
                          placeholder="••••••"
                          className="w-full bg-[#f8fbf9] rounded-xl border-2 border-[#cfe8d6] pr-10 pl-3 py-2.5 text-sm focus:bg-white focus:border-[#2d5f3e] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-gradient-to-l from-[#1e462b] to-[#2d5f3e] hover:brightness-110 text-white font-bold py-4 rounded-2xl text-lg shadow-lg transition"
                  >
                    {loading ? "اکاؤنٹ بنایا جا رہا ہے..." : "اکاؤنٹ رجسٹر کریں"}
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Left Column (5 cols): اہم شرائط اور اہلیت + Want to Donate Card */}
          <div className="lg:col-span-5 space-y-6">
            {/* Exact Eligibility Box styled after ui.jpeg */}
            <section className="bg-[#fcfbe9] border-r-[6px] border-[#d4c34a] rounded-3xl p-6 sm:p-7 shadow-md">
              <div className="flex items-center gap-2.5 mb-4 border-b border-[#d4c34a]/40 pb-3">
                <span className="text-[#6d6523] font-bold text-xl">☰</span>
                <h3 className="text-2xl font-bold text-gray-800 nastaliq-heading">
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

            {/* Want to Donate Callout Card */}
            <section className="bg-gradient-to-br from-[#f1f9f4] to-[#e3f3e8] border border-[#cfe8d6] rounded-3xl p-6 sm:p-7 shadow-md">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-11 h-11 rounded-2xl bg-[#2d5f3e] text-white flex items-center justify-center">
                  <HeartHandshake className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-[#1e462b] nastaliq-heading">
                  کیا آپ معذور افراد کے لیے عطیہ دینا چاہتے ہیں؟
                </h3>
              </div>
              <p className="text-gray-700 text-sm mb-5 leading-relaxed">
                مخیر حضرات نقد رقم یا معاون آلات (وہیل چیئر، ٹرائی سائیکل، سلائی مشین وغیرہ) عطیہ کر سکتے ہیں اور اپنے عطیے کی تقسیم کا مکمل ریکارڈ دیکھ سکتے ہیں۔
              </p>
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setRole("donor");
                }}
                className="w-full bg-white text-[#2d5f3e] border-2 border-[#2d5f3e] hover:bg-[#2d5f3e] hover:text-white font-bold py-3 rounded-2xl text-sm shadow-sm transition"
              >
                بطور عطیہ دہندہ اکاؤنٹ بنائیں
              </button>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}

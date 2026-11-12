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
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
} from "lucide-react";

type FieldErrors = {
  username?: string;
  password?: string;
  regUsername?: string;
  name?: string;
  phone?: string;
  regPassword?: string;
  confirmPassword?: string;
};

export default function LoginPage() {
  const router = useNextRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(false);

  // Password visibility toggles
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegPassword, setShowRegPassword] = useState(false);

  // Login fields — strictly empty by default!
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  // Register fields
  const [regUsername, setRegUsername] = useState("");
  const [name, setName] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<"beneficiary" | "donor">("beneficiary");

  // Validation helpers
  const validateLoginUsername = (val: string): string | undefined => {
    const trimmed = val.trim();
    if (!trimmed) {
      return "براہ کرم اپنا یوزر نیم درج کریں۔";
    }
    if (trimmed.length < 3) {
      return "یوزر نیم کم از کم 3 حروف پر مشتمل ہونا چاہیے۔";
    }
    if (trimmed.length > 50) {
      return "یوزر نیم 50 حروف سے زیادہ نہیں ہو سکتا۔";
    }
    if (!/^[a-zA-Z0-9_.-]+(@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})?$/.test(trimmed)) {
      return "یوزر نیم میں صرف انگریزی حروف، نمبرز یا انڈرسکور (_) استعمال کریں (خالی جگہ نہیں)۔";
    }
    return undefined;
  };

  const validateLoginPassword = (val: string): string | undefined => {
    if (!val) {
      return "براہ کرم اپنا پاس ورڈ درج کریں۔";
    }
    if (val.length < 6) {
      return "پاس ورڈ کم از کم 6 حروف پر مشتمل ہونا چاہیے۔";
    }
    if (val.length > 64) {
      return "پاس ورڈ 64 حروف سے زیادہ نہیں ہو سکتا۔";
    }
    return undefined;
  };

  const validateRegUsername = (val: string): string | undefined => {
    const trimmed = val.trim();
    if (!trimmed) {
      return "براہ کرم یوزر نیم درج کریں۔";
    }
    if (trimmed.length < 3 || trimmed.length > 25) {
      return "یوزر نیم 3 سے 25 حروف کے درمیان ہونا چاہیے۔";
    }
    if (!/^[a-zA-Z]/.test(trimmed)) {
      return "یوزر نیم کا پہلا حرف انگریزی (a-z) ہونا لازمی ہے۔";
    }
    if (!/^[a-zA-Z][a-zA-Z0-9_]*$/.test(trimmed)) {
      return "یوزر نیم میں صرف انگریزی حروف، نمبرز اور انڈرسکور (_) کی اجازت ہے (خالی جگہ نہیں)۔";
    }
    return undefined;
  };

  const validateFullName = (val: string): string | undefined => {
    const trimmed = val.trim();
    if (!trimmed) {
      return "براہ کرم اپنا مکمل نام درج کریں۔";
    }
    if (trimmed.length < 3) {
      return "مکمل نام کم از کم 3 حروف پر مشتمل ہونا چاہیے۔";
    }
    if (trimmed.length > 60) {
      return "مکمل نام 60 حروف سے زیادہ نہیں ہو سکتا۔";
    }
    if (!/^[\u0600-\u06FFa-zA-Z\s.()-]+$/.test(trimmed)) {
      return "نام میں صرف اردو یا انگریزی حروف درج کریں (نمبرز یا خصوصی علامات کی اجازت نہیں)۔";
    }
    return undefined;
  };

  const validatePhone = (val: string): string | undefined => {
    const trimmed = val.trim();
    if (!trimmed) {
      return "براہ کرم اپنا موبائل نمبر درج کریں۔";
    }
    const digitsOnly = trimmed.replace(/[\s-]/g, "");
    if (!/^03\d{9}$/.test(digitsOnly)) {
      return "درست موبائل نمبر درج کریں جو 03 سے شروع ہو اور 11 ہندسوں پر مشتمل ہو (مثال: 0300-1234567)۔";
    }
    return undefined;
  };

  const validateRegPassword = (val: string): string | undefined => {
    if (!val) {
      return "براہ کرم پاس ورڈ درج کریں۔";
    }
    if (val.length < 6) {
      return "پاس ورڈ کم از کم 6 حروف پر مشتمل ہونا چاہیے۔";
    }
    if (val.length > 64) {
      return "پاس ورڈ 64 حروف سے زیادہ نہیں ہو سکتا۔";
    }
    if (!/(?=.*[A-Za-z])(?=.*\d)/.test(val)) {
      return "پاس ورڈ میں کم از کم ایک انگریزی حرف اور ایک نمبر شامل ہونا لازمی ہے۔";
    }
    return undefined;
  };

  const validateConfirmPassword = (val: string, pass: string): string | undefined => {
    if (!val) {
      return "براہ کرم پاس ورڈ کی تصدیق کے لیے دوبارہ درج کریں۔";
    }
    if (val !== pass) {
      return "دونوں پاس ورڈ ایک جیسے نہیں ہیں۔ براہ کرم یکساں پاس ورڈ درج کریں۔";
    }
    return undefined;
  };

  // Format phone number as 03XX-XXXXXXX while typing
  const handlePhoneChange = (raw: string) => {
    const cleaned = raw.replace(/[^\d-]/g, "");
    const digits = cleaned.replace(/-/g, "").slice(0, 11);
    let formatted = digits;
    if (digits.length > 4) {
      formatted = `${digits.slice(0, 4)}-${digits.slice(4)}`;
    }
    setPhone(formatted);
    if (touched.phone) {
      setFieldErrors((prev) => ({ ...prev, phone: validatePhone(formatted) }));
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const usernameErr = validateLoginUsername(username);
    const passwordErr = validateLoginPassword(password);

    setTouched({ username: true, password: true });
    setFieldErrors({ username: usernameErr, password: passwordErr });

    if (usernameErr || passwordErr) {
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.field) {
          setFieldErrors((prev) => ({ ...prev, [data.field]: data.error }));
        }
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

    const regUsernameErr = validateRegUsername(regUsername);
    const nameErr = validateFullName(name);
    const phoneErr = validatePhone(phone);
    const regPasswordErr = validateRegPassword(regPassword);
    const confirmPasswordErr = validateConfirmPassword(confirmPassword, regPassword);

    setTouched({
      regUsername: true,
      name: true,
      phone: true,
      regPassword: true,
      confirmPassword: true,
    });
    setFieldErrors({
      regUsername: regUsernameErr,
      name: nameErr,
      phone: phoneErr,
      regPassword: regPasswordErr,
      confirmPassword: confirmPasswordErr,
    });

    if (regUsernameErr || nameErr || phoneErr || regPasswordErr || confirmPasswordErr) {
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: regUsername.trim(),
          name: name.trim(),
          password: regPassword,
          phone_number: phone.trim(),
          role,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.field) {
          setFieldErrors((prev) => ({ ...prev, [data.field]: data.error }));
        }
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

  const switchMode = (newMode: "login" | "register") => {
    setMode(newMode);
    setError("");
    setFieldErrors({});
    setTouched({});
  };

  const getInputBorderClass = (fieldName: keyof FieldErrors, val: string) => {
    if (touched[fieldName] && fieldErrors[fieldName]) {
      return "border-red-500 bg-red-50/40 focus:border-red-600 focus:bg-white";
    }
    if (touched[fieldName] && !fieldErrors[fieldName] && val.trim().length > 0) {
      return "border-[#2d5f3e] bg-[#f4fbf7] focus:border-[#1e462b] focus:bg-white";
    }
    return "border-[#cfe8d6] bg-[#f8fbf9] focus:border-[#2d5f3e] focus:bg-white";
  };

  // Password requirement indicators for signup
  const passHasMinLen = regPassword.length >= 6;
  const passHasLetter = /[A-Za-z]/.test(regPassword);
  const passHasNumber = /\d/.test(regPassword);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#eef5f0] to-white pb-20">
      <AjkHeader user={null} />

      <main className="max-w-6xl mx-auto px-4 sm:px-8 mt-10 space-y-8">
        <div className="bg-white/90 backdrop-blur rounded-2xl border border-[#cfe8d6] px-6 py-4 shadow-sm flex flex-col sm:flex-row items-center justify-center gap-4 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#f1f9f4] border border-[#cfe8d6] p-2 shrink-0 flex items-center justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/disability-support-icon.png"
              alt="معاونت آئیکن"
              className="w-full h-full object-contain"
            />
          </div>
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
                onClick={() => switchMode("login")}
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
                onClick={() => switchMode("register")}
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
                <div className="mb-6 p-4 rounded-2xl bg-red-50 border-r-4 border-red-600 text-red-800 text-sm font-bold flex items-center gap-2.5">
                  <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {mode === "login" ? (
                <form
                  onSubmit={handleLogin}
                  noValidate
                  className="space-y-6"
                  autoComplete="off"
                >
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
                      یوزر نیم (Username): <span className="text-red-600">*</span>
                    </label>
                    <div className="relative">
                      <User className="w-5 h-5 text-[#338a4e] absolute right-4 top-3.5" />
                      <input
                        type="text"
                        required
                        maxLength={50}
                        value={username}
                        onChange={(e) => {
                          const val = e.target.value;
                          setUsername(val);
                          if (touched.username) {
                            setFieldErrors((prev) => ({
                              ...prev,
                              username: validateLoginUsername(val),
                            }));
                          }
                        }}
                        onBlur={() => {
                          setTouched((prev) => ({ ...prev, username: true }));
                          setFieldErrors((prev) => ({
                            ...prev,
                            username: validateLoginUsername(username),
                          }));
                        }}
                        placeholder="اپنا یوزر نیم درج کریں (کم از کم 3 حروف)"
                        className={`w-full rounded-2xl border-2 pr-12 pl-10 py-3 text-base focus:outline-none transition ${getInputBorderClass(
                          "username",
                          username
                        )}`}
                      />
                      {touched.username && !fieldErrors.username && username.trim() && (
                        <CheckCircle2 className="w-5 h-5 text-[#2d5f3e] absolute left-3.5 top-3.5" />
                      )}
                    </div>
                    {touched.username && fieldErrors.username && (
                      <p className="mt-1.5 text-xs font-bold text-red-600 flex items-center gap-1.5">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{fieldErrors.username}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-base font-bold text-gray-800 mb-2">
                      پاس ورڈ (Password): <span className="text-red-600">*</span>
                    </label>
                    <div className="relative">
                      <Lock className="w-5 h-5 text-[#338a4e] absolute right-4 top-3.5" />
                      <input
                        type={showLoginPassword ? "text" : "password"}
                        required
                        maxLength={64}
                        value={password}
                        onChange={(e) => {
                          const val = e.target.value;
                          setPassword(val);
                          if (touched.password) {
                            setFieldErrors((prev) => ({
                              ...prev,
                              password: validateLoginPassword(val),
                            }));
                          }
                        }}
                        onBlur={() => {
                          setTouched((prev) => ({ ...prev, password: true }));
                          setFieldErrors((prev) => ({
                            ...prev,
                            password: validateLoginPassword(password),
                          }));
                        }}
                        placeholder="اپنا پاس ورڈ درج کریں (کم از کم 6 حروف)"
                        className={`w-full rounded-2xl border-2 pr-12 pl-12 py-3 text-base focus:outline-none transition ${getInputBorderClass(
                          "password",
                          password
                        )}`}
                      />
                      <button
                        type="button"
                        tabIndex={-1}
                        onClick={() => setShowLoginPassword((prev) => !prev)}
                        className="absolute left-3.5 top-3.5 text-gray-500 hover:text-[#2d5f3e] transition"
                        title={showLoginPassword ? "پاس ورڈ چھپائیں" : "پاس ورڈ دیکھیں"}
                      >
                        {showLoginPassword ? (
                          <EyeOff className="w-5 h-5" />
                        ) : (
                          <Eye className="w-5 h-5" />
                        )}
                      </button>
                    </div>
                    {touched.password && fieldErrors.password && (
                      <p className="mt-1.5 text-xs font-bold text-red-600 flex items-center gap-1.5">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{fieldErrors.password}</span>
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-gradient-to-l from-[#1e462b] to-[#2d5f3e] hover:brightness-110 disabled:opacity-60 text-white font-bold py-4 rounded-2xl text-lg shadow-lg transition"
                  >
                    {loading ? "لاگ ان ہو رہا ہے..." : "ڈیش بورڈ میں داخل ہوں"}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleRegister} noValidate className="space-y-5">
                  <div>
                    <label className="block text-base font-bold text-gray-800 mb-2.5">
                      اکاؤنٹ کی قسم منتخب کریں: <span className="text-red-600">*</span>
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
                        یوزر نیم (Username): <span className="text-red-600">*</span>
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-[#338a4e] absolute right-3.5 top-3.5" />
                        <input
                          type="text"
                          required
                          maxLength={25}
                          value={regUsername}
                          onChange={(e) => {
                            const val = e.target.value;
                            setRegUsername(val);
                            if (touched.regUsername) {
                              setFieldErrors((prev) => ({
                                ...prev,
                                regUsername: validateRegUsername(val),
                              }));
                            }
                          }}
                          onBlur={() => {
                            setTouched((prev) => ({ ...prev, regUsername: true }));
                            setFieldErrors((prev) => ({
                              ...prev,
                              regUsername: validateRegUsername(regUsername),
                            }));
                          }}
                          placeholder="مثال: ahmed_ajk"
                          className={`w-full rounded-xl border-2 pr-10 pl-9 py-2.5 text-sm focus:outline-none transition ${getInputBorderClass(
                            "regUsername",
                            regUsername
                          )}`}
                        />
                        {touched.regUsername &&
                          !fieldErrors.regUsername &&
                          regUsername.trim() && (
                            <CheckCircle2 className="w-4 h-4 text-[#2d5f3e] absolute left-3 top-3.5" />
                          )}
                      </div>
                      {touched.regUsername && fieldErrors.regUsername ? (
                        <p className="mt-1 text-xs font-bold text-red-600 flex items-start gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <span>{fieldErrors.regUsername}</span>
                        </p>
                      ) : (
                        <p className="mt-1 text-[11px] text-gray-500">
                          انگریزی حرف سے شروع کریں، 3 تا 25 حروف (بغیر خالی جگہ)
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-gray-800 mb-1.5">
                        مکمل نام: <span className="text-red-600">*</span>
                      </label>
                      <div className="relative">
                        <BadgeCheck className="w-4 h-4 text-[#338a4e] absolute right-3.5 top-3.5" />
                        <input
                          type="text"
                          required
                          maxLength={60}
                          value={name}
                          onChange={(e) => {
                            const val = e.target.value;
                            setName(val);
                            if (touched.name) {
                              setFieldErrors((prev) => ({
                                ...prev,
                                name: validateFullName(val),
                              }));
                            }
                          }}
                          onBlur={() => {
                            setTouched((prev) => ({ ...prev, name: true }));
                            setFieldErrors((prev) => ({
                              ...prev,
                              name: validateFullName(name),
                            }));
                          }}
                          placeholder="اپنا پورا نام درج کریں"
                          className={`w-full rounded-xl border-2 pr-10 pl-9 py-2.5 text-sm focus:outline-none transition ${getInputBorderClass(
                            "name",
                            name
                          )}`}
                        />
                        {touched.name && !fieldErrors.name && name.trim() && (
                          <CheckCircle2 className="w-4 h-4 text-[#2d5f3e] absolute left-3 top-3.5" />
                        )}
                      </div>
                      {touched.name && fieldErrors.name ? (
                        <p className="mt-1 text-xs font-bold text-red-600 flex items-start gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <span>{fieldErrors.name}</span>
                        </p>
                      ) : (
                        <p className="mt-1 text-[11px] text-gray-500">
                          شناختی کارڈ کے مطابق اردو یا انگریزی میں نام
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-800 mb-1.5">
                      موبائل نمبر (SMS الرٹس کے لیے): <span className="text-red-600">*</span>
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-[#338a4e] absolute right-3.5 top-3.5" />
                      <input
                        type="tel"
                        required
                        maxLength={12}
                        value={phone}
                        onChange={(e) => handlePhoneChange(e.target.value)}
                        onBlur={() => {
                          setTouched((prev) => ({ ...prev, phone: true }));
                          setFieldErrors((prev) => ({
                            ...prev,
                            phone: validatePhone(phone),
                          }));
                        }}
                        placeholder="0300-1234567"
                        className={`w-full rounded-xl border-2 pr-10 pl-9 py-2.5 text-sm focus:outline-none transition ${getInputBorderClass(
                          "phone",
                          phone
                        )}`}
                      />
                      {touched.phone && !fieldErrors.phone && phone.trim() && (
                        <CheckCircle2 className="w-4 h-4 text-[#2d5f3e] absolute left-3 top-3.5" />
                      )}
                    </div>
                    {touched.phone && fieldErrors.phone ? (
                      <p className="mt-1 text-xs font-bold text-red-600 flex items-start gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>{fieldErrors.phone}</span>
                      </p>
                    ) : (
                      <p className="mt-1 text-[11px] text-gray-500">
                        11 ہندسوں کا فعال موبائل نمبر (مثال: 0300-1234567)
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-gray-800 mb-1.5">
                        پاس ورڈ (کم از کم 6 حروف): <span className="text-red-600">*</span>
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-[#338a4e] absolute right-3.5 top-3.5" />
                        <input
                          type={showRegPassword ? "text" : "password"}
                          required
                          maxLength={64}
                          value={regPassword}
                          onChange={(e) => {
                            const val = e.target.value;
                            setRegPassword(val);
                            if (touched.regPassword) {
                              setFieldErrors((prev) => ({
                                ...prev,
                                regPassword: validateRegPassword(val),
                                ...(touched.confirmPassword
                                  ? {
                                      confirmPassword: validateConfirmPassword(
                                        confirmPassword,
                                        val
                                      ),
                                    }
                                  : {}),
                              }));
                            }
                          }}
                          onBlur={() => {
                            setTouched((prev) => ({ ...prev, regPassword: true }));
                            setFieldErrors((prev) => ({
                              ...prev,
                              regPassword: validateRegPassword(regPassword),
                            }));
                          }}
                          placeholder="حروف اور نمبرز (مثال: ajk123)"
                          className={`w-full rounded-xl border-2 pr-10 pl-9 py-2.5 text-sm focus:outline-none transition ${getInputBorderClass(
                            "regPassword",
                            regPassword
                          )}`}
                        />
                        <button
                          type="button"
                          tabIndex={-1}
                          onClick={() => setShowRegPassword((prev) => !prev)}
                          className="absolute left-3 top-3 text-gray-500 hover:text-[#2d5f3e] transition"
                          title={showRegPassword ? "پاس ورڈ چھپائیں" : "پاس ورڈ دیکھیں"}
                        >
                          {showRegPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                      {touched.regPassword && fieldErrors.regPassword && (
                        <p className="mt-1 text-xs font-bold text-red-600 flex items-start gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <span>{fieldErrors.regPassword}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-gray-800 mb-1.5">
                        پاس ورڈ کی تصدیق کریں: <span className="text-red-600">*</span>
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-[#338a4e] absolute right-3.5 top-3.5" />
                        <input
                          type={showRegPassword ? "text" : "password"}
                          required
                          maxLength={64}
                          value={confirmPassword}
                          onChange={(e) => {
                            const val = e.target.value;
                            setConfirmPassword(val);
                            if (touched.confirmPassword) {
                              setFieldErrors((prev) => ({
                                ...prev,
                                confirmPassword: validateConfirmPassword(val, regPassword),
                              }));
                            }
                          }}
                          onBlur={() => {
                            setTouched((prev) => ({ ...prev, confirmPassword: true }));
                            setFieldErrors((prev) => ({
                              ...prev,
                              confirmPassword: validateConfirmPassword(
                                confirmPassword,
                                regPassword
                              ),
                            }));
                          }}
                          placeholder="پاس ورڈ دوبارہ درج کریں"
                          className={`w-full rounded-xl border-2 pr-10 pl-9 py-2.5 text-sm focus:outline-none transition ${getInputBorderClass(
                            "confirmPassword",
                            confirmPassword
                          )}`}
                        />
                        {touched.confirmPassword &&
                          !fieldErrors.confirmPassword &&
                          confirmPassword.length > 0 && (
                            <CheckCircle2 className="w-4 h-4 text-[#2d5f3e] absolute left-3 top-3.5" />
                          )}
                      </div>
                      {touched.confirmPassword && fieldErrors.confirmPassword && (
                        <p className="mt-1 text-xs font-bold text-red-600 flex items-start gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <span>{fieldErrors.confirmPassword}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Live Password Validation Checklist */}
                  <div className="bg-[#f8fbf9] border border-[#cfe8d6] rounded-xl p-3 flex flex-wrap items-center gap-4 text-xs">
                    <span className="font-bold text-gray-700">پاس ورڈ کے اصول:</span>
                    <span
                      className={`flex items-center gap-1 font-bold ${
                        passHasMinLen ? "text-[#2d5f3e]" : "text-gray-500"
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      کم از کم 6 حروف
                    </span>
                    <span
                      className={`flex items-center gap-1 font-bold ${
                        passHasLetter ? "text-[#2d5f3e]" : "text-gray-500"
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      انگریزی حرف (A-Z)
                    </span>
                    <span
                      className={`flex items-center gap-1 font-bold ${
                        passHasNumber ? "text-[#2d5f3e]" : "text-gray-500"
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      کم از کم ایک نمبر (0-9)
                    </span>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-gradient-to-l from-[#1e462b] to-[#2d5f3e] hover:brightness-110 disabled:opacity-60 text-white font-bold py-4 rounded-2xl text-lg shadow-lg transition"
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
                  switchMode("register");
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

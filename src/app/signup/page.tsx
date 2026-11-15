"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  UserPlus,
  Lock,
  Phone,
  UserCheck,
  HeartHandshake,
  Accessibility,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
} from "lucide-react";
import { ThemeToggle } from "@/components/ThemeProvider";

interface SignupErrors {
  regUsername?: string;
  name?: string;
  phone?: string;
  regPassword?: string;
  confirmPassword?: string;
}

export default function SignupPage() {
  const router = useRouter();
  const [role, setRole] = useState<"beneficiary" | "donor">("beneficiary");
  const [name, setName] = useState("");
  const [regUsername, setRegUsername] = useState("");
  const [phone, setPhone] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<SignupErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // If already logged in, redirect straight to the user's dashboard
  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.user) {
          if (data.user.role === "admin") router.replace("/admin");
          else if (data.user.role === "donor") router.replace("/donate");
          else router.replace("/beneficiary");
        }
      })
      .catch(() => {});
  }, [router]);

  const validateRegUsername = (val: string): string | undefined => {
    const trimmed = val.trim();
    if (!trimmed) return "براہ کرم یوزر نیم درج کریں۔";
    if (trimmed.length < 3 || trimmed.length > 25) {
      return "یوزر نیم 3 سے 25 حروف کے درمیان ہونا چاہیے۔";
    }
    if (!/^[a-zA-Z]/.test(trimmed)) {
      return "یوزر نیم کا پہلا حرف انگریزی (a-z) ہونا لازمی ہے۔";
    }
    if (!/^[a-zA-Z][a-zA-Z0-9_]*$/.test(trimmed)) {
      return "یوزر نیم میں صرف انگریزی حروف، نمبرز اور انڈرسکور (_) کی اجازت ہے۔";
    }
    return undefined;
  };

  const validateFullName = (val: string): string | undefined => {
    const trimmed = val.trim();
    if (!trimmed) return "براہ کرم اپنا مکمل نام درج کریں۔";
    if (trimmed.length < 3) return "مکمل نام کم از کم 3 حروف پر مشتمل ہونا چاہیے۔";
    if (trimmed.length > 60) return "مکمل نام 60 حروف سے زیادہ نہیں ہو سکتا۔";
    if (!/^[\u0600-\u06FFa-zA-Z\s.()-]+$/.test(trimmed)) {
      return "نام میں صرف اردو یا انگریزی حروف درج کریں۔";
    }
    return undefined;
  };

  const validatePhone = (val: string): string | undefined => {
    const trimmed = val.trim();
    if (!trimmed) return "براہ کرم اپنا موبائل نمبر درج کریں۔";
    const digitsOnly = trimmed.replace(/[\s-]/g, "");
    if (!/^03\d{9}$/.test(digitsOnly)) {
      return "درست موبائل نمبر درج کریں (مثال: 0300-1234567)۔";
    }
    return undefined;
  };

  const validateRegPassword = (val: string): string | undefined => {
    if (!val) return "براہ کرم پاس ورڈ درج کریں۔";
    if (val.length < 6) return "پاس ورڈ کم از کم 6 حروف پر مشتمل ہونا چاہیے۔";
    if (val.length > 64) return "پاس ورڈ 64 حروف سے زیادہ نہیں ہو سکتا۔";
    if (!/(?=.*[A-Za-z])(?=.*\d)/.test(val)) {
      return "پاس ورڈ میں کم از کم ایک انگریزی حرف اور ایک نمبر شامل ہونا لازمی ہے۔";
    }
    return undefined;
  };

  const validateConfirmPassword = (val: string, pass: string): string | undefined => {
    if (!val) return "براہ کرم پاس ورڈ دوبارہ درج کریں۔";
    if (val !== pass) return "دونوں پاس ورڈ ایک جیسے نہیں ہیں۔";
    return undefined;
  };

  const handlePhoneInput = (raw: string) => {
    const cleaned = raw.replace(/[^\d-]/g, "");
    const digits = cleaned.replace(/-/g, "").slice(0, 11);
    const formatted =
      digits.length > 4 ? `${digits.slice(0, 4)}-${digits.slice(4)}` : digits;
    setPhone(formatted);
    if (touched.phone) {
      setFieldErrors((prev) => ({
        ...prev,
        phone: validatePhone(formatted),
      }));
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const nameErr = validateFullName(name);
    const userErr = validateRegUsername(regUsername);
    const phoneErr = validatePhone(phone);
    const passErr = validateRegPassword(regPassword);
    const confErr = validateConfirmPassword(confirmPassword, regPassword);

    setTouched({
      name: true,
      regUsername: true,
      phone: true,
      regPassword: true,
      confirmPassword: true,
    });
    setFieldErrors({
      name: nameErr,
      regUsername: userErr,
      phone: phoneErr,
      regPassword: passErr,
      confirmPassword: confErr,
    });

    if (nameErr || userErr || phoneErr || passErr || confErr) return;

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

  const getInputBorderClass = (fieldName: keyof SignupErrors, val: string) => {
    if (touched[fieldName] && fieldErrors[fieldName]) {
      return "border-red-500 bg-red-50/40 focus:border-red-600 focus:bg-white";
    }
    if (touched[fieldName] && !fieldErrors[fieldName] && val.trim().length > 0) {
      return "border-[#2d5f3e] bg-[#f4fbf7] focus:border-[#1e462b] focus:bg-white";
    }
    return "border-[#cfe8d6] bg-[#f8fbf9] focus:border-[#2d5f3e] focus:bg-white";
  };

  return (
    <div className="min-h-screen bg-[#eef5f0] flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-white rounded-3xl shadow-xl border border-[#cfe8d6] p-6 sm:p-8">
        <div className="flex justify-end mb-2">
          <ThemeToggle variant="surface" />
        </div>
        <div className="text-center mb-5">
          <div className="w-16 h-16 rounded-full bg-[#f1f9f4] border-2 border-[#2d5f3e] p-2.5 flex items-center justify-center mx-auto mb-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/disability-support-icon.png"
              alt="معاونت آئیکن"
              className="w-full h-full object-contain"
            />
          </div>
          <h1 className="text-3xl font-bold text-[#1e462b] nastaliq-heading">
            نیا اکاؤنٹ بنائیں (سائن اپ)
          </h1>
        </div>

        {error && (
          <div className="mb-5 p-3.5 rounded-2xl bg-red-50 border-r-4 border-red-600 text-red-800 text-sm font-bold flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleRegister} noValidate className="space-y-4">
          <div>
            <label className="block text-base font-bold text-gray-800 mb-2">
              آپ کی حیثیت <span className="text-red-600">*</span>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole("beneficiary")}
                className={`p-3 rounded-2xl border-2 font-bold text-sm flex items-center justify-center gap-2 transition-all ${
                  role === "beneficiary"
                    ? "border-[#2d5f3e] bg-[#f1f9f4] text-[#1e462b]"
                    : "border-gray-200 text-gray-600 hover:border-gray-300"
                }`}
              >
                <Accessibility className="w-5 h-5 text-[#2d5f3e]" />
                <span>مستحق فرد</span>
              </button>
              <button
                type="button"
                onClick={() => setRole("donor")}
                className={`p-3 rounded-2xl border-2 font-bold text-sm flex items-center justify-center gap-2 transition-all ${
                  role === "donor"
                    ? "border-[#2d5f3e] bg-[#f1f9f4] text-[#1e462b]"
                    : "border-gray-200 text-gray-600 hover:border-gray-300"
                }`}
              >
                <HeartHandshake className="w-5 h-5 text-[#2d5f3e]" />
                <span>عطیہ دہندہ</span>
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-800 mb-1">
              مکمل نام <span className="text-red-600">*</span>
            </label>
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
              placeholder="مثال: احمد علی کشمیری"
              className={`w-full rounded-xl border-2 px-4 py-2.5 text-sm focus:outline-none transition ${getInputBorderClass(
                "name",
                name
              )}`}
            />
            {touched.name && fieldErrors.name && (
              <p className="mt-1 text-xs font-bold text-red-600 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{fieldErrors.name}</span>
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-sm font-bold text-gray-800 mb-1">
                یوزر نیم (Username) <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <UserCheck className="w-4 h-4 text-[#2d5f3e] absolute right-3.5 top-3" />
                <input
                  type="text"
                  required
                  dir="ltr"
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
                  placeholder="ahmad_ajk"
                  className={`w-full rounded-xl border-2 pr-9 pl-4 py-2.5 text-left text-sm focus:outline-none transition ${getInputBorderClass(
                    "regUsername",
                    regUsername
                  )}`}
                />
              </div>
              {touched.regUsername && fieldErrors.regUsername && (
                <p className="mt-1 text-xs font-bold text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{fieldErrors.regUsername}</span>
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-800 mb-1">
                موبائل نمبر <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-[#2d5f3e] absolute right-3.5 top-3" />
                <input
                  type="tel"
                  required
                  dir="ltr"
                  maxLength={12}
                  value={phone}
                  onChange={(e) => handlePhoneInput(e.target.value)}
                  onBlur={() => {
                    setTouched((prev) => ({ ...prev, phone: true }));
                    setFieldErrors((prev) => ({
                      ...prev,
                      phone: validatePhone(phone),
                    }));
                  }}
                  placeholder="0300-1234567"
                  className={`w-full rounded-xl border-2 pr-9 pl-4 py-2.5 text-left text-sm focus:outline-none transition ${getInputBorderClass(
                    "phone",
                    phone
                  )}`}
                />
              </div>
              {touched.phone && fieldErrors.phone && (
                <p className="mt-1 text-xs font-bold text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{fieldErrors.phone}</span>
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-sm font-bold text-gray-800 mb-1">
                پاس ورڈ <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#2d5f3e] absolute right-3.5 top-3" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  dir="ltr"
                  maxLength={64}
                  value={regPassword}
                  onChange={(e) => {
                    const val = e.target.value;
                    setRegPassword(val);
                    if (touched.regPassword) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        regPassword: validateRegPassword(val),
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
                  placeholder="Pass123"
                  className={`w-full rounded-xl border-2 pr-9 pl-9 py-2.5 text-left text-sm focus:outline-none transition ${getInputBorderClass(
                    "regPassword",
                    regPassword
                  )}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute left-3 top-3 text-gray-500 hover:text-[#2d5f3e]"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {touched.regPassword && fieldErrors.regPassword && (
                <p className="mt-1 text-xs font-bold text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{fieldErrors.regPassword}</span>
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-800 mb-1">
                پاس ورڈ کی تصدیق <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#2d5f3e] absolute right-3.5 top-3" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  dir="ltr"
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
                  placeholder="دوبارہ درج کریں"
                  className={`w-full rounded-xl border-2 pr-9 pl-9 py-2.5 text-left text-sm focus:outline-none transition ${getInputBorderClass(
                    "confirmPassword",
                    confirmPassword
                  )}`}
                />
                {touched.confirmPassword &&
                  !fieldErrors.confirmPassword &&
                  confirmPassword.length > 0 && (
                    <CheckCircle2 className="w-4 h-4 text-[#2d5f3e] absolute left-3 top-3" />
                  )}
              </div>
              {touched.confirmPassword && fieldErrors.confirmPassword && (
                <p className="mt-1 text-xs font-bold text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{fieldErrors.confirmPassword}</span>
                </p>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#2d5f3e] hover:bg-[#1e462b] disabled:opacity-60 text-white font-bold py-3.5 rounded-2xl text-lg shadow-lg transition flex items-center justify-center gap-2 mt-2"
          >
            <UserPlus className="w-5 h-5" />
            <span>{loading ? "اکاؤنٹ بنایا جا رہا ہے..." : "سائن اپ کریں"}</span>
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-gray-100 text-center space-y-2">
          <p className="text-base text-gray-700">
            پہلے سے اکاؤنٹ موجود ہے؟{" "}
            <Link
              href="/login"
              className="text-[#2d5f3e] font-bold hover:underline"
            >
              لاگ ان کریں
            </Link>
          </p>
          <p>
            <Link
              href="/"
              className="text-sm text-gray-500 hover:text-[#2d5f3e] hover:underline"
            >
              واپس مرکزی صفحہ پر جائیں
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

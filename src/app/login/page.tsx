"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  LogIn,
  Lock,
  UserCheck,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  ShieldCheck,
  ClipboardCheck,
} from "lucide-react";
import { ThemeToggle } from "@/components/ThemeProvider";
import { getPostAuthDestination } from "@/lib/authRedirect";

interface LoginErrors {
  username?: string;
  password?: string;
}

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedPath = searchParams.get("next");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<LoginErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // If already logged in, redirect straight to the user's dashboard
  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.user) {
          router.replace(
            getPostAuthDestination(data.user.role, requestedPath)
          );
        }
      })
      .catch(() => {});
  }, [router, requestedPath]);

  const validateUsername = (val: string): string | undefined => {
    const trimmed = val.trim();
    if (!trimmed) return "براہ کرم اپنا یوزر نیم درج کریں۔";
    if (trimmed.length < 3) return "یوزر نیم کم از کم 3 حروف پر مشتمل ہونا چاہیے۔";
    if (trimmed.length > 50) return "یوزر نیم 50 حروف سے زیادہ نہیں ہو سکتا۔";
    if (!/^[a-zA-Z0-9_.-]+(@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})?$/.test(trimmed)) {
      return "یوزر نیم میں صرف انگریزی حروف (a-z)، نمبرز (0-9) یا انڈرسکور (_) استعمال کریں۔";
    }
    return undefined;
  };

  const validatePassword = (val: string): string | undefined => {
    if (!val) return "براہ کرم اپنا پاس ورڈ درج کریں۔";
    if (val.length < 6) return "پاس ورڈ کم از کم 6 حروف پر مشتمل ہونا چاہیے۔";
    if (val.length > 64) return "پاس ورڈ 64 حروف سے زیادہ نہیں ہو سکتا۔";
    return undefined;
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const uErr = validateUsername(username);
    const pErr = validatePassword(password);
    setTouched({ username: true, password: true });
    setFieldErrors({ username: uErr, password: pErr });

    if (uErr || pErr) return;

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
        setError(data.error || "لاگ ان میں خرابی پیش آئی۔");
        setLoading(false);
        return;
      }

      router.push(getPostAuthDestination(data.user.role, requestedPath));
      router.refresh();
    } catch {
      setError("سرور سے رابطہ ممکن نہیں ہو سکا۔");
      setLoading(false);
    }
  };

  const getInputBorderClass = (fieldName: keyof LoginErrors, val: string) => {
    if (touched[fieldName] && fieldErrors[fieldName]) {
      return "border-red-500 bg-red-50/40 focus:border-red-600 focus:bg-white";
    }
    if (touched[fieldName] && !fieldErrors[fieldName] && val.trim().length > 0) {
      return "border-[#2d5f3e] bg-[#f4fbf7] focus:border-[#1e462b] focus:bg-white";
    }
    return "border-[#cfe8d6] bg-[#f8fbf9] focus:border-[#2d5f3e] focus:bg-white";
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 py-8">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-white/70 bg-white/95 shadow-2xl backdrop-blur-md lg:grid-cols-[0.85fr_1.15fr]">
        <aside className="bg-gradient-to-br from-[#163520] via-[#1e462b] to-[#2d5f3e] p-6 text-white sm:p-8 lg:flex lg:min-h-[640px] lg:flex-col lg:justify-between lg:p-10">
          <div className="flex items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/ajk-logo.png"
              alt="حکومت آزاد جموں و کشمیر لوگو"
              className="h-14 w-14 rounded-full border-2 border-[#d4c34a] bg-white p-1 object-contain"
            />
            <div>
              <p className="text-sm font-bold text-emerald-100">
                حکومت آزاد جموں و کشمیر
              </p>
              <p className="text-base font-bold nastaliq-heading">
                محکمہ سماجی بہبود
              </p>
            </div>
          </div>
          <div className="mt-7 lg:mt-0">
            <p className="text-sm font-bold tracking-wide text-[#e9df94]">
              عوامی خدمت پورٹل
            </p>
            <h2 className="mt-2 text-2xl font-bold leading-relaxed nastaliq-heading sm:text-3xl">
              معاون آلات کی درخواست کے لیے محفوظ لاگ ان
            </h2>
            <p className="mt-3 text-base leading-relaxed text-emerald-50/90">
              اپنے اکاؤنٹ میں داخل ہوں اور اپنی درخواست یا دستاویزات کا عمل جاری رکھیں۔
            </p>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 p-3">
              <ClipboardCheck className="h-5 w-5 shrink-0 text-[#e9df94]" />
              <span className="text-sm font-bold">درخواست کی محفوظ تکمیل</span>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 p-3">
              <ShieldCheck className="h-5 w-5 shrink-0 text-[#e9df94]" />
              <span className="text-sm font-bold">شناخت اور اہلیت کی تصدیق</span>
            </div>
          </div>
        </aside>
        <section className="p-6 sm:p-10">
          <div className="flex justify-end mb-2">
            <ThemeToggle variant="surface" />
          </div>
          <div className="text-center mb-5">
            <p className="mb-1 text-sm font-bold text-[#2d5f3e]">
              ضلع نیلم — آن لائن درخواستیں
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#1e462b] nastaliq-heading">
              اکاؤنٹ میں لاگ ان کریں
            </h1>
          </div>

          {getPostAuthDestination("beneficiary", requestedPath) !==
            "/beneficiary" && (
            <div className="mb-5 rounded-2xl border border-[#b8dcc6] bg-[#f1f9f4] px-4 py-3 text-center text-sm font-bold text-[#1e462b]">
              لاگ ان کے بعد منتخب معاون آلے کا درخواست فارم کھل جائے گا۔
            </div>
          )}

          {error && (
            <div className="mb-5 p-3.5 rounded-2xl bg-red-50 border-r-4 border-red-600 text-red-800 text-base font-bold flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} noValidate className="space-y-5">
          <div>
            <label className="block text-base font-bold text-gray-800 mb-1.5">
              یوزر نیم (Username) <span className="text-red-600">*</span>
            </label>
            <div className="relative">
              <UserCheck className="w-5 h-5 text-[#2d5f3e] absolute right-3.5 top-3.5" />
              <input
                type="text"
                required
                dir="ltr"
                maxLength={50}
                autoComplete="username"
                value={username}
                onChange={(e) => {
                  const val = e.target.value;
                  setUsername(val);
                  if (touched.username) {
                    setFieldErrors((prev) => ({
                      ...prev,
                      username: validateUsername(val),
                    }));
                  }
                }}
                onBlur={() => {
                  setTouched((prev) => ({ ...prev, username: true }));
                  setFieldErrors((prev) => ({
                    ...prev,
                    username: validateUsername(username),
                  }));
                }}
                placeholder="اپنا یوزر نیم درج کریں"
                className={`w-full rounded-2xl border-2 pr-11 pl-10 py-3 text-left text-base focus:outline-none transition ${getInputBorderClass(
                  "username",
                  username
                )}`}
              />
              {touched.username &&
                !fieldErrors.username &&
                username.trim().length > 0 && (
                  <CheckCircle2 className="w-5 h-5 text-[#2d5f3e] absolute left-3.5 top-3.5" />
                )}
            </div>
            {touched.username && fieldErrors.username && (
              <p className="mt-1.5 text-sm font-bold text-red-600 flex items-center gap-1">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{fieldErrors.username}</span>
              </p>
            )}
          </div>

          <div>
            <label className="block text-base font-bold text-gray-800 mb-1.5">
              پاس ورڈ (Password) <span className="text-red-600">*</span>
            </label>
            <div className="relative">
              <Lock className="w-5 h-5 text-[#2d5f3e] absolute right-3.5 top-3.5" />
              <input
                type={showPassword ? "text" : "password"}
                required
                dir="ltr"
                maxLength={64}
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  const val = e.target.value;
                  setPassword(val);
                  if (touched.password) {
                    setFieldErrors((prev) => ({
                      ...prev,
                      password: validatePassword(val),
                    }));
                  }
                }}
                onBlur={() => {
                  setTouched((prev) => ({ ...prev, password: true }));
                  setFieldErrors((prev) => ({
                    ...prev,
                    password: validatePassword(password),
                  }));
                }}
                placeholder="اپنا پاس ورڈ درج کریں"
                className={`w-full rounded-2xl border-2 pr-11 pl-11 py-3 text-left text-base focus:outline-none transition ${getInputBorderClass(
                  "password",
                  password
                )}`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute left-3.5 top-3.5 text-gray-500 hover:text-[#2d5f3e]"
                title={showPassword ? "پاس ورڈ چھپائیں" : "پاس ورڈ دیکھیں"}
              >
                {showPassword ? (
                  <EyeOff className="w-5 h-5" />
                ) : (
                  <Eye className="w-5 h-5" />
                )}
              </button>
            </div>
            {touched.password && fieldErrors.password && (
              <p className="mt-1.5 text-sm font-bold text-red-600 flex items-center gap-1">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{fieldErrors.password}</span>
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#2d5f3e] hover:bg-[#1e462b] disabled:opacity-60 text-white font-bold py-3.5 rounded-2xl text-lg shadow-lg transition flex items-center justify-center gap-2"
          >
            <LogIn className="w-5 h-5" />
            <span>{loading ? "تصدیق ہو رہی ہے..." : "لاگ ان کریں"}</span>
          </button>
          </form>

          <div className="mt-6 pt-5 border-t border-gray-100 text-center space-y-2">
          <p className="text-base text-gray-700">
            اکاؤنٹ موجود نہیں ہے؟{" "}
            <Link
              href={
                requestedPath
                  ? `/signup?next=${encodeURIComponent(requestedPath)}`
                  : "/signup"
              }
              className="text-[#2d5f3e] font-bold hover:underline"
            >
              نیا اکاؤنٹ بنائیں (سائن اپ)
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
        </section>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <LoginContent />
    </Suspense>
  );
}

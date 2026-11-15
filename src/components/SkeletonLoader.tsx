"use client";

import React from "react";

export function SkeletonBox({ className = "" }: { className?: string }) {
  return (
    <div
      className={`skeleton-shimmer rounded-2xl bg-[#dbece1] dark:bg-emerald-900/40 ${className}`}
    />
  );
}

export function HeaderSkeleton() {
  return (
    <div className="w-full">
      <header className="relative bg-gradient-to-b from-[#1b3f27] via-[#265335] to-[#2d5f3e] text-white border-b-[6px] border-[#d4c34a] shadow-xl overflow-hidden">
        {/* Top User Bar Skeleton */}
        <div className="bg-black/25 border-b border-white/15 px-4 sm:px-8 py-3">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/20 animate-pulse" />
              <div className="space-y-2">
                <div className="h-4 w-44 rounded-lg bg-white/20 animate-pulse" />
                <div className="h-3 w-28 rounded-lg bg-white/15 animate-pulse" />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="h-9 w-28 rounded-xl bg-white/20 animate-pulse" />
              <div className="h-9 w-24 rounded-xl bg-white/20 animate-pulse" />
              <div className="h-9 w-10 rounded-xl bg-white/20 animate-pulse" />
              <div className="h-9 w-24 rounded-xl bg-white/20 animate-pulse" />
            </div>
          </div>
        </div>

        {/* Official AJ&K Banner Skeleton */}
        <div className="max-w-7xl mx-auto text-center py-8 px-4 flex flex-col items-center">
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-white/25 border-4 border-[#d4c34a]/70 mb-4 animate-pulse" />
          <div className="h-7 w-56 rounded-full bg-white/20 mb-3 animate-pulse" />
          <div className="h-10 sm:h-12 w-80 sm:w-[28rem] rounded-2xl bg-white/25 mb-5 animate-pulse" />
          <div className="h-11 w-72 sm:w-96 rounded-full bg-white/90 border-2 border-[#d4c34a] mb-3 animate-pulse" />
          <div className="h-4 w-64 rounded-lg bg-white/20 mt-1 animate-pulse" />
        </div>
      </header>
    </div>
  );
}

export function BeneficiaryDashboardSkeleton() {
  return (
    <div
      className="min-h-screen bg-gradient-to-b from-[#eef5f0] to-white pb-20"
      aria-busy="true"
      aria-label="ڈیش بورڈ لوڈ ہو رہا ہے"
    >
      <HeaderSkeleton />

      <main className="max-w-7xl mx-auto px-4 sm:px-8 mt-8 space-y-8">
        {/* Intro Bar Skeleton */}
        <div className="bg-white border border-[#cfe8d6] rounded-2xl px-6 py-4 shadow-sm flex justify-center">
          <SkeletonBox className="h-6 w-full max-w-3xl" />
        </div>

        {/* Available Resources Grid Skeleton (8 items) */}
        <section className="bg-[#f1f9f4] border-2 border-[#cfe8d6] rounded-3xl p-6 sm:p-9 shadow-md">
          <div className="flex flex-col items-center mb-7 space-y-3">
            <SkeletonBox className="h-10 w-56" />
            <SkeletonBox className="h-4 w-80" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl py-6 px-5 flex flex-col items-center text-center border-2 border-white shadow-sm space-y-3"
              >
                <SkeletonBox className="w-16 h-16 rounded-2xl" />
                <SkeletonBox className="h-7 w-36" />
                <SkeletonBox className="h-6 w-28 rounded-full" />
                <SkeletonBox className="h-4 w-32" />
              </div>
            ))}
          </div>
        </section>

        {/* Verification & Eligibility 2-Column Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 bg-white border-2 border-[#cfe8d6] rounded-3xl p-6 sm:p-8 shadow-md space-y-5">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <SkeletonBox className="h-8 w-64" />
              <SkeletonBox className="h-7 w-28 rounded-full" />
            </div>
            <SkeletonBox className="h-40 w-full rounded-2xl" />
            <SkeletonBox className="h-12 w-full rounded-2xl" />
          </div>

          <div className="lg:col-span-5 bg-[#fcfbe9] border-2 border-[#d4c34a] rounded-3xl p-6 sm:p-8 shadow-md space-y-4">
            <SkeletonBox className="h-8 w-52" />
            {Array.from({ length: 5 }).map((_, i) => (
              <SkeletonBox key={i} className="h-5 w-full" />
            ))}
          </div>
        </div>

        {/* History Cards Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {Array.from({ length: 2 }).map((_, colIdx) => (
            <div
              key={colIdx}
              className="bg-white border-2 border-[#cfe8d6] rounded-3xl p-6 shadow-md space-y-4"
            >
              <SkeletonBox className="h-8 w-56" />
              {Array.from({ length: 3 }).map((__, rowIdx) => (
                <div
                  key={rowIdx}
                  className="p-4 rounded-2xl border border-gray-100 flex items-center justify-between gap-4"
                >
                  <div className="space-y-2 flex-1">
                    <SkeletonBox className="h-5 w-44" />
                    <SkeletonBox className="h-4 w-64" />
                  </div>
                  <SkeletonBox className="h-7 w-24 rounded-full" />
                </div>
              ))}
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

export function DonorDashboardSkeleton() {
  return (
    <div
      className="min-h-screen bg-gradient-to-b from-[#eef5f0] to-white pb-20"
      aria-busy="true"
      aria-label="عطیہ ڈیش بورڈ لوڈ ہو رہا ہے"
    >
      <HeaderSkeleton />

      <main className="max-w-7xl mx-auto px-4 sm:px-8 mt-8 space-y-8">
        {/* Resource Selection Grid Skeleton */}
        <section className="bg-[#f1f9f4] border-2 border-[#cfe8d6] rounded-3xl p-6 sm:p-9 shadow-md">
          <div className="flex flex-col items-center mb-7 space-y-3">
            <SkeletonBox className="h-10 w-72" />
            <SkeletonBox className="h-4 w-80" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl py-6 px-5 flex flex-col items-center text-center border-2 border-white shadow-sm space-y-3"
              >
                <SkeletonBox className="w-16 h-16 rounded-2xl" />
                <SkeletonBox className="h-7 w-40" />
                <SkeletonBox className="h-4 w-32" />
              </div>
            ))}
          </div>
        </section>

        {/* Monetary Callout Banner Skeleton */}
        <div className="bg-[#fcfbe9] border-2 border-[#d4c34a] rounded-3xl p-6 flex flex-wrap items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-4 flex-1">
            <SkeletonBox className="w-14 h-14 rounded-2xl shrink-0" />
            <div className="space-y-2 flex-1">
              <SkeletonBox className="h-6 w-64" />
              <SkeletonBox className="h-4 w-full max-w-xl" />
            </div>
          </div>
        </div>

        {/* Donations & Allocations History Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {Array.from({ length: 2 }).map((_, colIdx) => (
            <div
              key={colIdx}
              className="bg-white border-2 border-[#cfe8d6] rounded-3xl p-6 shadow-md space-y-4"
            >
              <SkeletonBox className="h-8 w-60" />
              {Array.from({ length: 3 }).map((__, rowIdx) => (
                <div
                  key={rowIdx}
                  className="p-4 rounded-2xl border border-gray-100 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <SkeletonBox className="h-6 w-40" />
                    <SkeletonBox className="h-6 w-24 rounded-full" />
                  </div>
                  <SkeletonBox className="h-4 w-full" />
                </div>
              ))}
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

export function FormPageSkeleton() {
  return (
    <div
      className="min-h-screen bg-gradient-to-b from-[#eef5f0] to-white pb-20"
      aria-busy="true"
      aria-label="فارم لوڈ ہو رہا ہے"
    >
      <HeaderSkeleton />

      <main className="max-w-4xl mx-auto px-4 sm:px-8 mt-8 space-y-6">
        {/* Back Button Skeleton */}
        <div className="flex items-center justify-between">
          <SkeletonBox className="h-10 w-56 rounded-2xl" />
        </div>

        {/* Highlight Card Skeleton */}
        <div className="bg-[#f1f9f4] border-2 border-[#2d5f3e] rounded-3xl p-6 flex flex-wrap items-center justify-between gap-4 shadow-md">
          <div className="flex items-center gap-4">
            <SkeletonBox className="w-20 h-20 rounded-2xl" />
            <div className="space-y-2">
              <SkeletonBox className="h-5 w-32 rounded-full" />
              <SkeletonBox className="h-8 w-48" />
            </div>
          </div>
          <SkeletonBox className="h-8 w-44 rounded-full" />
        </div>

        {/* Form Card Skeleton */}
        <section className="bg-white border-2 border-[#cfe8d6] rounded-3xl p-6 sm:p-8 shadow-lg space-y-6">
          <div className="border-b border-gray-100 pb-4">
            <SkeletonBox className="h-8 w-72" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-2">
              <SkeletonBox className="h-5 w-36" />
              <SkeletonBox className="h-12 w-full rounded-2xl" />
            </div>
            <div className="space-y-2">
              <SkeletonBox className="h-5 w-36" />
              <SkeletonBox className="h-12 w-full rounded-2xl" />
            </div>
          </div>

          <div className="space-y-2">
            <SkeletonBox className="h-5 w-52" />
            <SkeletonBox className="h-28 w-full rounded-2xl" />
          </div>

          <SkeletonBox className="h-14 w-full rounded-2xl" />
        </section>
      </main>
    </div>
  );
}

export function AdminDashboardSkeleton() {
  return (
    <div
      className="min-h-screen bg-gradient-to-b from-[#eef5f0] to-white pb-20"
      aria-busy="true"
      aria-label="ایڈمن ڈیش بورڈ لوڈ ہو رہا ہے"
    >
      <HeaderSkeleton />

      <main className="max-w-7xl mx-auto px-4 sm:px-8 mt-8 space-y-8">
        {/* 5 Summary Stat Cards Skeleton */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div
              key={idx}
              className="bg-white border-2 border-[#cfe8d6] rounded-2xl p-4 shadow-sm space-y-3"
            >
              <div className="flex items-center justify-between">
                <SkeletonBox className="w-10 h-10 rounded-xl" />
                <SkeletonBox className="h-7 w-12 rounded-lg" />
              </div>
              <SkeletonBox className="h-5 w-32" />
            </div>
          ))}
        </div>

        {/* Navigation Tabs Skeleton */}
        <div className="flex flex-wrap gap-3">
          {Array.from({ length: 5 }).map((_, idx) => (
            <SkeletonBox key={idx} className="h-11 w-40 rounded-2xl" />
          ))}
        </div>

        {/* Main Management Panel Skeleton */}
        <section className="bg-white border-2 border-[#cfe8d6] rounded-3xl p-6 sm:p-8 shadow-lg space-y-5">
          <div className="flex items-center justify-between border-b border-gray-100 pb-4">
            <SkeletonBox className="h-8 w-64" />
            <SkeletonBox className="h-6 w-28 rounded-full" />
          </div>

          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl border border-[#cfe8d6] bg-[#f8fbf9] flex flex-wrap items-center justify-between gap-4"
              >
                <div className="space-y-2.5 flex-1 min-w-[240px]">
                  <div className="flex items-center gap-3">
                    <SkeletonBox className="h-6 w-48" />
                    <SkeletonBox className="h-6 w-24 rounded-full" />
                  </div>
                  <SkeletonBox className="h-4 w-full max-w-xl" />
                  <SkeletonBox className="h-4 w-64" />
                </div>
                <div className="flex items-center gap-2.5">
                  <SkeletonBox className="h-10 w-28 rounded-xl" />
                  <SkeletonBox className="h-10 w-24 rounded-xl" />
                  <SkeletonBox className="h-10 w-24 rounded-xl" />
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

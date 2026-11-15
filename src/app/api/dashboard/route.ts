import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const start = Date.now();
  const user = await getCurrentUser();
  const resources = await prisma.resource.findMany({
    orderBy: { resource_id: "asc" },
  });

  if (!user) {
    return NextResponse.json({
      user: null,
      resources,
      verifications: [],
      requests: [],
      donations: [],
      issues: [],
      notifications: [],
      responseTimeMs: Date.now() - start,
    });
  }

  const notifications = await prisma.notification.findMany({
    where: { user_id: user.user_id },
    orderBy: { created_at: "desc" },
  });

  if (user.role === "admin") {
    const [verifications, requests, donations, issues] = await Promise.all([
      prisma.beneficiaryVerification.findMany({
        include: {
          beneficiary: {
            select: { user_id: true, name: true, email: true, phone_number: true, is_verified: true },
          },
          verifier: { select: { user_id: true, name: true } },
        },
        orderBy: { created_at: "desc" },
      }),
      prisma.resourceRequest.findMany({
        include: {
          beneficiary: {
            select: { user_id: true, name: true, email: true, phone_number: true, is_verified: true },
          },
          resource: true,
          reviewer: { select: { user_id: true, name: true } },
          issues: true,
        },
        orderBy: { requested_at: "desc" },
      }),
      prisma.donation.findMany({
        include: {
          donor: { select: { user_id: true, name: true, email: true, phone_number: true } },
          resource: true,
          reviewer: { select: { user_id: true, name: true } },
          issues: {
            include: {
              beneficiary: { select: { user_id: true, name: true } },
              resource: true,
            },
          },
        },
        orderBy: { donated_at: "desc" },
      }),
      prisma.resourceIssue.findMany({
        include: {
          resource: true,
          beneficiary: { select: { user_id: true, name: true, phone_number: true } },
          issuer: { select: { user_id: true, name: true } },
          return_recorder: { select: { user_id: true, name: true } },
          donation: {
            include: { donor: { select: { user_id: true, name: true } } },
          },
          request: true,
        },
        orderBy: { issued_at: "desc" },
      }),
    ]);

    return NextResponse.json({
      user,
      resources,
      verifications,
      requests,
      donations,
      issues,
      notifications,
      responseTimeMs: Date.now() - start,
    });
  }

  // For both donor and beneficiary, load their own donations too (since beneficiary can visit /donate)
  const [verifications, requests, issues, donations] = await Promise.all([
    prisma.beneficiaryVerification.findMany({
      where: { beneficiary_id: user.user_id },
      include: { verifier: { select: { user_id: true, name: true } } },
      orderBy: { created_at: "desc" },
    }),
    prisma.resourceRequest.findMany({
      where: { beneficiary_id: user.user_id },
      include: {
        resource: true,
        reviewer: { select: { user_id: true, name: true } },
        issues: true,
      },
      orderBy: { requested_at: "desc" },
    }),
    prisma.resourceIssue.findMany({
      where: { beneficiary_id: user.user_id },
      include: {
        resource: true,
        issuer: { select: { user_id: true, name: true } },
        donation: { include: { donor: { select: { name: true } } } },
      },
      orderBy: { issued_at: "desc" },
    }),
    prisma.donation.findMany({
      where: { donor_id: user.user_id },
      include: {
        resource: true,
        reviewer: { select: { user_id: true, name: true } },
        issues: {
          include: {
            beneficiary: { select: { user_id: true, name: true } },
            resource: true,
          },
        },
      },
      orderBy: { donated_at: "desc" },
    }),
  ]);

  return NextResponse.json({
    user,
    resources,
    verifications,
    requests,
    donations,
    issues,
    notifications,
    responseTimeMs: Date.now() - start,
  });
}

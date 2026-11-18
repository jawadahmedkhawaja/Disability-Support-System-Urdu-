import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import fs from "fs";
import path from "path";

const isVercelOrReadOnly =
  Boolean(process.env.VERCEL) ||
  (process.env.NODE_ENV === "production" && process.platform !== "win32");

function getDatabaseUrl(): string {
  if (!isVercelOrReadOnly) {
    return process.env.DATABASE_URL || "file:./dev.db";
  }

  const tmpDbPath = "/tmp/dev.db";
  try {
    if (!fs.existsSync(tmpDbPath)) {
      const bundledCandidates = [
        path.join(process.cwd(), "prisma", "dev.db"),
        path.join(process.cwd(), "dev.db"),
      ];
      for (const candidate of bundledCandidates) {
        if (fs.existsSync(candidate)) {
          fs.copyFileSync(candidate, tmpDbPath);
          fs.chmodSync(tmpDbPath, 0o666);
          break;
        }
      }
    }
  } catch (err) {
    console.warn("Could not copy bundled dev.db to /tmp/dev.db:", err);
  }

  return `file:${tmpDbPath}`;
}

function createMockCertificateDataUri(
  holderName: string,
  certNo: string,
  disabilityText: string,
  district: string
) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="520" viewBox="0 0 800 520">
    <rect width="800" height="520" fill="#fcfbe9" stroke="#2d5f3e" stroke-width="12" rx="16"/>
    <rect x="20" y="20" width="760" height="480" fill="none" stroke="#c5c965" stroke-width="3" rx="10"/>
    <rect x="20" y="20" width="760" height="105" fill="#2d5f3e" rx="8"/>
    <text x="400" y="58" fill="#ffffff" font-size="24" font-family="sans-serif" font-weight="bold" text-anchor="middle">حکومت آزاد جموں و کشمیر — محکمہ سماجی بہبود</text>
    <text x="400" y="98" fill="#fcfbe9" font-size="22" font-family="sans-serif" font-weight="bold" text-anchor="middle">DISABILITY CERTIFICATE / معذوری سرٹیفکیٹ</text>
    <text x="720" y="175" fill="#1e462b" font-size="20" font-family="sans-serif" font-weight="bold" text-anchor="end">سرٹیفکیٹ نمبر: ${certNo}</text>
    <text x="720" y="225" fill="#1f2937" font-size="22" font-family="sans-serif" font-weight="bold" text-anchor="end">نام سائل: ${holderName}</text>
    <text x="720" y="275" fill="#1f2937" font-size="20" font-family="sans-serif" text-anchor="end">ضلع: ${district} (آزاد جموں و کشمیر)</text>
    <text x="720" y="325" fill="#2d5f3e" font-size="20" font-family="sans-serif" font-weight="bold" text-anchor="end">معذوری کی نوعیت: ${disabilityText}</text>
    <rect x="60" y="160" width="140" height="165" fill="#f1f9f4" stroke="#2d5f3e" stroke-width="2" rx="8"/>
    <text x="130" y="245" fill="#2d5f3e" font-size="16" font-family="sans-serif" font-weight="bold" text-anchor="middle">تصدیق شدہ تصویر</text>
    <circle cx="150" cy="415" r="45" fill="none" stroke="#2d5f3e" stroke-width="3" stroke-dasharray="6,4"/>
    <text x="150" y="420" fill="#2d5f3e" font-size="14" font-family="sans-serif" font-weight="bold" text-anchor="middle">سرکاری مہر AJK</text>
    <text x="720" y="430" fill="#374151" font-size="18" font-family="sans-serif" text-anchor="end">میڈیکل بورڈ و ڈائریکٹوریٹ سماجی بہبود آزاد جموں و کشمیر</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function createMockCnicDataUri(holderName: string, cnicNo: string, address: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="480" viewBox="0 0 800 480">
    <rect width="800" height="480" fill="#f1f9f4" stroke="#338a4e" stroke-width="8" rx="20"/>
    <rect x="0" y="0" width="800" height="90" fill="#1e462b" rx="16"/>
    <text x="400" y="42" fill="#ffffff" font-size="22" font-family="sans-serif" font-weight="bold" text-anchor="middle">اسلامی جمہوریہ پاکستان — قومی شناختی کارڈ (آزاد جموں و کشمیر)</text>
    <text x="400" y="72" fill="#c5c965" font-size="16" font-family="sans-serif" text-anchor="middle">NATIONAL IDENTITY CARD — STATE OF AJ&amp;K</text>
    <rect x="60" y="130" width="150" height="180" fill="#ffffff" stroke="#2d5f3e" stroke-width="2" rx="8"/>
    <text x="135" y="225" fill="#2d5f3e" font-size="16" font-family="sans-serif" text-anchor="middle">شناختی تصویر</text>
    <text x="730" y="165" fill="#111827" font-size="22" font-family="sans-serif" font-weight="bold" text-anchor="end">نام: ${holderName}</text>
    <text x="730" y="220" fill="#2d5f3e" font-size="24" font-family="sans-serif" font-weight="bold" text-anchor="end">شناختی کارڈ نمبر: ${cnicNo}</text>
    <text x="730" y="275" fill="#374151" font-size="19" font-family="sans-serif" text-anchor="end">پتہ: ${address}</text>
    <text x="730" y="340" fill="#1e462b" font-size="18" font-family="sans-serif" font-weight="bold" text-anchor="end">خصوصی نشان: معذور فرد (Special Person Emblem)</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS "Users" (
    "user_id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "username" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "phone_number" TEXT NOT NULL,
    "is_verified" BOOLEAN NOT NULL DEFAULT false,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS "Resources" (
    "resource_id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "resource_name" TEXT NOT NULL,
    "resource_type" TEXT NOT NULL,
    "quantity_available" INTEGER NOT NULL DEFAULT 0,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS "Donations" (
    "donation_id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "donor_id" INTEGER NOT NULL,
    "donation_type" TEXT NOT NULL,
    "resource_id" INTEGER,
    "amount" REAL,
    "quantity" INTEGER,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "notes" TEXT,
    "donated_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reviewed_by" INTEGER,
    "reviewed_at" DATETIME,
    CONSTRAINT "Donations_donor_id_fkey" FOREIGN KEY ("donor_id") REFERENCES "Users" ("user_id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Donations_resource_id_fkey" FOREIGN KEY ("resource_id") REFERENCES "Resources" ("resource_id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Donations_reviewed_by_fkey" FOREIGN KEY ("reviewed_by") REFERENCES "Users" ("user_id") ON DELETE SET NULL ON UPDATE CASCADE
  )`,
  `CREATE TABLE IF NOT EXISTS "BeneficiaryVerifications" (
    "verification_id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "beneficiary_id" INTEGER NOT NULL,
    "disability_details" TEXT NOT NULL,
    "document_url" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "notes" TEXT,
    "verified_by" INTEGER,
    "verified_at" DATETIME,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "BeneficiaryVerifications_beneficiary_id_fkey" FOREIGN KEY ("beneficiary_id") REFERENCES "Users" ("user_id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "BeneficiaryVerifications_verified_by_fkey" FOREIGN KEY ("verified_by") REFERENCES "Users" ("user_id") ON DELETE SET NULL ON UPDATE CASCADE
  )`,
  `CREATE TABLE IF NOT EXISTS "ResourceRequests" (
    "request_id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "beneficiary_id" INTEGER NOT NULL,
    "resource_id" INTEGER NOT NULL,
    "quantity" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "notes" TEXT,
    "requested_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reviewed_by" INTEGER,
    "reviewed_at" DATETIME,
    CONSTRAINT "ResourceRequests_beneficiary_id_fkey" FOREIGN KEY ("beneficiary_id") REFERENCES "Users" ("user_id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "ResourceRequests_resource_id_fkey" FOREIGN KEY ("resource_id") REFERENCES "Resources" ("resource_id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "ResourceRequests_reviewed_by_fkey" FOREIGN KEY ("reviewed_by") REFERENCES "Users" ("user_id") ON DELETE SET NULL ON UPDATE CASCADE
  )`,
  `CREATE TABLE IF NOT EXISTS "ResourceIssues" (
    "issue_id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "request_id" INTEGER NOT NULL,
    "resource_id" INTEGER NOT NULL,
    "donation_id" INTEGER,
    "beneficiary_id" INTEGER NOT NULL,
    "issued_by" INTEGER NOT NULL,
    "quantity" INTEGER NOT NULL,
    "issued_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "returned_quantity" INTEGER NOT NULL DEFAULT 0,
    "return_condition" TEXT,
    "return_recorded_by" INTEGER,
    "returned_at" DATETIME,
    CONSTRAINT "ResourceIssues_request_id_fkey" FOREIGN KEY ("request_id") REFERENCES "ResourceRequests" ("request_id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "ResourceIssues_resource_id_fkey" FOREIGN KEY ("resource_id") REFERENCES "Resources" ("resource_id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "ResourceIssues_donation_id_fkey" FOREIGN KEY ("donation_id") REFERENCES "Donations" ("donation_id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "ResourceIssues_beneficiary_id_fkey" FOREIGN KEY ("beneficiary_id") REFERENCES "Users" ("user_id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "ResourceIssues_issued_by_fkey" FOREIGN KEY ("issued_by") REFERENCES "Users" ("user_id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "ResourceIssues_return_recorded_by_fkey" FOREIGN KEY ("return_recorded_by") REFERENCES "Users" ("user_id") ON DELETE SET NULL ON UPDATE CASCADE
  )`,
  `CREATE TABLE IF NOT EXISTS "Notifications" (
    "notification_id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "user_id" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "is_read" BOOLEAN NOT NULL DEFAULT false,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Notifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "Users" ("user_id") ON DELETE RESTRICT ON UPDATE CASCADE
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "Users_username_key" ON "Users"("username")`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "Users_email_key" ON "Users"("email")`,
  `CREATE INDEX IF NOT EXISTS "Donations_donor_id_idx" ON "Donations"("donor_id")`,
  `CREATE INDEX IF NOT EXISTS "Donations_resource_id_idx" ON "Donations"("resource_id")`,
  `CREATE INDEX IF NOT EXISTS "Donations_reviewed_by_idx" ON "Donations"("reviewed_by")`,
  `CREATE INDEX IF NOT EXISTS "BeneficiaryVerifications_beneficiary_id_idx" ON "BeneficiaryVerifications"("beneficiary_id")`,
  `CREATE INDEX IF NOT EXISTS "BeneficiaryVerifications_verified_by_idx" ON "BeneficiaryVerifications"("verified_by")`,
  `CREATE INDEX IF NOT EXISTS "ResourceRequests_beneficiary_id_idx" ON "ResourceRequests"("beneficiary_id")`,
  `CREATE INDEX IF NOT EXISTS "ResourceRequests_resource_id_idx" ON "ResourceRequests"("resource_id")`,
  `CREATE INDEX IF NOT EXISTS "ResourceRequests_reviewed_by_idx" ON "ResourceRequests"("reviewed_by")`,
  `CREATE INDEX IF NOT EXISTS "ResourceIssues_request_id_idx" ON "ResourceIssues"("request_id")`,
  `CREATE INDEX IF NOT EXISTS "ResourceIssues_resource_id_idx" ON "ResourceIssues"("resource_id")`,
  `CREATE INDEX IF NOT EXISTS "ResourceIssues_donation_id_idx" ON "ResourceIssues"("donation_id")`,
  `CREATE INDEX IF NOT EXISTS "ResourceIssues_beneficiary_id_idx" ON "ResourceIssues"("beneficiary_id")`,
  `CREATE INDEX IF NOT EXISTS "ResourceIssues_issued_by_idx" ON "ResourceIssues"("issued_by")`,
  `CREATE INDEX IF NOT EXISTS "Notifications_user_id_idx" ON "Notifications"("user_id")`,
];

async function initializeAndSeedIfEmpty(client: PrismaClient) {
  for (const stmt of SCHEMA_STATEMENTS) {
    await client.$executeRawUnsafe(stmt);
  }

  const rows = await client.$queryRawUnsafe<Array<{ cnt: number | bigint }>>(
    `SELECT COUNT(*) as cnt FROM "Users"`
  );
  const userCount = Number(rows?.[0]?.cnt ?? 0);
  if (userCount > 0) {
    return;
  }

  const [adminPass, donorPass, userPass] = await Promise.all([
    bcrypt.hash("admin123", 10),
    bcrypt.hash("donor123", 10),
    bcrypt.hash("user123", 10),
  ]);

  const admin = await client.user.create({
    data: {
      username: "admin",
      name: "محمد طارق خان (ایڈمنسٹریٹر آزاد کشمیر)",
      email: "admin@ajk.gov.pk",
      password_hash: adminPass,
      role: "admin",
      phone_number: "0300-5821122",
      is_verified: true,
    },
  });

  const donor = await client.user.create({
    data: {
      username: "donor",
      name: "سردار میر آفتاب علی خان",
      email: "donor@ajk.gov.pk",
      password_hash: donorPass,
      role: "donor",
      phone_number: "0312-9988776",
      is_verified: true,
    },
  });

  const beneficiary1 = await client.user.create({
    data: {
      username: "ali",
      name: "احمد علی کشمیری (مظفرآباد)",
      email: "ali@ajk.gov.pk",
      password_hash: userPass,
      role: "beneficiary",
      phone_number: "0333-4455667",
      is_verified: true,
    },
  });

  const beneficiary2 = await client.user.create({
    data: {
      username: "fatima",
      name: "فاطمہ بی بی (راولاکوٹ)",
      email: "fatima@ajk.gov.pk",
      password_hash: userPass,
      role: "beneficiary",
      phone_number: "0345-5566778",
      is_verified: false,
    },
  });

  const resourceItems = [
    {
      resource_name: "الیکٹرک وہیل چیئر",
      resource_type: "electric_wheelchair",
      quantity_available: 8,
    },
    {
      resource_name: "ٹرائی سائیکل",
      resource_type: "tricycle",
      quantity_available: 12,
    },
    {
      resource_name: "وہیل چیئر",
      resource_type: "wheelchair",
      quantity_available: 25,
    },
    {
      resource_name: "واکر",
      resource_type: "walker",
      quantity_available: 18,
    },
    {
      resource_name: "بیساکھی",
      resource_type: "crutches",
      quantity_available: 30,
    },
    {
      resource_name: "سماعت کا آلہ",
      resource_type: "listening_device",
      quantity_available: 15,
    },
    {
      resource_name: "سفید چھڑی",
      resource_type: "white_stick",
      quantity_available: 40,
    },
    {
      resource_name: "سلائی مشین",
      resource_type: "sewing_machine",
      quantity_available: 10,
    },
    {
      resource_name: "مصنوعی اعضاء",
      resource_type: "artificial_limb",
      quantity_available: 14,
    },
  ];

  for (const item of resourceItems) {
    await client.resource.create({ data: item });
  }

  const allResources = await client.resource.findMany();
  const wheelchair = allResources.find((r) => r.resource_type === "wheelchair")!;
  const electricWheelchair = allResources.find(
    (r) => r.resource_type === "electric_wheelchair"
  )!;
  const sewingMachine = allResources.find(
    (r) => r.resource_type === "sewing_machine"
  )!;

  const aliDocs = JSON.stringify([
    createMockCertificateDataUri(
      "احمد علی کشمیری",
      "AJK-SW-2026-8821",
      "ٹانگوں کی معذوری — چلنے پھرنے سے قاصر",
      "مظفرآباد"
    ),
    createMockCnicDataUri(
      "احمد علی کشمیری",
      "82203-1122334-5",
      "اپر پلیٹ، مظفرآباد، آزاد جموں و کشمیر"
    ),
  ]);

  const fatimaDocs = JSON.stringify([
    createMockCertificateDataUri(
      "فاطمہ بی بی",
      "AJK-SW-2026-9914",
      "جسمانی معذوری — بائیں بازو اور پاؤں کی کمزوری",
      "پونچھ / راولاکوٹ"
    ),
    createMockCnicDataUri(
      "فاطمہ بی بی",
      "82301-9988776-2",
      "راولاکوٹ، ضلع پونچھ، آزاد جموں و کشمیر"
    ),
  ]);

  await client.beneficiaryVerification.create({
    data: {
      beneficiary_id: beneficiary1.user_id,
      disability_details:
        "ٹانگوں کی معذوری — چلنے پھرنے سے قاصر (سوشل ویلفیئر آزاد جموں و کشمیر سرٹیفکیٹ نمبر AJK-SW-2026-8821)",
      document_url: aliDocs,
      status: "approved",
      notes: "سوشل ویلفیئر سرٹیفکیٹ اور شناختی کارڈ کی تصاویر درست پائی گئیں۔",
      verified_by: admin.user_id,
      verified_at: new Date(),
    },
  });

  await client.beneficiaryVerification.create({
    data: {
      beneficiary_id: beneficiary2.user_id,
      disability_details:
        "جسمانی معذوری — خود روزگار کے لیے سلائی مشین کی ضرورت (معذوری سرٹیفکیٹ اور شناختی کارڈ کی تصاویر منسلک ہیں)",
      document_url: fatimaDocs,
      status: "pending",
      notes: null,
    },
  });

  const d1 = await client.donation.create({
    data: {
      donor_id: donor.user_id,
      donation_type: "resource",
      resource_id: wheelchair.resource_id,
      quantity: 10,
      status: "accepted",
      notes: "مظفرآباد سوشل ویلفیئر گودام میں 10 معیاری وہیل چیئرز جمع کروائی گئیں۔",
      reviewed_by: admin.user_id,
      reviewed_at: new Date(),
    },
  });

  await client.donation.create({
    data: {
      donor_id: donor.user_id,
      donation_type: "money",
      resource_id: electricWheelchair.resource_id,
      amount: 250000,
      quantity: 2,
      status: "accepted",
      notes:
        "بینک آف آزاد جموں و کشمیر ٹرانسفر ریفرنس: AJK-BNK-99201 — 2 الیکٹرک وہیل چیئرز کے لیے مختص۔",
      reviewed_by: admin.user_id,
      reviewed_at: new Date(),
    },
  });

  await client.donation.create({
    data: {
      donor_id: donor.user_id,
      donation_type: "resource",
      resource_id: sewingMachine.resource_id,
      quantity: 5,
      status: "pending",
      notes: "معذور خواتین کے باعزت روزگار کے لیے 5 سلائی مشینیں۔",
    },
  });

  const req1 = await client.resourceRequest.create({
    data: {
      beneficiary_id: beneficiary1.user_id,
      resource_id: wheelchair.resource_id,
      quantity: 1,
      status: "fulfilled",
      notes: "روزمرہ نقل و حرکت کے لیے وہیل چیئر درکار ہے (ضلع مظفرآباد)۔",
      reviewed_by: admin.user_id,
      reviewed_at: new Date(),
    },
  });

  await client.resourceIssue.create({
    data: {
      request_id: req1.request_id,
      resource_id: wheelchair.resource_id,
      donation_id: d1.donation_id,
      beneficiary_id: beneficiary1.user_id,
      issued_by: admin.user_id,
      quantity: 1,
      returned_quantity: 0,
    },
  });

  await client.resourceRequest.create({
    data: {
      beneficiary_id: beneficiary1.user_id,
      resource_id: electricWheelchair.resource_id,
      quantity: 1,
      status: "pending",
      notes: "طویل فاصلے اور تعلیم کے سفر کے لیے الیکٹرک وہیل چیئر کی درخواست۔",
    },
  });

  await client.notification.createMany({
    data: [
      {
        user_id: beneficiary1.user_id,
        title: "اکاؤنٹ کی تصدیق مکمل — حکومت آزاد جموں و کشمیر",
        message:
          "محکمہ سماجی بہبود آزاد جموں و کشمیر کی جانب سے آپ کے معذوری سرٹیفکیٹ کی تصدیق منظور کر لی گئی ہے۔",
        is_read: false,
      },
      {
        user_id: beneficiary1.user_id,
        title: "معاون آلہ جاری کر دیا گیا (SMS الرٹ)",
        message:
          "آپ کی درخواست پر 1 عدد وہیل چیئر جاری کر دی گئی ہے۔ براہ کرم ضلعی دفتر سماجی بہبود مظفرآباد سے وصول کریں۔",
        is_read: false,
      },
      {
        user_id: donor.user_id,
        title: "عطیہ قبول کر لیا گیا",
        message:
          "آپ کا 10 عدد وہیل چیئرز کا عطیہ قبول کر لیا گیا ہے اور مستحق افراد کو تفویض کیا جا رہا ہے۔ جزاک اللہ!",
        is_read: false,
      },
    ],
  });
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  dbInitPromise: Promise<void> | undefined;
  isSeeding: boolean | undefined;
};

function createPrismaClient(): PrismaClient {
  const client = new PrismaClient({
    datasources: {
      db: {
        url: getDatabaseUrl(),
      },
    },
    log: ["error"],
  });

  client.$use(async (params, next) => {
    if (!globalForPrisma.isSeeding && params.model) {
      if (!globalForPrisma.dbInitPromise) {
        globalForPrisma.isSeeding = true;
        globalForPrisma.dbInitPromise = initializeAndSeedIfEmpty(client)
          .catch((err) => {
            globalForPrisma.dbInitPromise = undefined;
            console.error("Failed to initialize SQLite database:", err);
          })
          .finally(() => {
            globalForPrisma.isSeeding = false;
          });
      }
      await globalForPrisma.dbInitPromise;
    }
    return next(params);
  });

  return client;
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();
globalForPrisma.prisma = prisma;

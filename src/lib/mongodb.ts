import { MongoClient, Db } from "mongodb";
import bcrypt from "bcryptjs";
import fs from "fs";
import path from "path";

function normalizeMongoUri(rawUri: string): string {
  const trimmed = rawUri.trim();
  const schemeMatch = trimmed.match(/^(mongodb(?:\+srv)?:\/\/)(.*)$/i);
  if (!schemeMatch) return trimmed;
  const scheme = schemeMatch[1];
  const rest = schemeMatch[2];
  const lastAtIdx = rest.lastIndexOf("@");
  if (lastAtIdx === -1) return trimmed;
  const credentials = rest.slice(0, lastAtIdx);
  const hostAndPath = rest.slice(lastAtIdx + 1);
  const colonIdx = credentials.indexOf(":");
  if (colonIdx === -1) return trimmed;
  const user = credentials.slice(0, colonIdx);
  const pass = credentials.slice(colonIdx + 1);
  // Decode first in case it's already encoded, then encode properly
  let decodedPass = pass;
  try {
    decodedPass = decodeURIComponent(pass);
  } catch {
    decodedPass = pass;
  }
  return `${scheme}${encodeURIComponent(user)}:${encodeURIComponent(decodedPass)}@${hostAndPath}`;
}

function getMongoUri(): string {
  return normalizeMongoUri(
    process.env.MONGODB_URI ||
      "mongodb+srv://jawad:jawad%40123@cluster0.esawtse.mongodb.net/disability_support_ajk?retryWrites=true&w=majority"
  );
}

const MONGODB_DB = process.env.MONGODB_DB || "disability_support_ajk";

export interface UserDoc {
  user_id: number;
  username: string;
  name: string;
  email: string;
  password_hash: string;
  role: string;
  phone_number: string;
  is_verified: boolean;
  created_at: Date;
}

export interface ResourceDoc {
  resource_id: number;
  resource_name: string;
  resource_type: string;
  quantity_available: number;
  created_at: Date;
}

export interface DonationDoc {
  donation_id: number;
  donor_id: number;
  donation_type: string;
  resource_id: number | null;
  amount: number | null;
  quantity: number | null;
  status: string;
  notes: string | null;
  donated_at: Date;
  reviewed_by: number | null;
  reviewed_at: Date | null;
}

export interface BeneficiaryVerificationDoc {
  verification_id: number;
  beneficiary_id: number;
  disability_details: string;
  document_url: string;
  status: string;
  notes: string | null;
  verified_by: number | null;
  verified_at: Date | null;
  created_at: Date;
}

export interface ResourceRequestDoc {
  request_id: number;
  beneficiary_id: number;
  resource_id: number;
  quantity: number;
  status: string;
  notes: string | null;
  requested_at: Date;
  reviewed_by: number | null;
  reviewed_at: Date | null;
}

export interface ResourceIssueDoc {
  issue_id: number;
  request_id: number;
  resource_id: number;
  donation_id: number | null;
  beneficiary_id: number;
  issued_by: number;
  quantity: number;
  issued_at: Date;
  returned_quantity: number;
  return_condition: string | null;
  return_recorded_by: number | null;
  returned_at: Date | null;
}

export interface NotificationDoc {
  notification_id: number;
  user_id: number;
  title: string;
  message: string;
  is_read: boolean;
  created_at: Date;
}

interface StoreData {
  users: UserDoc[];
  resources: ResourceDoc[];
  donations: DonationDoc[];
  verifications: BeneficiaryVerificationDoc[];
  requests: ResourceRequestDoc[];
  issues: ResourceIssueDoc[];
  notifications: NotificationDoc[];
  counters: Record<string, number>;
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
    <text x="730" y="340" fill="#1e462b" font-size="18" font-family="sans-serif" text-anchor="end">خصوصی نشان: معذور فرد (Special Person Emblem)</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

async function buildInitialSeedData(): Promise<StoreData> {
  const [adminPass, donorPass, userPass] = await Promise.all([
    bcrypt.hash("admin123", 10),
    bcrypt.hash("donor123", 10),
    bcrypt.hash("user123", 10),
  ]);

  const now = new Date();

  const users: UserDoc[] = [
    {
      user_id: 1,
      username: "admin",
      name: "محمد طارق خان (ایڈمنسٹریٹر آزاد کشمیر)",
      email: "admin@ajk.gov.pk",
      password_hash: adminPass,
      role: "admin",
      phone_number: "0300-5821122",
      is_verified: true,
      created_at: now,
    },
    {
      user_id: 2,
      username: "donor",
      name: "سردار میر آفتاب علی خان",
      email: "donor@ajk.gov.pk",
      password_hash: donorPass,
      role: "donor",
      phone_number: "0312-9988776",
      is_verified: true,
      created_at: now,
    },
    {
      user_id: 3,
      username: "ali",
      name: "احمد علی کشمیری (مظفرآباد)",
      email: "ali@ajk.gov.pk",
      password_hash: userPass,
      role: "beneficiary",
      phone_number: "0333-4455667",
      is_verified: true,
      created_at: now,
    },
    {
      user_id: 4,
      username: "fatima",
      name: "فاطمہ بی بی (راولاکوٹ)",
      email: "fatima@ajk.gov.pk",
      password_hash: userPass,
      role: "beneficiary",
      phone_number: "0345-5566778",
      is_verified: false,
      created_at: now,
    },
  ];

  const resources: ResourceDoc[] = [
    {
      resource_id: 1,
      resource_name: "الیکٹرک وہیل چیئر",
      resource_type: "electric_wheelchair",
      quantity_available: 8,
      created_at: now,
    },
    {
      resource_id: 2,
      resource_name: "ٹرائی سائیکل",
      resource_type: "tricycle",
      quantity_available: 12,
      created_at: now,
    },
    {
      resource_id: 3,
      resource_name: "وہیل چیئر",
      resource_type: "wheelchair",
      quantity_available: 25,
      created_at: now,
    },
    {
      resource_id: 4,
      resource_name: "واکر",
      resource_type: "walker",
      quantity_available: 18,
      created_at: now,
    },
    {
      resource_id: 5,
      resource_name: "بیساکھی",
      resource_type: "crutches",
      quantity_available: 30,
      created_at: now,
    },
    {
      resource_id: 6,
      resource_name: "سماعت کا آلہ",
      resource_type: "listening_device",
      quantity_available: 15,
      created_at: now,
    },
    {
      resource_id: 7,
      resource_name: "سفید چھڑی",
      resource_type: "white_stick",
      quantity_available: 40,
      created_at: now,
    },
    {
      resource_id: 8,
      resource_name: "سلائی مشین",
      resource_type: "sewing_machine",
      quantity_available: 10,
      created_at: now,
    },
  ];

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

  const verifications: BeneficiaryVerificationDoc[] = [
    {
      verification_id: 1,
      beneficiary_id: 3,
      disability_details:
        "ٹانگوں کی معذوری — چلنے پھرنے سے قاصر (سوشل ویلفیئر آزاد جموں و کشمیر سرٹیفکیٹ نمبر AJK-SW-2026-8821)",
      document_url: aliDocs,
      status: "approved",
      notes: "سوشل ویلفیئر سرٹیفکیٹ اور شناختی کارڈ کی تصاویر درست پائی گئیں۔",
      verified_by: 1,
      verified_at: now,
      created_at: now,
    },
    {
      verification_id: 2,
      beneficiary_id: 4,
      disability_details:
        "جسمانی معذوری — خود روزگار کے لیے سلائی مشین کی ضرورت (معذوری سرٹیفکیٹ اور شناختی کارڈ کی تصاویر منسلک ہیں)",
      document_url: fatimaDocs,
      status: "pending",
      notes: null,
      verified_by: null,
      verified_at: null,
      created_at: now,
    },
  ];

  const donations: DonationDoc[] = [
    {
      donation_id: 1,
      donor_id: 2,
      donation_type: "resource",
      resource_id: 3,
      amount: null,
      quantity: 10,
      status: "accepted",
      notes: "مظفرآباد سوشل ویلفیئر گودام میں 10 معیاری وہیل چیئرز جمع کروائی گئیں۔",
      donated_at: now,
      reviewed_by: 1,
      reviewed_at: now,
    },
    {
      donation_id: 2,
      donor_id: 2,
      donation_type: "money",
      resource_id: 1,
      amount: 250000,
      quantity: 2,
      status: "accepted",
      notes:
        "بینک آف آزاد جموں و کشمیر ٹرانسفر ریفرنس: AJK-BNK-99201 — 2 الیکٹرک وہیل چیئرز کے لیے مختص۔",
      donated_at: now,
      reviewed_by: 1,
      reviewed_at: now,
    },
    {
      donation_id: 3,
      donor_id: 2,
      donation_type: "resource",
      resource_id: 8,
      amount: null,
      quantity: 5,
      status: "pending",
      notes: "معذور خواتین کے باعزت روزگار کے لیے 5 سلائی مشینیں۔",
      donated_at: now,
      reviewed_by: null,
      reviewed_at: null,
    },
  ];

  const requests: ResourceRequestDoc[] = [
    {
      request_id: 1,
      beneficiary_id: 3,
      resource_id: 3,
      quantity: 1,
      status: "fulfilled",
      notes: "روزمرہ نقل و حرکت کے لیے وہیل چیئر درکار ہے (ضلع مظفرآباد)۔",
      requested_at: now,
      reviewed_by: 1,
      reviewed_at: now,
    },
    {
      request_id: 2,
      beneficiary_id: 3,
      resource_id: 1,
      quantity: 1,
      status: "pending",
      notes: "طویل فاصلے اور تعلیم کے سفر کے لیے الیکٹرک وہیل چیئر کی درخواست۔",
      requested_at: now,
      reviewed_by: null,
      reviewed_at: null,
    },
  ];

  const issues: ResourceIssueDoc[] = [
    {
      issue_id: 1,
      request_id: 1,
      resource_id: 3,
      donation_id: 1,
      beneficiary_id: 3,
      issued_by: 1,
      quantity: 1,
      issued_at: now,
      returned_quantity: 0,
      return_condition: null,
      return_recorded_by: null,
      returned_at: null,
    },
  ];

  const notifications: NotificationDoc[] = [
    {
      notification_id: 1,
      user_id: 3,
      title: "اکاؤنٹ کی تصدیق مکمل — حکومت آزاد جموں و کشمیر",
      message:
        "محکمہ سماجی بہبود آزاد جموں و کشمیر کی جانب سے آپ کے معذوری سرٹیفکیٹ کی تصدیق منظور کر لی گئی ہے۔",
      is_read: false,
      created_at: now,
    },
    {
      notification_id: 2,
      user_id: 3,
      title: "معاون آلہ جاری کر دیا گیا (SMS الرٹ)",
      message:
        "آپ کی درخواست پر 1 عدد وہیل چیئر جاری کر دی گئی ہے۔ براہ کرم ضلعی دفتر سماجی بہبود مظفرآباد سے وصول کریں۔",
      is_read: false,
      created_at: now,
    },
    {
      notification_id: 3,
      user_id: 2,
      title: "عطیہ قبول کر لیا گیا",
      message:
        "آپ کا 10 عدد وہیل چیئرز کا عطیہ قبول کر لیا گیا ہے اور مستحق افراد کو تفویض کیا جا رہا ہے۔ جزاک اللہ!",
      is_read: false,
      created_at: now,
    },
  ];

  return {
    users,
    resources,
    donations,
    verifications,
    requests,
    issues,
    notifications,
    counters: {
      user_id: 4,
      resource_id: 8,
      donation_id: 3,
      verification_id: 2,
      request_id: 2,
      issue_id: 1,
      notification_id: 3,
    },
  };
}

const globalState = globalThis as unknown as {
  mongoClient?: MongoClient | null;
  mongoDb?: Db | null;
  lastMongoUri?: string;
  fallbackStore?: StoreData;
};

function getFallbackFilePath(): string {
  const isReadOnlyOrVercel =
    Boolean(process.env.VERCEL) ||
    (process.env.NODE_ENV === "production" && process.platform !== "win32");
  if (isReadOnlyOrVercel) {
    return "/tmp/ajk_mongodb_fallback.json";
  }
  return path.join(process.cwd(), ".next", "ajk_mongodb_fallback.json");
}

async function getStore(): Promise<{ mode: "mongo"; db: Db } | { mode: "memory"; store: StoreData }> {
  const currentUri = getMongoUri();
  if (!globalState.mongoDb || globalState.lastMongoUri !== currentUri) {
    globalState.lastMongoUri = currentUri;
    try {
      const isLocal = currentUri.includes("127.0.0.1") || currentUri.includes("localhost");
      const timeoutMs = isLocal ? 2500 : 15000;
      const client = new MongoClient(currentUri, {
        serverSelectionTimeoutMS: timeoutMs,
        connectTimeoutMS: timeoutMs,
      });
      await client.connect();
      const db = client.db(MONGODB_DB);
      await db.command({ ping: 1 });
      globalState.mongoClient = client;
      globalState.mongoDb = db;

      const count = await db.collection("users").countDocuments();
      if (count === 0) {
        const seed = await buildInitialSeedData();
        await db.collection("users").insertMany(seed.users);
        await db.collection("resources").insertMany(seed.resources);
        await db.collection("donations").insertMany(seed.donations);
        await db.collection("verifications").insertMany(seed.verifications);
        await db.collection("requests").insertMany(seed.requests);
        await db.collection("issues").insertMany(seed.issues);
        await db.collection("notifications").insertMany(seed.notifications);
        const counterDocs = Object.entries(seed.counters).map(([key, seq]) => ({
          _id: key,
          seq,
        }));
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await db.collection("counters").insertMany(counterDocs as any);
      }
    } catch (err) {
      console.error("MongoDB connection error:", err);
      globalState.mongoClient = null;
      globalState.mongoDb = null;
    }
  }

  if (globalState.mongoDb) {
    return { mode: "mongo", db: globalState.mongoDb };
  }

  if (!globalState.fallbackStore) {
    const filePath = getFallbackFilePath();
    try {
      if (fs.existsSync(filePath)) {
        const raw = JSON.parse(fs.readFileSync(filePath, "utf8"));
        globalState.fallbackStore = raw;
      }
    } catch {
      // ignore
    }
    if (!globalState.fallbackStore) {
      globalState.fallbackStore = await buildInitialSeedData();
      saveFallbackStore(globalState.fallbackStore);
    }
  }

  return { mode: "memory", store: globalState.fallbackStore };
}

function saveFallbackStore(store: StoreData) {
  try {
    const filePath = getFallbackFilePath();
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(filePath, JSON.stringify(store), "utf8");
  } catch {
    // ignore write errors in restricted environments
  }
}

async function getNextSequence(name: string): Promise<number> {
  const target = await getStore();
  if (target.mode === "mongo") {
    const res = await target.db
      .collection<{ _id: string; seq: number }>("counters")
      .findOneAndUpdate(
        { _id: name },
        { $inc: { seq: 1 } },
        { upsert: true, returnDocument: "after" }
      );
    return res?.seq ?? 1;
  } else {
    const current = target.store.counters[name] || 0;
    const next = current + 1;
    target.store.counters[name] = next;
    saveFallbackStore(target.store);
    return next;
  }
}

async function loadAllCollections(): Promise<StoreData> {
  const target = await getStore();
  if (target.mode === "mongo") {
    const [users, resources, donations, verifications, requests, issues, notifications] =
      await Promise.all([
        target.db.collection<UserDoc>("users").find({}, { projection: { _id: 0 } }).toArray(),
        target.db.collection<ResourceDoc>("resources").find({}, { projection: { _id: 0 } }).toArray(),
        target.db.collection<DonationDoc>("donations").find({}, { projection: { _id: 0 } }).toArray(),
        target.db
          .collection<BeneficiaryVerificationDoc>("verifications")
          .find({}, { projection: { _id: 0 } })
          .toArray(),
        target.db
          .collection<ResourceRequestDoc>("requests")
          .find({}, { projection: { _id: 0 } })
          .toArray(),
        target.db
          .collection<ResourceIssueDoc>("issues")
          .find({}, { projection: { _id: 0 } })
          .toArray(),
        target.db
          .collection<NotificationDoc>("notifications")
          .find({}, { projection: { _id: 0 } })
          .toArray(),
      ]);
    return {
      users,
      resources,
      donations,
      verifications,
      requests,
      issues,
      notifications,
      counters: {},
    };
  }
  return target.store;
}

function pickUserFields(user: UserDoc | undefined | null) {
  if (!user) return null;
  return {
    user_id: user.user_id,
    username: user.username,
    name: user.name,
    email: user.email,
    role: user.role,
    phone_number: user.phone_number,
    is_verified: user.is_verified,
    created_at: user.created_at,
  };
}

const mongoCollections = {
  user: {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async findFirst(args?: any): Promise<UserDoc | null> {
      const data = await loadAllCollections();
      const where = args?.where || {};
      if (where.OR && Array.isArray(where.OR)) {
        for (const u of data.users) {
          for (const cond of where.OR) {
            if (cond.username && u.username.toLowerCase() === String(cond.username).toLowerCase()) {
              return u;
            }
            if (cond.email && u.email.toLowerCase() === String(cond.email).toLowerCase()) {
              return u;
            }
          }
        }
        return null;
      }
      return (
        data.users.find((u) => {
          if (where.user_id !== undefined && u.user_id !== where.user_id) return false;
          if (where.username !== undefined && u.username !== where.username) return false;
          if (where.email !== undefined && u.email !== where.email) return false;
          return true;
        }) || null
      );
    },

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async findUnique(args: any): Promise<any> {
      const data = await loadAllCollections();
      const where = args?.where || {};
      const found = data.users.find((u) => {
        if (where.user_id !== undefined) return u.user_id === Number(where.user_id);
        if (where.username !== undefined) return u.username === where.username;
        if (where.email !== undefined) return u.email === where.email;
        return false;
      });
      if (!found) return null;
      return found;
    },

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async create(args: { data: any }): Promise<UserDoc> {
      const user_id = await getNextSequence("user_id");
      const newDoc: UserDoc = {
        user_id,
        username: args.data.username,
        name: args.data.name,
        email: args.data.email,
        password_hash: args.data.password_hash,
        role: args.data.role,
        phone_number: args.data.phone_number,
        is_verified: Boolean(args.data.is_verified),
        created_at: new Date(),
      };
      const target = await getStore();
      if (target.mode === "mongo") {
        await target.db.collection("users").insertOne({ ...newDoc });
      } else {
        target.store.users.push(newDoc);
        saveFallbackStore(target.store);
      }
      return newDoc;
    },

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async update(args: { where: { user_id: number }; data: any }): Promise<UserDoc> {
      const target = await getStore();
      const userId = Number(args.where.user_id);
      if (target.mode === "mongo") {
        await target.db
          .collection("users")
          .updateOne({ user_id: userId }, { $set: args.data });
        const updated = await target.db
          .collection<UserDoc>("users")
          .findOne({ user_id: userId }, { projection: { _id: 0 } });
        return updated!;
      } else {
        const u = target.store.users.find((x) => x.user_id === userId)!;
        Object.assign(u, args.data);
        saveFallbackStore(target.store);
        return u;
      }
    },
  },

  resource: {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async findMany(args?: any): Promise<ResourceDoc[]> {
      const data = await loadAllCollections();
      const list = [...data.resources];
      if (args?.orderBy?.resource_id === "asc") {
        list.sort((a, b) => a.resource_id - b.resource_id);
      }
      return list;
    },

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async create(args: { data: any }): Promise<ResourceDoc> {
      const resource_id = await getNextSequence("resource_id");
      const doc: ResourceDoc = {
        resource_id,
        resource_name: args.data.resource_name,
        resource_type: args.data.resource_type,
        quantity_available: Number(args.data.quantity_available ?? 0),
        created_at: new Date(),
      };
      const target = await getStore();
      if (target.mode === "mongo") {
        await target.db.collection("resources").insertOne({ ...doc });
      } else {
        target.store.resources.push(doc);
        saveFallbackStore(target.store);
      }
      return doc;
    },

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async update(args: { where: { resource_id: number }; data: any }): Promise<ResourceDoc> {
      const target = await getStore();
      const resId = Number(args.where.resource_id);
      if (target.mode === "mongo") {
        const current = await target.db
          .collection<ResourceDoc>("resources")
          .findOne({ resource_id: resId });
        let nextQty = current?.quantity_available ?? 0;
        if (typeof args.data.quantity_available === "number") {
          nextQty = args.data.quantity_available;
        } else if (args.data.quantity_available?.increment) {
          nextQty += Number(args.data.quantity_available.increment);
        } else if (args.data.quantity_available?.decrement) {
          nextQty -= Number(args.data.quantity_available.decrement);
        }
        const updateSet: Partial<ResourceDoc> = { quantity_available: nextQty };
        if (args.data.resource_name) {
          updateSet.resource_name = args.data.resource_name;
        }
        await target.db
          .collection("resources")
          .updateOne({ resource_id: resId }, { $set: updateSet });
        const updated = await target.db
          .collection<ResourceDoc>("resources")
          .findOne({ resource_id: resId }, { projection: { _id: 0 } });
        return updated!;
      } else {
        const r = target.store.resources.find((x) => x.resource_id === resId)!;
        if (typeof args.data.quantity_available === "number") {
          r.quantity_available = args.data.quantity_available;
        } else if (args.data.quantity_available?.increment) {
          r.quantity_available += Number(args.data.quantity_available.increment);
        } else if (args.data.quantity_available?.decrement) {
          r.quantity_available -= Number(args.data.quantity_available.decrement);
        }
        if (args.data.resource_name) {
          r.resource_name = args.data.resource_name;
        }
        saveFallbackStore(target.store);
        return r;
      }
    },
  },

  beneficiaryVerification: {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async findMany(args?: any): Promise<any[]> {
      const data = await loadAllCollections();
      let list = [...data.verifications];
      if (args?.where?.beneficiary_id !== undefined) {
        list = list.filter((v) => v.beneficiary_id === Number(args.where.beneficiary_id));
      }
      list.sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      return list.map((v) => ({
        ...v,
        beneficiary: pickUserFields(
          data.users.find((u) => u.user_id === v.beneficiary_id)
        ),
        verifier: pickUserFields(
          v.verified_by ? data.users.find((u) => u.user_id === v.verified_by) : null
        ),
      }));
    },

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async findFirst(args?: any): Promise<BeneficiaryVerificationDoc | null> {
      const data = await loadAllCollections();
      const where = args?.where || {};
      return (
        data.verifications.find((v) => {
          if (
            where.beneficiary_id !== undefined &&
            v.beneficiary_id !== Number(where.beneficiary_id)
          ) {
            return false;
          }
          if (where.status?.in && Array.isArray(where.status.in)) {
            if (!where.status.in.includes(v.status)) return false;
          }
          return true;
        }) || null
      );
    },

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async findUnique(args: { where: { verification_id: number } }): Promise<BeneficiaryVerificationDoc | null> {
      const data = await loadAllCollections();
      return (
        data.verifications.find(
          (v) => v.verification_id === Number(args.where.verification_id)
        ) || null
      );
    },

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async create(args: { data: any }): Promise<BeneficiaryVerificationDoc> {
      const verification_id = await getNextSequence("verification_id");
      const doc: BeneficiaryVerificationDoc = {
        verification_id,
        beneficiary_id: Number(args.data.beneficiary_id),
        disability_details: args.data.disability_details,
        document_url: args.data.document_url,
        status: args.data.status || "pending",
        notes: args.data.notes ?? null,
        verified_by: args.data.verified_by ?? null,
        verified_at: args.data.verified_at ?? null,
        created_at: new Date(),
      };
      const target = await getStore();
      if (target.mode === "mongo") {
        await target.db.collection("verifications").insertOne({ ...doc });
      } else {
        target.store.verifications.push(doc);
        saveFallbackStore(target.store);
      }
      return doc;
    },

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async update(args: { where: { verification_id: number }; data: any }): Promise<BeneficiaryVerificationDoc> {
      const target = await getStore();
      const verId = Number(args.where.verification_id);
      if (target.mode === "mongo") {
        await target.db
          .collection("verifications")
          .updateOne({ verification_id: verId }, { $set: args.data });
        const updated = await target.db
          .collection<BeneficiaryVerificationDoc>("verifications")
          .findOne({ verification_id: verId }, { projection: { _id: 0 } });
        return updated!;
      } else {
        const v = target.store.verifications.find((x) => x.verification_id === verId)!;
        Object.assign(v, args.data);
        saveFallbackStore(target.store);
        return v;
      }
    },
  },

  donation: {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async findMany(args?: any): Promise<any[]> {
      const data = await loadAllCollections();
      let list = [...data.donations];
      if (args?.where?.donor_id !== undefined) {
        list = list.filter((d) => d.donor_id === Number(args.where.donor_id));
      }
      list.sort(
        (a, b) => new Date(b.donated_at).getTime() - new Date(a.donated_at).getTime()
      );
      return list.map((d) => ({
        ...d,
        donor: pickUserFields(data.users.find((u) => u.user_id === d.donor_id)),
        resource: d.resource_id
          ? data.resources.find((r) => r.resource_id === d.resource_id) || null
          : null,
        reviewer: d.reviewed_by
          ? pickUserFields(data.users.find((u) => u.user_id === d.reviewed_by))
          : null,
        issues: data.issues
          .filter((iss) => iss.donation_id === d.donation_id)
          .map((iss) => ({
            ...iss,
            beneficiary: pickUserFields(
              data.users.find((u) => u.user_id === iss.beneficiary_id)
            ),
            resource:
              data.resources.find((r) => r.resource_id === iss.resource_id) || null,
          })),
      }));
    },

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async findUnique(args: { where: { donation_id: number }; include?: any }): Promise<any> {
      const data = await loadAllCollections();
      const d = data.donations.find(
        (x) => x.donation_id === Number(args.where.donation_id)
      );
      if (!d) return null;
      return {
        ...d,
        resource: d.resource_id
          ? data.resources.find((r) => r.resource_id === d.resource_id) || null
          : null,
        donor: pickUserFields(data.users.find((u) => u.user_id === d.donor_id)),
      };
    },

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async create(args: { data: any }): Promise<DonationDoc> {
      const donation_id = await getNextSequence("donation_id");
      const doc: DonationDoc = {
        donation_id,
        donor_id: Number(args.data.donor_id),
        donation_type: args.data.donation_type,
        resource_id: args.data.resource_id ? Number(args.data.resource_id) : null,
        amount: args.data.amount !== undefined && args.data.amount !== null ? Number(args.data.amount) : null,
        quantity:
          args.data.quantity !== undefined && args.data.quantity !== null
            ? Number(args.data.quantity)
            : null,
        status: args.data.status || "pending",
        notes: args.data.notes ?? null,
        donated_at: new Date(),
        reviewed_by: args.data.reviewed_by ?? null,
        reviewed_at: args.data.reviewed_at ?? null,
      };
      const target = await getStore();
      if (target.mode === "mongo") {
        await target.db.collection("donations").insertOne({ ...doc });
      } else {
        target.store.donations.push(doc);
        saveFallbackStore(target.store);
      }
      return doc;
    },

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async update(args: { where: { donation_id: number }; data: any }): Promise<DonationDoc> {
      const target = await getStore();
      const donId = Number(args.where.donation_id);
      if (target.mode === "mongo") {
        await target.db
          .collection("donations")
          .updateOne({ donation_id: donId }, { $set: args.data });
        const updated = await target.db
          .collection<DonationDoc>("donations")
          .findOne({ donation_id: donId }, { projection: { _id: 0 } });
        return updated!;
      } else {
        const d = target.store.donations.find((x) => x.donation_id === donId)!;
        Object.assign(d, args.data);
        saveFallbackStore(target.store);
        return d;
      }
    },
  },

  resourceRequest: {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async findMany(args?: any): Promise<any[]> {
      const data = await loadAllCollections();
      let list = [...data.requests];
      if (args?.where?.beneficiary_id !== undefined) {
        list = list.filter((r) => r.beneficiary_id === Number(args.where.beneficiary_id));
      }
      list.sort(
        (a, b) => new Date(b.requested_at).getTime() - new Date(a.requested_at).getTime()
      );
      return list.map((r) => ({
        ...r,
        beneficiary: pickUserFields(
          data.users.find((u) => u.user_id === r.beneficiary_id)
        ),
        resource: data.resources.find((res) => res.resource_id === r.resource_id)!,
        reviewer: r.reviewed_by
          ? pickUserFields(data.users.find((u) => u.user_id === r.reviewed_by))
          : null,
        issues: data.issues
          .filter((iss) => iss.request_id === r.request_id)
          .map((iss) => {
            const don = iss.donation_id
              ? data.donations.find((d) => d.donation_id === iss.donation_id)
              : null;
            return {
              ...iss,
              donation: don
                ? {
                    ...don,
                    donor: pickUserFields(
                      data.users.find((u) => u.user_id === don.donor_id)
                    ),
                  }
                : null,
            };
          }),
      }));
    },

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async findUnique(args: { where: { request_id: number }; include?: any }): Promise<any> {
      const data = await loadAllCollections();
      const r = data.requests.find(
        (x) => x.request_id === Number(args.where.request_id)
      );
      if (!r) return null;
      return {
        ...r,
        resource: data.resources.find((res) => res.resource_id === r.resource_id)!,
        beneficiary: pickUserFields(
          data.users.find((u) => u.user_id === r.beneficiary_id)
        )!,
      };
    },

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async create(args: { data: any; include?: any }): Promise<any> {
      const request_id = await getNextSequence("request_id");
      const doc: ResourceRequestDoc = {
        request_id,
        beneficiary_id: Number(args.data.beneficiary_id),
        resource_id: Number(args.data.resource_id),
        quantity: Number(args.data.quantity),
        status: args.data.status || "pending",
        notes: args.data.notes ?? null,
        requested_at: new Date(),
        reviewed_by: args.data.reviewed_by ?? null,
        reviewed_at: args.data.reviewed_at ?? null,
      };
      const target = await getStore();
      if (target.mode === "mongo") {
        await target.db.collection("requests").insertOne({ ...doc });
      } else {
        target.store.requests.push(doc);
        saveFallbackStore(target.store);
      }
      const data = await loadAllCollections();
      return {
        ...doc,
        resource: data.resources.find((res) => res.resource_id === doc.resource_id)!,
      };
    },

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async update(args: { where: { request_id: number }; data: any }): Promise<ResourceRequestDoc> {
      const target = await getStore();
      const reqId = Number(args.where.request_id);
      if (target.mode === "mongo") {
        await target.db
          .collection("requests")
          .updateOne({ request_id: reqId }, { $set: args.data });
        const updated = await target.db
          .collection<ResourceRequestDoc>("requests")
          .findOne({ request_id: reqId }, { projection: { _id: 0 } });
        return updated!;
      } else {
        const r = target.store.requests.find((x) => x.request_id === reqId)!;
        Object.assign(r, args.data);
        saveFallbackStore(target.store);
        return r;
      }
    },
  },

  resourceIssue: {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async findMany(args?: any): Promise<any[]> {
      const data = await loadAllCollections();
      let list = [...data.issues];
      if (args?.where?.beneficiary_id !== undefined) {
        list = list.filter((i) => i.beneficiary_id === Number(args.where.beneficiary_id));
      }
      list.sort(
        (a, b) => new Date(b.issued_at).getTime() - new Date(a.issued_at).getTime()
      );
      return list.map((iss) => {
        const don = iss.donation_id
          ? data.donations.find((d) => d.donation_id === iss.donation_id)
          : null;
        return {
          ...iss,
          resource: data.resources.find((r) => r.resource_id === iss.resource_id)!,
          beneficiary: pickUserFields(
            data.users.find((u) => u.user_id === iss.beneficiary_id)
          ),
          issuer: pickUserFields(data.users.find((u) => u.user_id === iss.issued_by)),
          return_recorder: iss.return_recorded_by
            ? pickUserFields(
                data.users.find((u) => u.user_id === iss.return_recorded_by)
              )
            : null,
          donation: don
            ? {
                ...don,
                donor: pickUserFields(
                  data.users.find((u) => u.user_id === don.donor_id)
                ),
              }
            : null,
          request: data.requests.find((r) => r.request_id === iss.request_id) || null,
        };
      });
    },

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async findUnique(args: { where: { issue_id: number }; include?: any }): Promise<any> {
      const data = await loadAllCollections();
      const iss = data.issues.find(
        (x) => x.issue_id === Number(args.where.issue_id)
      );
      if (!iss) return null;
      return {
        ...iss,
        resource: data.resources.find((r) => r.resource_id === iss.resource_id)!,
      };
    },

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async create(args: { data: any; include?: any }): Promise<any> {
      const issue_id = await getNextSequence("issue_id");
      const doc: ResourceIssueDoc = {
        issue_id,
        request_id: Number(args.data.request_id),
        resource_id: Number(args.data.resource_id),
        donation_id: args.data.donation_id ? Number(args.data.donation_id) : null,
        beneficiary_id: Number(args.data.beneficiary_id),
        issued_by: Number(args.data.issued_by),
        quantity: Number(args.data.quantity),
        issued_at: new Date(),
        returned_quantity: Number(args.data.returned_quantity ?? 0),
        return_condition: null,
        return_recorded_by: null,
        returned_at: null,
      };
      const target = await getStore();
      if (target.mode === "mongo") {
        await target.db.collection("issues").insertOne({ ...doc });
      } else {
        target.store.issues.push(doc);
        saveFallbackStore(target.store);
      }
      const data = await loadAllCollections();
      return {
        ...doc,
        resource: data.resources.find((r) => r.resource_id === doc.resource_id)!,
        beneficiary: pickUserFields(
          data.users.find((u) => u.user_id === doc.beneficiary_id)
        )!,
        donation: doc.donation_id
          ? data.donations.find((d) => d.donation_id === doc.donation_id) || null
          : null,
      };
    },

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async update(args: { where: { issue_id: number }; data: any }): Promise<ResourceIssueDoc> {
      const target = await getStore();
      const issId = Number(args.where.issue_id);
      if (target.mode === "mongo") {
        const current = await target.db
          .collection<ResourceIssueDoc>("issues")
          .findOne({ issue_id: issId });
        let nextRetQty = current?.returned_quantity ?? 0;
        if (typeof args.data.returned_quantity === "number") {
          nextRetQty = args.data.returned_quantity;
        } else if (args.data.returned_quantity?.increment) {
          nextRetQty += Number(args.data.returned_quantity.increment);
        }
        const updateSet: Partial<ResourceIssueDoc> = {
          returned_quantity: nextRetQty,
          return_condition: args.data.return_condition,
          return_recorded_by: args.data.return_recorded_by,
          returned_at: args.data.returned_at,
        };
        await target.db
          .collection("issues")
          .updateOne({ issue_id: issId }, { $set: updateSet });
        const updated = await target.db
          .collection<ResourceIssueDoc>("issues")
          .findOne({ issue_id: issId }, { projection: { _id: 0 } });
        return updated!;
      } else {
        const iss = target.store.issues.find((x) => x.issue_id === issId)!;
        if (typeof args.data.returned_quantity === "number") {
          iss.returned_quantity = args.data.returned_quantity;
        } else if (args.data.returned_quantity?.increment) {
          iss.returned_quantity += Number(args.data.returned_quantity.increment);
        }
        if (args.data.return_condition !== undefined) {
          iss.return_condition = args.data.return_condition;
        }
        if (args.data.return_recorded_by !== undefined) {
          iss.return_recorded_by = args.data.return_recorded_by;
        }
        if (args.data.returned_at !== undefined) {
          iss.returned_at = args.data.returned_at;
        }
        saveFallbackStore(target.store);
        return iss;
      }
    },
  },

  notification: {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async findMany(args?: any): Promise<NotificationDoc[]> {
      const data = await loadAllCollections();
      let list = [...data.notifications];
      if (args?.where?.user_id !== undefined) {
        list = list.filter((n) => n.user_id === Number(args.where.user_id));
      }
      list.sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      return list;
    },

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async create(args: { data: any }): Promise<NotificationDoc> {
      const notification_id = await getNextSequence("notification_id");
      const doc: NotificationDoc = {
        notification_id,
        user_id: Number(args.data.user_id),
        title: args.data.title,
        message: args.data.message,
        is_read: Boolean(args.data.is_read ?? false),
        created_at: new Date(),
      };
      const target = await getStore();
      if (target.mode === "mongo") {
        await target.db.collection("notifications").insertOne({ ...doc });
      } else {
        target.store.notifications.push(doc);
        saveFallbackStore(target.store);
      }
      return doc;
    },

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async updateMany(args: { where: any; data: any }): Promise<{ count: number }> {
      const target = await getStore();
      const where = args.where || {};
      if (target.mode === "mongo") {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const filter: any = {};
        if (where.user_id !== undefined) filter.user_id = Number(where.user_id);
        if (where.notification_id !== undefined)
          filter.notification_id = Number(where.notification_id);
        if (where.is_read !== undefined) filter.is_read = Boolean(where.is_read);
        const res = await target.db
          .collection("notifications")
          .updateMany(filter, { $set: args.data });
        return { count: res.modifiedCount };
      } else {
        let count = 0;
        for (const n of target.store.notifications) {
          if (where.user_id !== undefined && n.user_id !== Number(where.user_id))
            continue;
          if (
            where.notification_id !== undefined &&
            n.notification_id !== Number(where.notification_id)
          )
            continue;
          if (where.is_read !== undefined && n.is_read !== Boolean(where.is_read))
            continue;
          Object.assign(n, args.data);
          count++;
        }
        saveFallbackStore(target.store);
        return { count };
      }
    },
  },
};

export type MongoCollections = typeof mongoCollections;

export const mongoAdapter = {
  ...mongoCollections,
  async $transaction<T>(fn: (tx: MongoCollections) => Promise<T>): Promise<T> {
    return fn(mongoCollections);
  },
};

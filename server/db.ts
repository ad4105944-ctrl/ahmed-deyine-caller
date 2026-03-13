import { eq, and, gte, lte, like, or } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, shops, payments, InsertShop, InsertPayment, Shop, Payment } from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ===== SHOPS OPERATIONS =====

export async function getUserShops(userId: number): Promise<Shop[]> {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(shops).where(eq(shops.userId, userId));
}

export async function createShop(data: InsertShop): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.insert(shops).values(data);
  return 1; // Placeholder - actual ID would be returned by database
}

export async function updateShop(id: number, data: Partial<InsertShop>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(shops).set(data).where(eq(shops.id, id));
}

export async function deleteShop(id: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(shops).where(eq(shops.id, id));
}

// ===== PAYMENTS OPERATIONS =====

export async function getUserPayments(userId: number): Promise<Payment[]> {
  const db = await getDb();
  if (!db) return [];
  
  return db
    .select()
    .from(payments)
    .where(eq(payments.userId, userId));
}

export async function searchPayments(userId: number, query: string): Promise<Payment[]> {
  const db = await getDb();
  if (!db) return [];
  
  const searchPattern = `%${query}%`;
  
  return db
    .select()
    .from(payments)
    .where(
      and(
        eq(payments.userId, userId),
        or(
          like(payments.itemsDescription, searchPattern),
          like(payments.amount, searchPattern)
        )
      )
    );
}

export async function getPaymentsByDateRange(
  userId: number,
  startDate: string,
  endDate: string
): Promise<Payment[]> {
  const db = await getDb();
  if (!db) return [];
  
  return db
    .select()
    .from(payments)
    .where(
      and(
        eq(payments.userId, userId),
        gte(payments.transactionDate, startDate),
        lte(payments.transactionDate, endDate)
      )
    );
}

export async function getPaymentsByShop(userId: number, shopId: number): Promise<Payment[]> {
  const db = await getDb();
  if (!db) return [];
  
  return db
    .select()
    .from(payments)
    .where(
      and(
        eq(payments.userId, userId),
        eq(payments.shopId, shopId)
      )
    );
}

export async function createPayment(data: InsertPayment): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.insert(payments).values(data);
  return 1; // Placeholder - actual ID would be returned by database
}

export async function updatePayment(id: number, data: Partial<InsertPayment>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(payments).set(data).where(eq(payments.id, id));
}

export async function deletePayment(id: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(payments).where(eq(payments.id, id));
}

export async function getPaymentById(id: number): Promise<Payment | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(payments).where(eq(payments.id, id));
  return result[0];
}

// ===== STATISTICS =====

export async function getTotalAmount(userId: number, startDate?: string, endDate?: string): Promise<string> {
  const db = await getDb();
  if (!db) return "0";
  
  let results: Payment[] = [];
  
  if (startDate && endDate) {
    results = await db
      .select()
      .from(payments)
      .where(
        and(
          eq(payments.userId, userId),
          gte(payments.transactionDate, startDate),
          lte(payments.transactionDate, endDate)
        )
      );
  } else {
    results = await db.select().from(payments).where(eq(payments.userId, userId));
  }
  
  const total = results.reduce((sum, p) => sum + parseFloat(p.amount), 0);
  return total.toFixed(2);
}

export async function getPaymentCount(userId: number, startDate?: string, endDate?: string): Promise<number> {
  const db = await getDb();
  if (!db) return 0;
  
  let results: Payment[] = [];
  
  if (startDate && endDate) {
    results = await db
      .select()
      .from(payments)
      .where(
        and(
          eq(payments.userId, userId),
          gte(payments.transactionDate, startDate),
          lte(payments.transactionDate, endDate)
        )
      );
  } else {
    results = await db.select().from(payments).where(eq(payments.userId, userId));
  }
  
  return results.length;
}

/**
 * Production backfill script: migrates the MongoDB database from the origin/main
 * schema to the develop schema.
 *
 * Run with:
 *   ts-node --project tsconfig.seed.json prisma/backfill.ts
 *
 * Each step is idempotent — safe to re-run. A failure in one step does not
 * prevent subsequent steps from running.
 */

import { PrismaClient } from "@prisma/client";
import { format } from "date-fns";

const prisma = new PrismaClient();

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function log(step: string, msg: string) {
  console.log(`[${step}] ${msg}`);
}

function logError(step: string, err: unknown) {
  console.error(`[${step}] ERROR:`, err instanceof Error ? err.message : err);
}

// ---------------------------------------------------------------------------
// Step 1 — Create default group "Innovuze Solutions, Inc."
// ---------------------------------------------------------------------------
async function step1_createDefaultGroup(): Promise<string | null> {
  const STEP = "Step 1 - Create default group";
  try {
    const existing = await prisma.group.findFirst({
      where: { name: "Innovuze Solutions, Inc." },
    });

    if (existing) {
      log(STEP, `Group already exists (id: ${existing.id}). Skipping.`);
      return existing.id;
    }

    const group = await prisma.group.create({
      data: {
        name: "Innovuze Solutions, Inc.",
        email: "contact@innovuze.com",
        address: "Innovuze Solutions, Inc.",
        contactNumber: "N/A",
        isFreeForFirstMainOrder: false,
        isFreeForFirstSideOrder: false,
        isActive: true,
      },
    });

    log(STEP, `Created default group (id: ${group.id}).`);
    return group.id;
  } catch (err) {
    logError(STEP, err);
    return null;
  }
}

// ---------------------------------------------------------------------------
// Step 2 — Backfill users.groupId
// ---------------------------------------------------------------------------
async function step2_backfillUserGroupId(defaultGroupId: string) {
  const STEP = "Step 2 - Backfill users.groupId";
  try {
    const result = await prisma.$runCommandRaw({
      update: "users",
      updates: [
        {
          q: { groupId: { $exists: false } },
          u: { $set: { groupId: { $oid: defaultGroupId } } },
          multi: true,
        },
      ],
    });

    const updated = (result as any).nModified ?? 0;
    log(STEP, `Updated ${updated} user(s) with default groupId.`);
  } catch (err) {
    logError(STEP, err);
  }
}

// ---------------------------------------------------------------------------
// Step 3 — Backfill suppliers.isActive
// ---------------------------------------------------------------------------
async function step3_backfillSupplierIsActive() {
  const STEP = "Step 3 - Backfill suppliers.isActive";
  try {
    const result = await prisma.$runCommandRaw({
      update: "suppliers",
      updates: [
        {
          q: { isActive: { $exists: false } },
          u: { $set: { isActive: true } },
          multi: true,
        },
      ],
    });

    const updated = (result as any).nModified ?? 0;
    log(STEP, `Updated ${updated} supplier(s) with isActive: true.`);
  } catch (err) {
    logError(STEP, err);
  }
}

// ---------------------------------------------------------------------------
// Step 4 — Backfill dishes.actualCost (copy from existing `price` field)
// ---------------------------------------------------------------------------
async function step4_backfillDishActualCost() {
  const STEP = "Step 4 - Backfill dishes.actualCost";
  try {
    // `sellingPrice` is mapped to `price` in MongoDB, so we copy from `price`.
    const result = await prisma.$runCommandRaw({
      update: "dishes",
      updates: [
        {
          q: { actualCost: { $exists: false } },
          u: [{ $set: { actualCost: "$price" } }], // aggregation pipeline update
          multi: true,
        },
      ],
    });

    const updated = (result as any).nModified ?? 0;
    log(STEP, `Updated ${updated} dish(es) with actualCost copied from price.`);
  } catch (err) {
    logError(STEP, err);
  }
}

// ---------------------------------------------------------------------------
// Step 5 — Backfill menus.remainingQuantity
// ---------------------------------------------------------------------------
async function step5_backfillMenuRemainingQuantity() {
  const STEP = "Step 5 - Backfill menus.remainingQuantity";
  try {
    // Find all menus that lack remainingQuantity.
    const menus = await prisma.menu.findMany({
      where: { remainingQuantity: { equals: null as any } },
      select: { id: true, quantity: true },
    });

    // Menus that already have remainingQuantity will not match the null filter,
    // so we use a raw query to be precise.
    const rawMenus = await prisma.$runCommandRaw({
      find: "menus",
      filter: { remainingQuantity: { $exists: false } },
      projection: { _id: 1, quantity: 1 },
    });

    const menuDocs: Array<{ _id: { $oid: string }; quantity: number }> =
      (rawMenus as any).cursor?.firstBatch ?? [];

    if (menuDocs.length === 0) {
      log(STEP, "No menus missing remainingQuantity. Skipping.");
      return;
    }

    // Aggregate total ordered quantities per menuId.
    const orderAgg = await prisma.order.groupBy({
      by: ["menuId"],
      _sum: { quantity: true },
    });

    const orderedByMenuId = new Map(
      orderAgg.map((o) => [o.menuId, o._sum.quantity ?? 0]),
    );

    let updatedCount = 0;
    for (const doc of menuDocs) {
      const menuId = doc._id.$oid;
      const totalOrdered = orderedByMenuId.get(menuId) ?? 0;
      const remaining = Math.max(0, doc.quantity - totalOrdered);

      await prisma.$runCommandRaw({
        update: "menus",
        updates: [
          {
            q: { _id: { $oid: menuId } },
            u: { $set: { remainingQuantity: remaining } },
          },
        ],
      });

      updatedCount++;
    }

    log(STEP, `Updated ${updatedCount} menu(s) with remainingQuantity.`);
  } catch (err) {
    logError(STEP, err);
  }
}

// ---------------------------------------------------------------------------
// Step 6 — Backfill orders.actualPrice (copy from existing dishPrice)
// ---------------------------------------------------------------------------
async function step6_backfillOrderActualPrice() {
  const STEP = "Step 6 - Backfill orders.actualPrice";
  try {
    const result = await prisma.$runCommandRaw({
      update: "orders",
      updates: [
        {
          q: { actualPrice: { $exists: false } },
          u: [{ $set: { actualPrice: "$dishPrice" } }], // aggregation pipeline update
          multi: true,
        },
      ],
    });

    const updated = (result as any).nModified ?? 0;
    log(
      STEP,
      `Updated ${updated} order(s) with actualPrice copied from dishPrice.`,
    );
  } catch (err) {
    logError(STEP, err);
  }
}

// ---------------------------------------------------------------------------
// Step 7 — Backfill orders.orderDate (derived from related menu date)
// ---------------------------------------------------------------------------
async function step7_backfillOrderDate() {
  const STEP = "Step 7 - Backfill orders.orderDate";
  try {
    const rawOrders = await prisma.$runCommandRaw({
      find: "orders",
      filter: { orderDate: { $exists: false } },
      projection: { _id: 1, menuId: 1 },
    });

    const orderDocs: Array<{
      _id: { $oid: string };
      menuId: { $oid: string };
    }> = (rawOrders as any).cursor?.firstBatch ?? [];

    if (orderDocs.length === 0) {
      log(STEP, "No orders missing orderDate. Skipping.");
      return;
    }

    // Collect unique menuIds to fetch in one query.
    const menuIds = [...new Set(orderDocs.map((o) => o.menuId.$oid))];

    const menuDocs = await prisma.menu.findMany({
      where: { id: { in: menuIds } },
      select: { id: true, date: true },
    });

    const dateByMenuId = new Map(
      menuDocs.map((m) => [m.id, format(m.date, "yyyy-MM-dd")]),
    );

    let updatedCount = 0;
    let skippedCount = 0;

    for (const order of orderDocs) {
      const orderId = order._id.$oid;
      const menuId = order.menuId.$oid;
      const orderDate = dateByMenuId.get(menuId);

      if (!orderDate) {
        logError(STEP, `No menu found for order ${orderId} (menuId: ${menuId}). Skipping.`);
        skippedCount++;
        continue;
      }

      await prisma.$runCommandRaw({
        update: "orders",
        updates: [
          {
            q: { _id: { $oid: orderId } },
            u: { $set: { orderDate } },
          },
        ],
      });

      updatedCount++;
    }

    log(
      STEP,
      `Updated ${updatedCount} order(s) with orderDate. Skipped: ${skippedCount}.`,
    );
  } catch (err) {
    logError(STEP, err);
  }
}

// ---------------------------------------------------------------------------
// Step 8 — Create indexes
// ---------------------------------------------------------------------------
async function step8_createIndexes() {
  const STEP = "Step 8 - Create indexes";
  try {
    // users: index on groupId
    await prisma.$runCommandRaw({
      createIndexes: "users",
      indexes: [{ key: { groupId: 1 }, name: "users_groupId_idx" }],
    });
    log(STEP, "Index created: users.groupId.");

    // dishes: index on supplierId
    await prisma.$runCommandRaw({
      createIndexes: "dishes",
      indexes: [{ key: { supplierId: 1 }, name: "dishes_supplierId_idx" }],
    });
    log(STEP, "Index created: dishes.supplierId.");

    // orders: unique compound index on (userId, menuId, orderDate)
    await prisma.$runCommandRaw({
      createIndexes: "orders",
      indexes: [
        {
          key: { userId: 1, menuId: 1, orderDate: 1 },
          name: "orders_userId_menuId_orderDate_unique",
          unique: true,
        },
      ],
    });
    log(STEP, "Unique index created: orders.(userId, menuId, orderDate).");
  } catch (err) {
    logError(STEP, err);
  }
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
async function backfill() {
  console.log("=".repeat(60));
  console.log("Starting production backfill migration...");
  console.log("=".repeat(60));

  const defaultGroupId = await step1_createDefaultGroup();

  if (!defaultGroupId) {
    console.error(
      "\nAborted: could not create or find the default group. " +
        "Steps 2 depends on it. Fix the error above and re-run.",
    );
    process.exit(1);
  }

  await step2_backfillUserGroupId(defaultGroupId);
  await step3_backfillSupplierIsActive();
  await step4_backfillDishActualCost();
  await step5_backfillMenuRemainingQuantity();
  await step6_backfillOrderActualPrice();
  await step7_backfillOrderDate();
  await step8_createIndexes();

  console.log("=".repeat(60));
  console.log("Backfill migration complete.");
  console.log("=".repeat(60));
}

backfill()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (err) => {
    console.error("Unexpected fatal error:", err);
    await prisma.$disconnect();
    process.exit(1);
  });

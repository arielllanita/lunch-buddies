import { getAppConfig } from "@/lib/app-config";
import prisma from "@/prisma/client";
import { Prisma, PrismaClient } from "@prisma/client";
import { DefaultArgs } from "@prisma/client/runtime/library";
import { format, isBefore, parse } from "date-fns";
import { endOfDay } from "date-fns/endOfDay";
import { startOfDay } from "date-fns/startOfDay";
import { sumBy } from "lodash";
import { CreateOrder } from "../order.actions";

type PrismaClientTransaction = Omit<
  PrismaClient<Prisma.PrismaClientOptions, never, DefaultArgs>,
  "$connect" | "$disconnect" | "$on" | "$transaction" | "$use" | "$extends"
>;

/**
 * Returns true if cutoff time is disabled, otherwise it checks if current time is before cutoff
 */
export async function checkCuttOffTime() {
  const cutoffSetting = await getAppConfig("CUTOFF_ENABLE");
  const isCutOffDisabled = typeof cutoffSetting === "string" && cutoffSetting === "false";

  // Ignore time checking if time limit is disabled
  if (isCutOffDisabled) return true;

  const orderTime = new Date();
  const cutoffTimeSetting = (await getAppConfig("ORDER_CUTOFF_TIME")) ?? "10:00:00";
  const cutoffTime = parse(cutoffTimeSetting, "HH:mm:ss", new Date());

  return isBefore(orderTime, cutoffTime);
}

export async function checkIfUserOrdered(userId: string, tx: PrismaClientTransaction) {
  const today = new Date();
  const orders = await tx.order.count({
    where: { userId, createdAt: { gte: startOfDay(today), lte: endOfDay(today) } },
  });

  return orders > 0;
}

export async function checkOrderIfReachedLimit(data: CreateOrder, tx: PrismaClientTransaction) {
  const menu = await tx.menu.findMany({
    where: { id: { in: data.map((order) => order.menuId) } },
    select: { id: true, quantity: true, order: { select: { quantity: true } } },
  });

  const userOrderQuantity = data.reduce<Record<string, number>>((acc, menu) => {
    acc[menu.menuId] = menu.orderQuantity;
    return acc;
  }, {});

  const orders = menu.map((o) => ({
    stock: o.quantity,
    totalOrder: sumBy(o.order, "quantity") + userOrderQuantity[o.id],
  }));

  return orders.some((o) => o.totalOrder > o.stock);
}

export async function createOrders(data: CreateOrder, userId: string, tx: PrismaClientTransaction) {
  // Get all related menu items and their dish details
  const menus = await tx.menu.findMany({
    where: { id: { in: data.map((order) => order.menuId) } },
    select: {
      id: true,
      dish: {
        select: {
          type: true,
          sellingPrice: true,
          actualCost: true,
          supplier: { select: { isFreeMainDish: true, isFreeSideDish: true } },
        },
      },
    },
  });

  // Map menuId to dishPrice for easier lookup
  const menuMap = menus.reduce<Record<string, (typeof menus)[number]["dish"]>>((acc, menu) => {
    acc[menu.id] = menu.dish;
    return acc;
  }, {});

  // Initialize an object to track if the user has already ordered a MAIN or SIDE dish.
  const userOrderTracker = {
    MAIN: false,
    SIDE: false,
  };

  // Get user group data
  const user = await tx.user.findUnique({
    where: { id: userId },
    select: { group: { select: { isFreeForFirstMainOrder: true, isFreeForFirstSideOrder: true } } },
  });

  // Prepare the data with calculated `dishPrice`, `total` and `discount`
  const ordersData = data.map((order) => {
    const menu = menuMap[order.menuId];
    const dishPrice = menu.sellingPrice;
    const actualPrice = menu.actualCost;
    const dishType = menu.type;

    let discount = 0;

    // Check if it's the first order for this dish type (MAIN or SIDE) and if it's applicable
    if (dishType === "MAIN" && !userOrderTracker.MAIN) {
      // discount = menu.supplier.isFreeMainDish ? dishPrice : 0;
      discount = user?.group.isFreeForFirstMainOrder ? dishPrice : 0;
      userOrderTracker.MAIN = true; // Mark as ordered
    } else if (dishType === "SIDE" && !userOrderTracker.SIDE) {
      // discount = menu.supplier.isFreeSideDish ? dishPrice : 0;
      discount = user?.group.isFreeForFirstSideOrder ? dishPrice : 0;
      userOrderTracker.SIDE = true; // Mark as ordered
    }

    const total = dishPrice * order.orderQuantity - discount;

    return {
      menuId: order.menuId,
      quantity: order.orderQuantity,
      note: order.note,
      dishPrice,
      actualPrice,
      discount,
      total,
      userId,
      orderDate: format(new Date(), "yyyy-MM-dd"),
    };
  });

  // Insert the orders into the database
  await tx.order.createMany({
    data: ordersData,
  });
}

export async function getOrdersByDateRange(arg: { startDate: Date; endDate: Date }) {
  const orders = await prisma.order.findMany({
    where: { createdAt: { gte: startOfDay(arg.startDate), lte: endOfDay(arg.endDate) } },
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { firstName: true, lastName: true, email: true } },
      menu: { include: { dish: { include: { supplier: true } } } },
    },
  });

  return orders;
}

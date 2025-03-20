"use server";

import { auth_options } from "@/lib/auth_options";
import prisma from "@/prisma/client";
import { endOfDay } from "date-fns/endOfDay";
import { startOfDay } from "date-fns/startOfDay";
import { getServerSession } from "next-auth";
import {
  checkIfUserOrdered,
  checkOrderIfReachedLimit,
  createOrders,
  getOrdersByDateRange,
  checkCuttOffTime,
} from "./services/order";

export async function getUserOrders() {
  const session = await getServerSession(auth_options);
  const userId = session!.user.id as string;

  const today = new Date();

  const orders = await prisma.order.findMany({
    where: { createdAt: { gte: startOfDay(today), lte: endOfDay(today) }, userId },
    include: { menu: { include: { dish: true } } },
  });

  return orders;
}

export type CreateOrder = { menuId: string; orderQuantity: number; note: string }[];

export async function createOrder(
  data: CreateOrder
): Promise<{ status: "error" | "success"; msg: string }> {
  return await prisma.$transaction(async (tx) => {
    const session = await getServerSession(auth_options);
    const userId = session!.user.id as string;

    const isOrderTimeValid = await checkCuttOffTime();
    if (!isOrderTimeValid) {
      return {
        status: "error",
        msg: "Sorry, we're not accepting orders as it's past the cutoff time.",
      };
    }

    const isUserHasOrders = await checkIfUserOrdered(userId, tx);
    if (isUserHasOrders) {
      return { status: "error", msg: "You have already submitted your order" };
    }

    const isDishNotAvailable = await checkOrderIfReachedLimit(data, tx);
    if (isDishNotAvailable) {
      return { status: "error", msg: "Your order reached the maximum quantity" };
    }

    await createOrders(data, userId, tx);

    return { status: "success", msg: "Order successfully added" };
  });
}

export async function getOrderSummary(arg: { startDate: Date; endDate: Date; term?: string }) {
  const orders = await getOrdersByDateRange(arg);

  return orders;
}

export async function removeOrder(
  orderId: string
): Promise<{ status: "error" | "success"; msg: string }> {
  const session = await getServerSession(auth_options);
  const userId = session!.user.id as string;

  const isOrderTimeValid = await checkCuttOffTime();
  if (!isOrderTimeValid) {
    return {
      status: "error",
      msg: "Cannot delete order beyond cutoff time",
    };
  }

  const order = await prisma.order.findUnique({ where: { id: orderId }, select: { userId: true } });

  if (order?.userId !== userId) {
    return { status: "error", msg: "Error deleting order" };
  }

  await prisma.order.delete({ where: { id: orderId } });

  return { status: "success", msg: "Order deleted succesfully" };
}

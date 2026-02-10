"use server";

import { auth_options } from "@/lib/auth-options";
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
import { Prisma } from "@prisma/client";

export async function getUserOrders(filter: Prisma.OrderWhereInput = {}) {
  const session = await getServerSession(auth_options);
  const userId = session!.user.id as string;

  const today = new Date();

  const orders = await prisma.order.findMany({
    where: { createdAt: { gte: startOfDay(today), lte: endOfDay(today) }, userId, ...filter },
    include: { menu: { include: { dish: true } } },
  });

  return orders;
}

export type CreateOrder = { menuId: string; orderQuantity: number; note: string }[];

export async function createOrder(
  data: CreateOrder,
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
  orderId: string,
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

  const orderToRemove = await prisma.order.findUnique({
    where: { id: orderId },
    include: { menu: { include: { dish: true } } },
  });

  if (orderToRemove?.userId !== userId) {
    return { status: "error", msg: "Error deleting order" };
  }

  // Check if order is discounted
  if (orderToRemove.discount > 0) {
    // If discount is applied, check if user has another order with the same dish type
    const userOrders = await getUserOrders({
      menu: { dish: { type: orderToRemove.menu.dish.type } },
      NOT: { id: orderId },
    });

    if (userOrders.length > 0) {
      // Apply the discount on the first the same type of order
      await prisma.order.update({
        where: { id: userOrders[0].id },
        data: {
          discount: userOrders[0].dishPrice,
          total: userOrders[0].total - userOrders[0].dishPrice,
        },
      });
    }
  }

  await prisma.order.delete({ where: { id: orderId } });

  return { status: "success", msg: "Order deleted succesfully" };
}

"use server";

import { auth_options } from "@/lib/auth-options";
import prisma from "@/prisma/client";
import { Prisma } from "@prisma/client";
import { endOfDay } from "date-fns/endOfDay";
import { startOfDay } from "date-fns/startOfDay";
import { getServerSession } from "next-auth";
import {
  checkCuttOffTime,
  checkIfUserOrdered,
  createOrders,
  getOrdersByDateRange,
} from "./services/order";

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
  try {
    return await prisma.$transaction(async (tx) => {
      const session = await getServerSession(auth_options);
      if (!session?.user?.id) {
        throw new Error("UNAUTHORIZED");
      }

      const userId = session.user.id;

      const isOrderTimeValid = await checkCuttOffTime();
      if (!isOrderTimeValid) {
        // Throwing instead of returning — so the transaction aborts cleanly
        throw new Error("CUTOFF_TIME");
      }

      const isUserHasOrders = await checkIfUserOrdered(userId, tx);
      if (isUserHasOrders) {
        throw new Error("ALREADY_ORDERED");
      }

      // Atomically decrement remainingQuantity for each menu item
      for (const order of data) {
        const result = await tx.menu.updateMany({
          where: {
            id: order.menuId,
            remainingQuantity: { gte: order.orderQuantity },
          },
          data: {
            remainingQuantity: { decrement: order.orderQuantity },
          },
        });

        if (result.count === 0) {
          // This throw rolls back ALL previous decrements in this transaction
          throw new Error("QUANTITY_EXCEEDED");
        }
      }

      await createOrders(data, userId, tx);

      return { status: "success" as const, msg: "Order successfully added" };
    });
  } catch (error) {
    // Map thrown errors to user-friendly responses
    if (error instanceof Error) {
      switch (error.message) {
        case "CUTOFF_TIME":
          return {
            status: "error",
            msg: "Sorry, we're not accepting orders as it's past the cutoff time.",
          };
        case "ALREADY_ORDERED":
          return { status: "error", msg: "You have already submitted your order" };
        case "QUANTITY_EXCEEDED":
          return { status: "error", msg: "Your order reached the maximum quantity" };
        case "UNAUTHORIZED":
          return { status: "error", msg: "Unauthorized" };
      }
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { status: "error", msg: "You have already submitted your order" };
    }
    throw error; // Re-throw unexpected errors
  }
}

export async function getOrderSummary(arg: { startDate: Date; endDate: Date; term?: string }) {
  const orders = await getOrdersByDateRange(arg);

  return orders;
}

export async function removeOrder(
  orderId: string,
): Promise<{ status: "error" | "success"; msg: string }> {
  try {
    return await prisma.$transaction(async (tx) => {
      const session = await getServerSession(auth_options);
      const userId = session!.user.id as string;

      const isOrderTimeValid = await checkCuttOffTime();
      if (!isOrderTimeValid) {
        throw new Error("CUTOFF_TIME");
      }

      const user = await tx.user.findUnique({
        where: { id: userId },
        select: {
          isActive: true,
          group: { select: { isActive: true } },
        },
      });
      if (!user?.isActive || !user?.group?.isActive) {
        throw new Error("UNAUTHORIZED");
      }

      const orderToRemove = await tx.order.findUnique({
        where: { id: orderId },
        include: { menu: { include: { dish: true } } },
      });

      if (!orderToRemove || orderToRemove.userId !== userId) {
        throw new Error("UNAUTHORIZED");
      }

      // Check if order is discounted
      if (orderToRemove.discount > 0) {
        // If discount is applied, check if user has another order with the same dish type
        const today = new Date();
        const userOrders = await tx.order.findMany({
          where: {
            createdAt: { gte: startOfDay(today), lte: endOfDay(today) },
            userId,
            menu: { dish: { type: orderToRemove.menu.dish.type } },
            NOT: { id: orderId },
          },
          include: { menu: { include: { dish: true } } },
        });

        if (userOrders.length > 0) {
          // Apply the discount on the first the same type of order
          await tx.order.update({
            where: { id: userOrders[0].id },
            data: {
              discount: userOrders[0].dishPrice,
              total: userOrders[0].total - userOrders[0].dishPrice,
            },
          });
        }
      }

      await tx.order.delete({ where: { id: orderId } });

      // Increment the remaining quantity back after order is deleted
      await tx.menu.update({
        where: { id: orderToRemove.menuId },
        data: { remainingQuantity: { increment: orderToRemove.quantity } },
      });

      return { status: "success" as const, msg: "Order deleted succesfully" };
    });
  } catch (error) {
    // Map thrown errors to user-friendly responses
    if (error instanceof Error) {
      switch (error.message) {
        case "CUTOFF_TIME":
          return {
            status: "error",
            msg: "Cannot delete order beyond cutoff time",
          };
        case "UNAUTHORIZED":
          return { status: "error", msg: "Error deleting order" };
      }
    }
    throw error; // Re-throw unexpected errors
  }
}

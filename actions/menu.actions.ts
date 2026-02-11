// See prisma generated types https://www.prisma.io/docs/orm/prisma-client/type-safety

"use server";

import prisma from "@/prisma/client";
import { Prisma } from "@prisma/client";
import { endOfDay } from "date-fns/endOfDay";
import { startOfDay } from "date-fns/startOfDay";
import { sumBy } from "lodash";

export async function getMenus(options?: Prisma.MenuWhereInput) {
  const menus = await prisma.menu.findMany({ where: options, include: { dish: true } });
  return menus;
}

export async function createMenu(data: Prisma.MenuCreateManyInput[]) {
  const menu = await prisma.menu.createMany({ data });
  return menu;
}

export async function updateMenu(data: { id: string; quantity: number }[]) {
  for (const element of data) {
    const currentMenu = await prisma.menu.findUnique({ where: { id: element.id } });
    if (!currentMenu) continue;

    const delta = element.quantity - currentMenu.quantity;

    await prisma.menu.update({
      where: { id: element.id },
      data: {
        quantity: element.quantity,
        remainingQuantity: { increment: delta },
      },
    });
  }
}

export async function removeMenuByDate(date: Date) {
  const menus = prisma.menu.deleteMany({
    where: { date: { gte: startOfDay(date), lte: endOfDay(date) } },
  });
  return menus;
}

export async function getMenuToday() {
  const today = new Date();
  const response = await prisma.menu.findMany({
    where: { date: { gte: startOfDay(today), lte: endOfDay(today) } },
    include: {
      _count: { select: { order: true } },
      dish: { include: { supplier: true } },
      order: true,
    },
  });

  const menus = response.map((item) => ({
    ...item,
    totalOrder: sumBy(item.order, "quantity"),
  }));

  return menus;
}

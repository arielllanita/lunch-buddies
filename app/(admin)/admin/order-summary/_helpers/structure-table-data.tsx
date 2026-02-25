import { groupBy } from "lodash";
import { format } from "date-fns/format";
import { Prisma } from "@prisma/client";

type Orders = Prisma.OrderGetPayload<{
  include: {
    user: { select: { firstName: true; lastName: true; email: true } };
    menu: { include: { dish: { include: { supplier: true } } } };
  };
}>;

export const structureTableData = (orders: Orders[]) => {
  const ordersByEmail = groupBy(orders, (order) => order.user.email);

  const newOrderStructure = Object.keys(ordersByEmail).flatMap((email) => {
    const userOrders = ordersByEmail[email];
    const user = userOrders[0].user;

    const dishesByType = ["MAIN", "SIDE", "EXTRA"].reduce<Record<string, typeof userOrders>>(
      (acc, type) => {
        acc[type] = userOrders.filter((order) => order.menu.dish.type === type);
        return acc;
      },
      {},
    );

    const maxLength = Math.max(
      dishesByType["MAIN"].length,
      dishesByType["SIDE"].length,
      dishesByType["EXTRA"].length,
    );

    return Array.from({ length: maxLength }, (_, i) => {
      const getDish = (type: string) => {
        const dish = dishesByType[type][i];
        if (!dish) return;

        return {
          name: dish.menu.dish.name,
          quantity: dish.quantity,
          remarks: dish.note,
          amount: dish.dishPrice,
          date: dish.createdAt,
        };
      };
      const mainDish = getDish("MAIN");
      const sideDish = getDish("SIDE");
      const extraDish = getDish("EXTRA");

      return {
        dateObj: mainDish?.date ?? sideDish?.date ?? extraDish?.date!,
        date: format(mainDish?.date ?? sideDish?.date ?? extraDish?.date!, "PP"),
        orderTime: format(mainDish?.date ?? sideDish?.date ?? extraDish?.date!, "pp"),
        user: {
          id: userOrders[0].userId,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
        },
        mainDish,
        sideDish,
        extraDish,
      };
    });
  });

  return newOrderStructure;
};

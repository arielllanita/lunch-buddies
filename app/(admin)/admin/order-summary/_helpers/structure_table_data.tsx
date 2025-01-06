import { groupBy } from "lodash";
import { type getOrderSummary } from "@/actions/order.actions";

type Orders = Awaited<ReturnType<typeof getOrderSummary>>;

export const structureTableData = (orders: Orders) => {
  const groupedOrders = groupBy(orders, (order) => order.user.email);

  const newOrderStructure = Object.keys(groupedOrders).flatMap((email) => {
    const userOrders = groupedOrders[email];
    const user = userOrders[0].user;

    const dishesByType = ["MAIN", "SIDE", "EXTRA"].reduce<Record<string, typeof userOrders>>(
      (acc, type) => {
        acc[type] = userOrders.filter((order) => order.menu.dish.type === type);
        return acc;
      },
      {}
    );

    const maxLength = Math.max(
      dishesByType["MAIN"].length,
      dishesByType["SIDE"].length,
      dishesByType["EXTRA"].length
    );

    return Array.from({ length: maxLength }, (_, i) => {
      const createDish = (type: string) => {
        const dish = dishesByType[type][i];

        if (!dish) return null;
        return {
          name: dish.menu.dish.name,
          quantity: dish.quantity,
          remarks: dish.note,
        };
      };

      return {
        user: {
          id: userOrders[0].userId,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
        },
        mainDish: createDish("MAIN"),
        sideDish: createDish("SIDE"),
        extraDish: createDish("EXTRA"),
      };
    });
  });

  return newOrderStructure;
};

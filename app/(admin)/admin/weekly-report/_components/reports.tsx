import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { priceFormat } from "@/lib/utils";
import { Prisma } from "@prisma/client";
import { format } from "date-fns/format";
import { groupBy, uniqBy } from "lodash";

type ReportsProps = {
  orders: Prisma.OrderGetPayload<{
    include: {
      user: {
        select: {
          firstName: true;
          lastName: true;
          email: true;
          group: {
            select: {
              id: true;
              name: true;
              isFreeForFirstMainOrder: true;
              isFreeForFirstSideOrder: true;
            };
          };
        };
      };
      menu: { include: { dish: { include: { supplier: true } } } };
    };
  }>[];
};

export default function Reports({ orders }: ReportsProps) {
  const nameList = orders.map((o) => ({
    id: o.id,
    date: format(o.createdAt, "yyyy-MM-dd"),
    name: `${o.user.firstName} ${o.user.lastName}`,
  }));

  let numOfEmployeesGrandTotal = 0;
  let actualCostGrandTotal = 0;
  let discountGrandTotal = 0;
  let sellingPriceGrandTotal = 0;
  let profitGrandTotal = 0;

  const ordersByDateGroup = groupBy(orders, (o) => format(o.createdAt, "yyyy-MM-dd"));

  const summaryList = Object.keys(ordersByDateGroup).flatMap((key) => {
    const ordersByDate = ordersByDateGroup[key];

    const totals = ordersByDate
      // .filter((o) => ["MAIN", "SIDE"].includes(o.menu.dish.type))
      .reduce(
        (acc, order) => {
          // Sales (selling price before discount)
          acc.sellingPrice += order.dishPrice;
          // Cost
          acc.actualCost += order.actualPrice;
          // Discount
          acc.discount += order.discount;
          // Total revenue (after discount)
          acc.total += order.total;

          // NOTE: in case of multi-dish discount update this (currently we have free first main and side meal discount)
          let profitFromDiscount = order.discount - order.actualPrice;
          profitFromDiscount = profitFromDiscount > 0 ? profitFromDiscount : 0;

          let profitFromActualPrice = order.dishPrice - order.actualPrice;
          profitFromActualPrice = profitFromActualPrice > 0 ? profitFromActualPrice : 0;
          profitFromActualPrice = profitFromActualPrice * order.quantity;

          // let profit = order.total - profitFromDiscount - profitFromActualPrice;
          let profit = profitFromActualPrice - profitFromDiscount;
          profit = profit > 0 ? profit : 0;
          acc.profit += profit;

          return acc;
        },
        { actualCost: 0, sellingPrice: 0, discount: 0, total: 0, profit: 0 },
      );

    const numOfEmployees = uniqBy(ordersByDate, (o) => o.userId).length;

    numOfEmployeesGrandTotal += numOfEmployees;
    actualCostGrandTotal += totals.actualCost;
    discountGrandTotal += totals.discount;
    sellingPriceGrandTotal += totals.sellingPrice;
    profitGrandTotal += totals.profit;

    return {
      date: key,
      numOfEmployees,
      actualCost: totals.actualCost,
      sellingPrice: totals.sellingPrice,
      profit: totals.profit,
    };
  });

  return (
    <Card>
      <CardContent className="px-3 py-4">
        <div className="grid grid-cols-3 gap-4">
          <div>
            <h1 className="text-3xl mb-4">Orders List</h1>
            <ScrollArea className="h-[580px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Name</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {nameList.map((o) => (
                    <TableRow key={o.id}>
                      <TableCell>{o.date}</TableCell>
                      <TableCell>{o.name}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
          </div>

          <div className="col-span-2">
            <h1 className="text-3xl mb-4">Summary</h1>
            <ScrollArea className="h-[580px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead># of Emps</TableHead>
                    <TableHead>Sales</TableHead>
                    <TableHead>Cost</TableHead>
                    <TableHead>Profit</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {summaryList.map((o) => (
                    <TableRow key={o.date}>
                      <TableCell>{o.date}</TableCell>
                      <TableCell>{o.numOfEmployees}</TableCell>
                      <TableCell>{priceFormat(o.sellingPrice)}</TableCell>
                      <TableCell>{priceFormat(o.actualCost)}</TableCell>
                      <TableCell>{priceFormat(o.profit)}</TableCell>
                    </TableRow>
                  ))}

                  {summaryList.length > 0 && (
                    <TableRow className="bg-[color:#5E852B] hover:bg-[color:#5E852B]">
                      <TableCell className="font-bold text-white">GRAND TOTAL</TableCell>
                      <TableCell className="font-bold text-white">
                        {numOfEmployeesGrandTotal}
                      </TableCell>
                      <TableCell className="font-bold text-white">
                        {priceFormat(sellingPriceGrandTotal)}
                      </TableCell>
                      <TableCell className="font-bold text-white">
                        {priceFormat(actualCostGrandTotal)}
                      </TableCell>
                      <TableCell className="font-bold text-white">
                        {priceFormat(profitGrandTotal)}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </ScrollArea>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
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
        <h1 className="text-3xl">Summary</h1>
        <h2 className="text-muted-foreground text-sm mb-4">Excluding the Free Meal Discount</h2>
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
            {summaryList.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center">
                  <span className="text-muted-foreground">No data found.</span>
                </TableCell>
              </TableRow>
            ) : (
              <>
                {summaryList.map((o) => (
                  <TableRow key={o.date}>
                    <TableCell>{o.date}</TableCell>
                    <TableCell>{o.numOfEmployees}</TableCell>
                    <TableCell>{priceFormat(o.sellingPrice)}</TableCell>
                    <TableCell>{priceFormat(o.actualCost)}</TableCell>
                    <TableCell>{priceFormat(o.profit)}</TableCell>
                  </TableRow>
                ))}
              </>
            )}
          </TableBody>
          {summaryList.length > 0 && (
            <TableFooter className="bg-[color:#5E852B] hover:bg-[color:#5E852B]">
              <TableRow>
                <TableCell className="font-bold text-white">GRAND TOTAL</TableCell>
                <TableCell className="font-bold text-white">{numOfEmployeesGrandTotal}</TableCell>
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
            </TableFooter>
          )}
        </Table>
      </CardContent>
    </Card>
  );
}

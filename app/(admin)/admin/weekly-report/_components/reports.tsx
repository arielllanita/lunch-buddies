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
        select: { firstName: true, lastName: true, email: true, group: { select: { name: true } } },
      },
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
  let sellingPriceGrandTotal = 0;
  let profitGrandTotal = 0;

  const ordersByDateGroup = groupBy(orders, (o) => format(o.createdAt, "yyyy-MM-dd"));

  const summaryList = Object.keys(ordersByDateGroup).flatMap((key) => {
    const ordersByDate = ordersByDateGroup[key];

    const totals = ordersByDate.reduce(
      (acc, order) => {
        acc.actualCost += order.actualPrice;
        acc.sellingPrice += order.dishPrice;

        return acc;
      },
      { actualCost: 0, sellingPrice: 0 },
    );

    const numOfEmployees = uniqBy(ordersByDate, (o) => o.userId).length;

    const actualPrices = ordersByDate.map((x) => x.actualPrice);
    const actualCost = getMinMax(actualPrices);

    const dishPrices = ordersByDate.map((x) => x.dishPrice);
    const sellingPrice = getMinMax(dishPrices);

    const profit = totals.sellingPrice - totals.actualCost;

    numOfEmployeesGrandTotal += numOfEmployees;
    actualCostGrandTotal += totals.actualCost;
    sellingPriceGrandTotal += totals.sellingPrice;
    profitGrandTotal += profit;

    return {
      date: key,
      numOfEmployees,
      actualCost,
      sellingPrice,
      profit,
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
                      <TableCell>
                        {typeof o.sellingPrice === "number" ? (
                          priceFormat(o.sellingPrice)
                        ) : (
                          <>&#8369;{o.sellingPrice}</>
                        )}
                      </TableCell>
                      <TableCell>
                        {typeof o.actualCost === "number" ? (
                          priceFormat(o.actualCost)
                        ) : (
                          <>&#8369;{o.actualCost}</>
                        )}
                      </TableCell>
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

const getMinMax = (numbers: number[]) => {
  const max = Math.max.apply(null, numbers);
  const min = Math.min.apply(null, numbers);
  return max === min ? max.toString() : `${min}-${max}`;
};

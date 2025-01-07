import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Prisma } from "@prisma/client";
import { ScrollArea } from "@/components/ui/scroll-area";
import { format } from "date-fns/format";
import { groupBy, sumBy, uniqBy } from "lodash";

export default function Reports({
  orders,
}: {
  orders: Prisma.OrderGetPayload<{
    include: {
      user: { select: { firstName: true; lastName: true; email: true } };
      menu: { include: { dish: { include: { supplier: true } } } };
    };
  }>[];
  startDate: Date;
  endDate: Date;
}) {
  const nameList = orders.map((o) => ({
    id: o.id,
    date: format(o.createdAt, "yyyy-MM-dd"),
    name: `${o.user.firstName} ${o.user.lastName}`,
  }));

  const ordersByDateGroup = groupBy(orders, (o) => format(o.createdAt, "yyyy-MM-dd"));

  const summaryList = Object.keys(ordersByDateGroup).flatMap((key) => {
    const ordersByDate = ordersByDateGroup[key];

    const numOfEmployees = uniqBy(ordersByDate, (o) => o.userId).length;
    const extraOrderAmount = sumBy(
      ordersByDate.filter((o) => o.menu.dish.type === "EXTRA"),
      (o) => o.total
    );
    const totalAmount = 0;

    return {
      date: key,
      numOfEmployees,
      extraOrderAmount,
      totalAmount,
    };
  });

  // console.clear();
  // console.log("ordersByDateGroup", ordersByDateGroup);
  // console.log("summaryList", summaryList);

  return (
    <Card>
      <CardContent className="px-3 py-4">
        <div className="grid grid-cols-3 gap-4">
          <div>
            <h1 className="text-3xl mb-4">Orders List</h1>
            <ScrollArea className="h-[420px]">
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
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead># of Employees</TableHead>
                  <TableHead>Extra Order Amount</TableHead>
                  <TableHead>Total Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {summaryList.map((o) => (
                  <TableRow key={o.date}>
                    <TableCell>{o.date}</TableCell>
                    <TableCell>{o.numOfEmployees}</TableCell>
                    <TableCell>&#x20B1;{o.extraOrderAmount.toFixed(2)}</TableCell>
                    <TableCell>&#x20B1;{o.totalAmount.toFixed(2)}</TableCell>
                  </TableRow>
                ))}

                {orders.length > 1 && (
                  <TableRow className="bg-[color:#5E852B] hover:bg-[color:#5E852B]">
                    <TableCell>
                      <span className="font-bold text-white">GRAND TOTAL</span>
                    </TableCell>
                    <TableCell>
                      <span className="font-bold text-white">
                        {uniqBy(orders, "userId").length}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="font-bold text-white">
                        &#x20B1;
                        {sumBy(
                          orders.filter((o) => o.menu.dish.type === "EXTRA"),
                          (o) => o.total
                        ).toFixed(2)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="font-bold text-white">&#x20B1;{0}</span>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

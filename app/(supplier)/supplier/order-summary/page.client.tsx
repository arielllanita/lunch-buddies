"use client";

import { structureTableData } from "@/app/(admin)/admin/order-summary/_helpers/structure-table-data";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type Props = {
  orders: ReturnType<typeof structureTableData>;
};

export default function PageClient({ orders }: Props) {
  const sortedOrders = [...orders].sort(
    (a, b) => new Date(b.dateObj).getTime() - new Date(a.dateObj).getTime(),
  );
  const hasSideDish = orders.some((order) => order.sideDish && order.sideDish.quantity > 0);

  return (
    <div className="container flex flex-col gap-6 py-7 m-auto">
      <h1 className="text-2xl font-bold mx-3 md:mx-0">Order Summary</h1>
      <Card>
        <CardContent className="px-3 py-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Main Dish</TableHead>
                <TableHead>Main Dish Quantity</TableHead>
                <TableHead>Main Dish Remarks</TableHead>
                {hasSideDish && <TableHead>Side Dish</TableHead>}
                {hasSideDish && <TableHead>Side Dish Quantity</TableHead>}
                {hasSideDish && <TableHead>Side Dish Remarks</TableHead>}
                <TableHead>Extra Dish</TableHead>
                <TableHead>Extra Dish Quantity</TableHead>
                <TableHead>Extra Dish Remarks</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedOrders.map((order, index) => (
                <TableRow key={index}>
                  <TableCell>{order.date}</TableCell>
                  <TableCell>
                    {order.user.firstName} {order.user.lastName}
                  </TableCell>
                  <TableCell>{order.mainDish?.name}</TableCell>
                  <TableCell>{order.mainDish?.quantity}</TableCell>
                  <TableCell>{order.mainDish?.remarks}</TableCell>
                  {hasSideDish && <TableCell>{order.sideDish?.name}</TableCell>}
                  {hasSideDish && <TableCell>{order.sideDish?.quantity}</TableCell>}
                  {hasSideDish && <TableCell>{order.sideDish?.remarks}</TableCell>}
                  <TableCell>{order.extraDish?.name}</TableCell>
                  <TableCell>{order.extraDish?.quantity}</TableCell>
                  <TableCell>{order.extraDish?.remarks}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

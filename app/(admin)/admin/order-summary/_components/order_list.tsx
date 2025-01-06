"use client";

import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { type structureTableData } from "../_helpers/structure_table_data";

type OrderListProps = {
  orders: ReturnType<typeof structureTableData>;
};

export default function OrderList({ orders }: OrderListProps) {
  return (
    <Card>
      <CardContent className="px-3 py-4">
        <h1 className="text-3xl mb-4">Orders List</h1>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Main Dish</TableHead>
              <TableHead>Qty</TableHead>
              <TableHead>Remarks</TableHead>
              <TableHead>Side Dish</TableHead>
              <TableHead>Qty</TableHead>
              <TableHead>Remarks</TableHead>
              <TableHead>Extra Dish</TableHead>
              <TableHead>Qty</TableHead>
              <TableHead>Remarks</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((o, index) => (
              <TableRow key={index}>
                <TableCell>
                  {o.user.firstName} {o.user.lastName}
                </TableCell>
                <TableCell>{o.mainDish?.name}</TableCell>
                <TableCell>{o.mainDish?.quantity}</TableCell>
                <TableCell>{o.mainDish?.remarks}</TableCell>
                <TableCell>{o.sideDish?.name}</TableCell>
                <TableCell>{o.sideDish?.quantity}</TableCell>
                <TableCell>{o.sideDish?.remarks}</TableCell>
                <TableCell>{o.extraDish?.name}</TableCell>
                <TableCell>{o.extraDish?.quantity}</TableCell>
                <TableCell>{o.extraDish?.remarks}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

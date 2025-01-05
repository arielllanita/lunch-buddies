import { type getOrderSummary } from "@/actions/order.actions";
import { Card, CardContent } from "@/components/ui/card";
import React from "react";

type OrderListProps = {
  orders: Awaited<ReturnType<typeof getOrderSummary>>;
};

export default function OrderList({ orders }: OrderListProps) {
  return (
    <Card>
      <CardContent className="px-3 py-4">
        <h1 className="text-3xl mb-4">Orders List</h1>
      </CardContent>
    </Card>
  );
}

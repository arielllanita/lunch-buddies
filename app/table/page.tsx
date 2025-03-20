"use client";

import { ClientDataTable } from "@/components/client-data-table";
import { Card, CardContent } from "@/components/ui/card";
import { ColumnDef } from "@tanstack/react-table";

type Order = {
  name: string;
  price: number;
};

export default function Table() {
  const orders: Order[] = [...Array(25).keys()].map((i) => ({
    name: `Product ${i}`,
    price: i * 23,
  }));

  const columns: ColumnDef<Order>[] = [
    {
      accessorKey: "name",
      header: "Product Name",
    },
    {
      accessorKey: "price",
      header: "Product Price",
    },
  ];

  return (
    <div className="flex justify-center items-center">
      <Card className="w-[700px]">
        <CardContent className="px-3 py-4">
          <ClientDataTable columns={columns} data={orders} />
        </CardContent>
      </Card>
    </div>
  );
}

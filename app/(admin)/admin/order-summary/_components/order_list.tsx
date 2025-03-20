"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown } from "lucide-react";
import { type structureTableData } from "../_helpers/structure_table_data";
import { ClientDataTable } from "@/components/client-data-table";

type OrderListProps = {
  orders: ReturnType<typeof structureTableData>;
};

export default function OrderList({ orders }: OrderListProps) {
  const columns: ColumnDef<(typeof orders)[number]>[] = [
    {
      id: "userName",
      accessorFn: (row) => `${row.user.firstName} ${row.user.lastName}`,
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => {
              const direction = column.getIsSorted();

              if (direction === "desc") {
                column.clearSorting();
              } else {
                column.toggleSorting(direction === "asc");
              }
            }}
            className="hover:bg-inherit hover:text-inherit"
          >
            Name
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
    },
    {
      id: "mainDish",
      accessorFn: (row) => row.mainDish?.name ?? "",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => {
              const direction = column.getIsSorted();

              if (direction === "desc") {
                column.clearSorting();
              } else {
                column.toggleSorting(direction === "asc");
              }
            }}
            className="hover:bg-inherit hover:text-inherit"
          >
            Main Dish
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
    },
    {
      id: "mainDishQuantity",
      accessorFn: (row) => row.mainDish?.quantity ?? "",
      header: "Qty",
    },
    {
      id: "mainDishRemarks",
      accessorFn: (row) => row.mainDish?.remarks ?? "",
      header: "Remarks",
    },
    {
      id: "sideDish",
      accessorFn: (row) => row.sideDish?.name ?? "",
      header: "Side Dish",
    },
    {
      id: "sideDishQuantity",
      accessorFn: (row) => row.sideDish?.quantity ?? "",
      header: "Qty",
    },
    {
      id: "sideDishRemarks",
      accessorFn: (row) => row.sideDish?.remarks ?? "",
      header: "Remarks",
    },
    {
      id: "extraDish",
      accessorFn: (row) => row.extraDish?.name ?? "",
      header: "Extra Dish",
    },
    {
      id: "extraDishQuantity",
      accessorFn: (row) => row.extraDish?.quantity ?? "",
      header: "Qty",
    },
    {
      id: "extraDishRemarks",
      accessorFn: (row) => row.extraDish?.remarks ?? "",
      header: "Remarks",
    },
  ];

  return (
    <Card>
      <CardContent className="px-3 py-4">
        <h1 className="text-3xl mb-4">Orders List</h1>
        <ClientDataTable columns={columns} data={orders} />
      </CardContent>
    </Card>
  );
}

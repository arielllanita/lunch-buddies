import { DataTable } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal } from "lucide-react";
import React from "react";

export default async function Page({
  searchParams: { page, page_size: size },
}: {
  searchParams: Record<"page" | "page_size", string>;
}) {
  const columns: ColumnDef<{ userId: number; id: number; title: string; body: string }>[] = [
    {
      accessorKey: "id",
      header: "Id",
    },
    {
      accessorKey: "userId",
      header: "User Id",
    },
    {
      accessorKey: "title",
      header: "Title",
    },
    {
      accessorKey: "body",
      header: "Body",
    },
    {
      id: "actions",
      cell: ({ row }) => {
        const order = row.original;

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuItem
                onClick={() => navigator.clipboard.writeText(order.userId.toString())}
              >
                Copy order ID
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>View customer</DropdownMenuItem>
              <DropdownMenuItem>View payment details</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  const response = await fetch(
    `https://jsonplaceholder.typicode.com/posts?_start=${page || 1}&_limit=${size || 10}`
  );
  const totalCount = Number.parseInt(response.headers.get("X-Total-Count") ?? "0");
  const data = await response.json();

  return (
    <div className="h-screen p-4">
      <Card>
        <CardHeader>
          <CardTitle>Data Table Demo</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable columns={columns} data={data} totalItems={totalCount} />
        </CardContent>
      </Card>
    </div>
  );
}

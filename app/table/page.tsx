import { DataTable } from "@/components/data-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ColumnDef } from "@tanstack/react-table";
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

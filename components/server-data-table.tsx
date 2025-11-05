"use client";

import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
} from "@tanstack/react-table";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { useState } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "./ui/button";

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  // total number of rows available on the server (used to compute total pages)
  totalCount: number;
}

export function ServerDataTable<TData, TValue>({
  columns,
  data,
  totalCount,
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = useState<SortingState>([]);

  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  // Read page and pageSize from URL query params (defaults: page=1, pageSize=10)
  const page = Number(searchParams?.get("page") ?? "1");
  const pageSize = Number(searchParams?.get("pageSize") ?? "10");

  // For server pagination we initialize the table pagination state from the URL.
  // compute page count from the total count & pageSize. If totalCount is 0, pageCount is 0.
  const pageCount = totalCount > 0 ? Math.ceil(totalCount / pageSize) : 0;

  const table = useReactTable({
    data,
    columns,
    state: { sorting, pagination: { pageIndex: Math.max(0, page - 1), pageSize } },
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    getCoreRowModel: getCoreRowModel(),
    // enable manual pagination since server provides the paginated data
    manualPagination: true,
    pageCount,
    getPaginationRowModel: getPaginationRowModel(),
  });

  const updateParams = (updates: Record<string, string | number | null>) => {
    const p = new URLSearchParams(searchParams?.toString() ?? "");
    Object.entries(updates).forEach(([k, v]) => {
      if (v === null) p.delete(k);
      else p.set(k, String(v));
    });
    const url = p.toString() ? `${pathname}?${p.toString()}` : pathname;
    // push the new URL and refresh the current route to trigger server data fetching
    router.push(url);
    router.refresh();
  };

  return (
    <div>
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => {
                return (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                );
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow key={row.id} data-state={row.getIsSelected() && "selected"}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={columns.length} className="text-center">
                <span className="text-muted-foreground">No data found.</span>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      <div className="flex flex-col sm:flex-row items-center justify-end gap-1 sm:gap-9 mt-4">
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Result per page</span>
          <Select onValueChange={(value) => updateParams({ pageSize: Number(value), page: 1 })}>
            <SelectTrigger className="w-fit">
              <SelectValue placeholder={table.getState().pagination.pageSize} />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {[10, 20, 30, 40, 50].map((size) => (
                  <SelectItem key={size} value={String(size)}>
                    {size}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        <div>
          <span className="text-xs text-muted-foreground">
            Page {table.getState().pagination.pageIndex + 1} of {pageCount}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => updateParams({ page: 1 })}
            disabled={page <= 1}
          >
            <ChevronsLeft />
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={() => updateParams({ page: Math.max(1, page - 1) })}
            disabled={page <= 1}
          >
            <ChevronLeft />
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={() => updateParams({ page: page + 1 })}
            disabled={pageCount <= 0 || page >= pageCount}
          >
            <ChevronRight />
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={() => updateParams({ page: pageCount })}
            disabled={pageCount <= 0 || page >= pageCount}
          >
            <ChevronsRight />
          </Button>
        </div>
      </div>
    </div>
  );
}

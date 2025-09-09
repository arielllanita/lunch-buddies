"use client";

import {
  ColumnDef,
  SortingState,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  OnChangeFn,
  PaginationState,
  useReactTable,
  TableOptions,
} from "@tanstack/react-table";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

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
  totalItems?: number;
  tableOptions?: Partial<TableOptions<TData>>;
}

/* 
  For manual/server pagination
  <DataTable 
    columns={columns} 
    data={data} 
    totalItems={100} 
  />

  For automatic/client pagination
  <DataTable 
    columns={columns} 
    data={data} 
    tableOptions={{ manualPagination: false }}
  />
*/

export function DataTable<TData, TValue>({
  columns,
  data,
  totalItems,
  tableOptions = {},
}: DataTableProps<TData, TValue>) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const isManualPagination = tableOptions.manualPagination ?? true;

  const [{ pageIndex, pageSize }, setPagination] = useState<PaginationState>({
    pageIndex: isManualPagination ? Number(searchParams.get("page") ?? "0") : 0,
    pageSize: isManualPagination ? Number(searchParams.get("page_size") ?? "10") : 10,
  });

  const [sorting, setSorting] = useState<SortingState>([]);

  const pagination = useMemo(
    () => ({
      pageIndex,
      pageSize,
    }),
    [pageIndex, pageSize],
  );

  const onPaginationChange: OnChangeFn<PaginationState> = (updaterOrValue) => {
    let newPagination: PaginationState;

    if (typeof updaterOrValue === "function") {
      newPagination = updaterOrValue(pagination);
    } else {
      newPagination = updaterOrValue;
    }

    if (isManualPagination) {
      const params = new URLSearchParams(searchParams);
      params.set("page", String(newPagination.pageIndex));
      params.set("page_size", String(newPagination.pageSize));
      router.replace(`${pathname}?${params.toString()}`);
    }

    setPagination(newPagination);
  };

  const table = useReactTable({
    data,
    columns,
    pageCount: isManualPagination ? totalItems : Math.ceil(data.length / pageSize),
    state: { pagination, sorting },
    onPaginationChange,
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    getCoreRowModel: getCoreRowModel(),
    manualPagination: isManualPagination,
    ...tableOptions,
  });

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
          {table.getRowModel().rows?.length > 0 ? (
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

      <div className="flex items-center justify-end gap-9 mt-4">
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Result per page</span>
          <Select onValueChange={(value) => table.setPageSize(Number(value))}>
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
            Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={table.firstPage}
            disabled={!table.getCanPreviousPage()}
          >
            <ChevronsLeft />
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={table.previousPage}
            disabled={!table.getCanPreviousPage()}
          >
            <ChevronLeft />
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={table.nextPage}
            disabled={!table.getCanNextPage()}
          >
            <ChevronRight />
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={table.lastPage}
            disabled={!table.getCanNextPage()}
          >
            <ChevronsRight />
          </Button>
        </div>
      </div>
    </div>
  );
}

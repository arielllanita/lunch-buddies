"use client";

import { ClientDataTable } from "@/components/client-data-table";
import { GroupFilter } from "@/components/group-filter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown } from "lucide-react";
import { ReadonlyURLSearchParams, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { type structureTableData } from "../_helpers/structure_table_data";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { format } from "date-fns/format";

type OrderListProps = {
  orders: ReturnType<typeof structureTableData>;
  addShareButton?: boolean;
  appUrl?: string;
  addGroupFilter?: boolean;
  groups?: { id: string; name: string }[];
};

export default function OrderList({
  orders,
  addShareButton = true,
  addGroupFilter = true,
  appUrl = "",
  groups = [],
}: OrderListProps) {
  const searchParams = useSearchParams();

  // Check if any order has a sideDish
  const hasSideDish = orders.some((order) => order.sideDish && order.sideDish.quantity > 0);

  // Define columns, conditionally including side dish columns
  const columns: ColumnDef<(typeof orders)[number]>[] = [
    {
      id: "date",
      accessorFn: (row) => row.date,
      header: "Date",
    },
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
    // Conditionally include side dish columns
    ...(hasSideDish
      ? [
          {
            id: "sideDish",
            accessorFn: (row: OrderListProps["orders"][number]) => row.sideDish?.name ?? "",
            header: "Side Dish",
          },
          {
            id: "sideDishQuantity",
            accessorFn: (row: OrderListProps["orders"][number]) => row.sideDish?.quantity ?? "",
            header: "Qty",
          },
          {
            id: "sideDishRemarks",
            accessorFn: (row: OrderListProps["orders"][number]) => row.sideDish?.remarks ?? "",
            header: "Remarks",
          },
        ]
      : []),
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
        <div className="flex justify-between mb-4">
          <h1 className="text-3xl">Orders List</h1>

          <div className="flex items-center justify-center gap-2">
            {addGroupFilter && (
              <div className="flex items-center gap-2">
                <Label>Group</Label>
                <GroupFilter groups={groups} includeShowAll={false} />
              </div>
            )}

            {addShareButton && (
              <>
                <Separator orientation="vertical" className="mx-1" />
                <Button
                  variant={"outline"}
                  className="border-primary text-primary hover:text-primary"
                  onClick={() => handleShareReport(searchParams, appUrl)}
                >
                  Share this report <ShareSvg />
                </Button>
              </>
            )}
          </div>
        </div>
        <ClientDataTable columns={columns} data={orders} />
      </CardContent>
    </Card>
  );
}

async function handleShareReport(searchParams: ReadonlyURLSearchParams, appUrl: string) {
  const startDate = searchParams.get("startDate");
  const endDate = searchParams.get("endDate");
  const groupId = searchParams.get("groupId");

  if (!startDate || !endDate) return;

  const startDateFormatted = format(new Date(startDate), "MMM dd, yyyy");
  const endDateFormatted = format(new Date(endDate), "MMM dd, yyyy");
  const dateRangeText = `${startDateFormatted} to ${endDateFormatted}`;

  const orderSummaryPath = `/supplier/order-summary?startDate=${startDate}&endDate=${endDate}&groupId=${groupId}`;
  try {
    await navigator.share({
      title: `Order Summary - ${dateRangeText}`,
      text: `Check out the order summary for ${dateRangeText}`,
      url: `${appUrl}${orderSummaryPath}`,
    });
  } catch (err) {
    // Copy to clipboard fallback
    await navigator.clipboard.writeText(`${appUrl}${orderSummaryPath}`);
    toast.success("Link copied to clipboard");
  }
}

const ShareSvg = () => {
  return (
    <svg width="17" height="17" viewBox="0 0 17 17" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g clipPath="url(#clip0_40000979_25351)">
        <path
          d="M15.052 17.0004H1.94783C0.873275 17.0004 0 16.127 0 15.0526V4.78179C0 3.70725 0.873242 2.83398 1.94783 2.83398H4.42704C4.72029 2.83398 4.95829 3.07198 4.95829 3.36523C4.95829 3.65848 4.72029 3.89647 4.42704 3.89647H1.94783C1.45974 3.89647 1.0625 4.29375 1.0625 4.78179V15.0526C1.0625 15.5405 1.45978 15.9379 1.94783 15.9379H15.052C15.5401 15.9379 15.9375 15.5405 15.9375 15.0526V9.03175C15.9375 8.7385 16.1755 8.50051 16.4688 8.50051C16.762 8.50051 17 8.7385 17 9.03175V15.0526C17 16.1271 16.1266 17.0004 15.052 17.0004Z"
          fill="#8CC640"
        />
        <path
          d="M4.78045 11.3243C4.74105 11.3244 4.70178 11.3196 4.66358 11.31C4.42352 11.2541 4.25 11.0486 4.25 10.8022V9.73972C4.25 5.93175 7.34825 2.83353 11.1562 2.83353H11.3333V0.531384C11.3334 0.425396 11.3651 0.321845 11.4244 0.234009C11.4837 0.146174 11.5679 0.0780557 11.6662 0.0383893C11.7644 -0.00114428 11.8722 -0.0104002 11.9757 0.0118118C12.0792 0.0340238 12.1737 0.0866882 12.247 0.163033L16.8512 4.94424C17.0495 5.14969 17.0495 5.47548 16.8512 5.68094L12.247 10.4621C12.0968 10.6187 11.8652 10.6669 11.6662 10.5868C11.5679 10.5471 11.4837 10.479 11.4244 10.3912C11.3651 10.3033 11.3334 10.1998 11.3333 10.0938V7.79177H10.4918C8.26343 7.79177 6.26085 9.02987 5.26502 11.0224C5.17358 11.2066 4.98163 11.3243 4.78045 11.3243ZM11.1562 3.89602C8.18118 3.89602 5.71768 6.13074 5.35713 9.01002C6.64474 7.57363 8.49143 6.72928 10.4918 6.72928H11.8645C12.1578 6.72928 12.3958 6.96728 12.3958 7.26053V8.7763L15.7313 5.31259L12.3958 1.84887V3.36478C12.3958 3.65803 12.1578 3.89602 11.8645 3.89602H11.1562Z"
          fill="#8CC640"
        />
      </g>
      <defs>
        <clipPath id="clip0_40000979_25351">
          <rect width="17" height="17" fill="white" />
        </clipPath>
      </defs>
    </svg>
  );
};

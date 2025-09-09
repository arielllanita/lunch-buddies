import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { sumBy, uniqBy } from "lodash";
import Image from "next/image";
import React from "react";
import { Prisma } from "@prisma/client";

type OverviewProps = {
  orders: Prisma.OrderGetPayload<{
    include: {
      user: { select: { firstName: true; lastName: true; email: true } };
      menu: { include: { dish: { include: { supplier: true } } } };
    };
  }>[];
};

export default function Overview({ orders }: OverviewProps) {
  type OverviewKey = "main" | "side" | "extra" | "employee";
  type OverviewValue = { totalOrder: number; totalAmount: number };
  type Overview = Record<OverviewKey, OverviewValue>;

  // Helper function to calculate totals
  const calculateTotals = (
    arr: typeof orders,
    filterFn: (o: (typeof orders)[number]) => boolean,
  ): OverviewValue => {
    const filteredOrders = arr.filter(filterFn);
    return {
      totalOrder: sumBy(filteredOrders, (o) => o.quantity),
      totalAmount: sumBy(filteredOrders, (o) => o.total + o.discount),
    };
  };

  const dishTypes: OverviewKey[] = ["main", "side", "extra"];
  const temp: Partial<Overview> = {};

  for (const type of dishTypes) {
    temp[type] = calculateTotals(orders, (o) => o.menu.dish.type.toLowerCase() === type);
  }

  temp["employee"] = {
    totalOrder: uniqBy(orders, "userId").length,
    totalAmount: sumBy(orders, (o) => o.total + o.discount),
  };

  const analytics = temp as Overview;
  const supplierName = orders?.[0]?.menu.dish.supplier.name;

  return (
    <Card className="overflow-x-auto">
      <CardContent className="p-3">
        <span className="text-primary text-sm">Supplier</span>
        <p className="font-bold">{supplierName}</p>
        <span className="text-gray-400 text-sm">Assigned</span>

        <div className="grid grid-cols-4 gap-4 mt-7">
          <Analytics {...analytics.main} label="Main Dish" icon={"/svg/main-dish.svg"} />
          <Analytics {...analytics.side} label="Side Dish" icon={"/svg/side-dish.svg"} />
          <Analytics {...analytics.extra} label="Extra Dish" icon={"/svg/extra-dish.svg"} />
          <Analytics {...analytics.employee} label="Employee" icon={"/svg/employee.svg"} />
        </div>
      </CardContent>
    </Card>
  );
}

function Analytics(props: {
  className?: React.ComponentProps<"div">["className"];
  label: string;
  totalOrder: number;
  totalAmount: number;
  icon: string;
}) {
  return (
    <div className={cn("flex items-center gap-4", props.className)}>
      <Image src={props.icon} width={16} height={16} className="w-auto h-auto" alt="Main" />
      <div className="flex flex-col">
        <span className="text-primary">{props.label}</span>
        <span className="font-bold text-lg">{props.totalOrder}</span>
        {/* <span className="text-gray-400 text-sm">&#x20B1;{props.totalAmount.toFixed(2)}</span> */}
      </div>
    </div>
  );
}

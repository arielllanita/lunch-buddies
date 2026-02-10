"use client";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Prisma, Supplier } from "@prisma/client";
import { format } from "date-fns/format";
import { DatePickerWithPresets } from "@/components/date-picker-with-presets";
import { Label } from "@/components/ui/label";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import DownloadXlsBtn from "./download-xls-btn";
import { GroupFilter } from "@/components/group-filter";

type Orders = Prisma.OrderGetPayload<{
  include: {
    user: {
      select: {
        firstName: true;
        lastName: true;
        email: true;
        group: {
          select: {
            id: true;
            name: true;
            isFreeForFirstMainOrder: true;
            isFreeForFirstSideOrder: true;
          };
        };
      };
    };
    menu: { include: { dish: { include: { supplier: true } } } };
  };
}>[];

type Props = {
  suppliers: Supplier[];
  orders: Orders;
  startDate: Date;
  endDate: Date;
  groups?: { id: string; name: string }[];
};

export default function Filters({ suppliers, orders, startDate, endDate, groups = [] }: Props) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const [selectedSupplier, setSelectedSupplier] = useState(suppliers?.[0]?.id ?? "");
  const [dateStart, setDateStart] = useState<Date | undefined>(startDate);
  const [dateEnd, setDateEnd] = useState<Date | undefined>(endDate);

  function handleSearch() {
    const params = new URLSearchParams(searchParams);

    if (selectedSupplier) {
      params.set("supplier", selectedSupplier);
    } else {
      params.delete("supplier");
    }

    if (dateStart) {
      const formattedDate = format(dateStart, "yyyy-MM-dd");
      params.set("startDate", formattedDate);
    } else {
      params.delete("startDate");
    }

    if (dateEnd) {
      const formattedDate = format(dateEnd, "yyyy-MM-dd");
      params.set("endDate", formattedDate);
    } else {
      params.delete("endDate");
    }

    router.replace(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="flex justify-between">
      <div className="flex gap-3">
        <div className="grid gap-2">
          <Label>Supplier</Label>
          <Select value={selectedSupplier} onValueChange={setSelectedSupplier}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Supplier name" />
            </SelectTrigger>
            <SelectContent>
              {suppliers.map((supplier) => (
                <SelectItem key={supplier.id} value={supplier.id}>
                  {supplier.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-2">
          <Label>Group</Label>
          <GroupFilter includeShowAll={false} groups={groups} />
        </div>
      </div>

      <div className="flex items-end gap-3">
        <div className="grid gap-2">
          <Label>Start</Label>
          <DatePickerWithPresets date={dateStart} setDate={setDateStart} />
        </div>
        <div className="grid gap-2">
          <Label>End</Label>
          <DatePickerWithPresets date={dateEnd} setDate={setDateEnd} />
        </div>
        <Button onClick={handleSearch}>View</Button>
        <DownloadXlsBtn orders={orders} startDate={startDate} endDate={endDate} />
      </div>
    </div>
  );
}

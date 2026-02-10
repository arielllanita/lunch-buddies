"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { format } from "date-fns/format";
import { parse } from "date-fns/parse";
import { DatePickerWithPresets } from "@/components/date-picker-with-presets";

export default function DateRangePickerWrapper() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [startDate, setStartDate] = useState<Date | undefined>();
  const [endDate, setEndDate] = useState<Date | undefined>();

  // Initialize dates from search params or defaults
  useEffect(() => {
    const startDateParam = searchParams.get("startDate");
    const endDateParam = searchParams.get("endDate");

    if (startDateParam && endDateParam) {
      try {
        const parsedStartDate = parse(startDateParam, "yyyy-MM-dd", new Date());
        const parsedEndDate = parse(endDateParam, "yyyy-MM-dd", new Date());
        setStartDate(parsedStartDate);
        setEndDate(parsedEndDate);
      } catch (error) {
        // If parsing fails, use defaults
        const today = new Date();
        setStartDate(today);
        setEndDate(today);
      }
    } else {
      // Use defaults if no params
      const today = new Date();
      setStartDate(today);
      setEndDate(today);
    }
  }, [searchParams]);

  // Update URL when start date changes
  const handleStartDateChange = (value: React.SetStateAction<Date | undefined>) => {
    const newDate = typeof value === "function" ? value(startDate) : value;
    setStartDate(newDate);

    const params = new URLSearchParams(searchParams.toString());

    if (newDate) {
      params.set("startDate", format(newDate, "yyyy-MM-dd"));
    } else {
      params.delete("startDate");
    }

    router.replace(`${pathname}?${params.toString()}`);
  };

  // Update URL when end date changes
  const handleEndDateChange = (value: React.SetStateAction<Date | undefined>) => {
    const newDate = typeof value === "function" ? value(endDate) : value;
    setEndDate(newDate);

    const params = new URLSearchParams(searchParams.toString());

    if (newDate) {
      params.set("endDate", format(newDate, "yyyy-MM-dd"));
    } else {
      params.delete("endDate");
    }

    router.replace(`${pathname}?${params.toString()}`);
  };

  return (
    <div className="flex gap-4">
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium">Start Date</label>
        <DatePickerWithPresets date={startDate} setDate={handleStartDateChange} />
      </div>
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium">End Date</label>
        <DatePickerWithPresets date={endDate} setDate={handleEndDateChange} />
      </div>
    </div>
  );
}

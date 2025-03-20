"use client";

import { DatePickerWithPresets } from "@/components/date_picker_with_presets";
import { Button } from "@/components/ui/button";
import { format } from "date-fns/format";
import { useRouter } from "next/navigation";
import { useState } from "react";

type DatePickProps = {
  dateStr: string;
};

export default function DatePick({ dateStr }: DatePickProps) {
  const router = useRouter();

  const [date, setDate] = useState<Date | undefined>(new Date(dateStr));

  const dateChangeHandle = () => {
    router.replace(`/admin/order-summary/${format(date!, "yyyy-MM-dd")}`);
  };

  return (
    <div className="flex items-center gap-2">
      <DatePickerWithPresets date={date} setDate={setDate} />
      <Button onClick={dateChangeHandle}>View</Button>
    </div>
  );
}

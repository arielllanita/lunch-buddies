"use client";

import { InputTime } from "@/components/input_time";
import { getAppConfig, setAppConfig } from "@/lib/app_config";
import { format } from "date-fns/format";
import { parse } from "date-fns/parse";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function CutoffTime() {
  const router = useRouter();

  const [date, setDate] = useState<Date>();

  useEffect(() => {
    (async () => {
      const time = (await getAppConfig("ORDER_CUTOFF_TIME")) ?? "10:00:00";
      const parsed = parse(time, "HH:mm:ss", new Date());
      setDate(parsed);
    })();
  }, []);

  const onChange = async (d: Date) => {
    const time = format(d, "HH:mm:ss");
    await setAppConfig("ORDER_CUTOFF_TIME", time);
    setDate(d);
    router.refresh();
  };

  return <InputTime date={date} setDate={onChange} />;
}

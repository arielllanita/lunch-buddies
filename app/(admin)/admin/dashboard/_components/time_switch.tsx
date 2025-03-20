"use client";

import { Switch } from "@/components/ui/switch";
import { getAppConfig, setAppConfig } from "@/lib/app_config";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";

export default function TimeSwitch() {
  const router = useRouter();

  const [checked, setChecked] = useState(true);

  useEffect(() => {
    (async () => {
      const value = await getAppConfig("CUTOFF_ENABLE");
      const isCutOffEnabled = typeof value === "string" ? value === "true" : true;
      setChecked(isCutOffEnabled);
    })();
  }, []);

  const onChange = async (value: boolean) => {
    await setAppConfig("CUTOFF_ENABLE", String(value));
    setChecked(value);
    router.refresh();
  };

  return (
    <div className="flex items-center gap-3">
      <Switch checked={checked} onCheckedChange={onChange} />
      <span className="text-sm text-muted-foreground">Time Limit</span>
    </div>
  );
}

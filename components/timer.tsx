import { getAppConfig } from "@/lib/app_config";
import { cn } from "@/lib/utils";
import { Clock3 } from "lucide-react";
import React from "react";

export default async function Timer({ className }: React.ComponentPropsWithoutRef<"div">) {
  const value = await getAppConfig("CUTOFF_ENABLE");
  const isCutOffEnabled = typeof value === "string" ? value === "true" : true;

  if (!isCutOffEnabled) return null;

  const cutoffTime = (await getAppConfig("ORDER_CUTOFF_TIME")) ?? "10:00:00";

  return (
    <div className={cn("flex flex-col", className)}>
      <div className="bg-primary flex items-center justify-center space-x-1 text-white py-1 rounded-2xl">
        <Clock3 size={18} />
        <p className="text-[12px]">
          Pantry will close in: <strong>{cutoffTime}</strong>
        </p>
      </div>
      <small className="text-[9px] italic text-white">
        Orders beyond time limit will no longer be entertained
      </small>
    </div>
  );
}

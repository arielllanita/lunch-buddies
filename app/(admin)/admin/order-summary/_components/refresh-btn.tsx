"use client";

import { Button } from "@/components/ui/button";
import { RefreshCcw } from "lucide-react";
import { useRouter } from "next/navigation";

export default function RefreshBtn() {
  const { refresh } = useRouter();

  return (
    <Button
      size={"icon"}
      variant={"ghost"}
      onClick={refresh}
      className="px-1 transition-transform duration-200 hover:rotate-180"
    >
      <RefreshCcw className="text-primary" />
    </Button>
  );
}

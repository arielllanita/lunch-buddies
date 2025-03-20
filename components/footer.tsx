import { cn } from "@/lib/utils";
import React from "react";

export default function Footer({
  className,
}: {
  className: React.ComponentProps<"div">["className"];
}) {
  return (
    <footer className={cn("py-2 bg-black", className)}>
      <p className="text-center text-white">Developed by: Innovuze Solutions Inc.</p>
    </footer>
  );
}

import { cn } from "@/lib/utils";
import React from "react";

export default function Footer({ className, ...props }: React.HtmlHTMLAttributes<HTMLElement>) {
  return (
    <footer className={cn("py-2 bg-black", className)} {...props}>
      <p className="text-center text-white">Developed by: Innovuze Solutions Inc.</p>
    </footer>
  );
}

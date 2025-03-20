import { cn } from "@/lib/utils";
import Image from "next/image";

export default function Logo({
  className,
}: {
  className?: React.ComponentPropsWithoutRef<"div">["className"];
}) {
  return (
    <Image
      src={"/images/logo-lunch-buddies.png"}
      className={cn("cursor-pointer w-auto h-auto", className)}
      width={140}
      height={36}
      priority
      alt="Logo"
    />
  );
}

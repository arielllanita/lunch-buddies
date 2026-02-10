"use client";

import { Input } from "@/components/ui/input";
import { debounce } from "lodash";
import { Search } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import React from "react";

export default function InputSearch() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  function handleSearch(e: React.ChangeEvent<HTMLInputElement>) {
    const term = e.target.value.trim();
    const params = new URLSearchParams(searchParams);

    if (term) {
      params.set("query", term);
    } else {
      params.delete("query");
    }
    params.set("page", "1");

    router.replace(`${pathname}?${params.toString()}`);
    router.refresh();
  }

  return (
    <div className="relative">
      <Input
        placeholder="Search"
        defaultValue={searchParams.get("query") ?? ""}
        onChange={debounce(handleSearch, 1500)}
        className="pr-10"
      />
      <div className="flex justify-center items-center w-10 h-full absolute right-0 top-0">
        <Search className="h-4 w-4 text-primary" />
      </div>
    </div>
  );
}

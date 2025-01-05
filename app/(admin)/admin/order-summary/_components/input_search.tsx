"use client";

import { Input } from "@/components/ui/input";
import { debounce } from "lodash";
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

    router.replace(`${pathname}?${params.toString()}`);
  }

  return (
    <div>
      <Input
        placeholder="Search"
        defaultValue={searchParams.get("query")?.toString()}
        onChange={debounce(handleSearch, 1500)}
      />
    </div>
  );
}

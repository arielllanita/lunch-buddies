"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

type GroupItem = { id: string; name: string };

export default function GroupUserFilter({ groups }: { groups: GroupItem[] }) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const onGroupChange = (value: string) => {
    const groupId = value.trim();
    const params = new URLSearchParams(searchParams);

    if (groupId) {
      params.set("groupId", groupId);
    } else {
      params.delete("groupId");
    }

    router.replace(`${pathname}?${params.toString()}`);
  };

  return (
    <Select onValueChange={onGroupChange} defaultValue={searchParams.get("groupId") || ""}>
      <SelectTrigger className="max-w-[180px]">
        <SelectValue placeholder="View by group" />
      </SelectTrigger>
      <SelectContent>
        {groups.map((v) => (
          <SelectItem key={v.id} value={v.id}>
            {v.name.trim()}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

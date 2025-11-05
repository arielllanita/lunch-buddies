"use client";

import { getGroups } from "@/actions/group.action";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

type GroupItem = { id: string; name: string };

type Props = {
  groups?: GroupItem[];
  includeShowAll?: boolean;
};

export function GroupFilter({ groups: g = [], includeShowAll = true }: Props) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const CLEAR_SELECTION_KEY = "_show-all";

  const [groups, setgroups] = useState(g);

  useEffect(() => {
    (async () => {
      if (groups.length > 0) return;
      const res = await getGroups({ isActive: true });
      setgroups(res);
    })();
  }, [groups.length]);

  const onGroupChange = (value: string) => {
    const groupId = value.trim();
    const params = new URLSearchParams(searchParams);

    if (groupId === CLEAR_SELECTION_KEY || !groupId) {
      params.delete("groupId");
    } else {
      params.set("groupId", groupId);
    }

    router.replace(`${pathname}?${params.toString()}`);
  };

  return (
    <Select onValueChange={onGroupChange} defaultValue={searchParams.get("groupId") || ""}>
      <SelectTrigger>
        <SelectValue placeholder="View by group" />
      </SelectTrigger>
      <SelectContent>
        {groups.map((v) => (
          <SelectItem key={v.id} value={v.id}>
            {v.name}
          </SelectItem>
        ))}

        {includeShowAll && (
          <>
            <SelectSeparator />
            <SelectItem value={CLEAR_SELECTION_KEY}>Show all</SelectItem>
          </>
        )}
      </SelectContent>
    </Select>
  );
}

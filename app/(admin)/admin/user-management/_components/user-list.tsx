"use client";

import { deactivateUser, updatePwAndRole } from "@/actions/user.action";
import { PasswordInput } from "@/components/input-password";
import { ServerDataTable } from "@/components/server-data-table";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { zodResolver } from "@hookform/resolvers/zod";
import { $Enums, Prisma, User } from "@prisma/client";
import { ColumnDef } from "@tanstack/react-table";
import { capitalCase } from "change-case";
import { Filter, Pencil, Trash2 } from "lucide-react";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import z from "zod";
import GroupUserFilter from "./group-user-filter";
import InputSearch from "./input-search";
import { Switch } from "@/components/ui/switch";

// db.getCollection("users").updateMany({}, {$set: {groupId: ObjectId("68e3d1c827686ad8e56d06cf")}})

type GroupItem = { id: string; name: string };

type PageProps = {
  users: Prisma.UserGetPayload<{
    include: { group: { select: { id: true; name: true } } };
  }>[];
  totalUsers: number;
  groups: GroupItem[];
};

export default function UserList({ users, groups, totalUsers }: PageProps) {
  const columns: ColumnDef<(typeof users)[number]>[] = [
    {
      accessorKey: "firstName",
      header: "First Name",
    },
    {
      accessorKey: "lastName",
      header: "Last Name",
    },
    {
      accessorKey: "email",
      header: "Email",
    },
    {
      accessorKey: "isActive",
      header: () => <StatusFilter />,
      cell: ({ row }) => {
        const data = row.original;
        return (
          <span
            className={`px-2 py-1 rounded-full text-xs font-medium ${data.isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}
          >
            {data.isActive ? "Active" : "Inactive"}
          </span>
        );
      },
    },
    {
      accessorKey: "group.name",
      header: "Group",
    },
    {
      accessorKey: "role",
      header: () => <RoleFilter />,
      cell: ({ row }) => `${capitalCase(row.getValue("role"))}`,
    },
    {
      id: "actions",
      enableHiding: false,
      cell: ({ row }) => {
        const user = row.original;
        return (
          <div className="flex justify-end">
            <UpdateDialog user={user} groups={groups} />
            <DeleteDialog user={user} />
          </div>
        );
      },
    },
  ];

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex justify-between mb-4">
          <h1 className="text-3xl">Users List</h1>
          <div className="flex gap-3">
            <GroupUserFilter groups={groups} />
            <InputSearch />
          </div>
        </div>

        <ServerDataTable columns={columns} data={users} totalCount={totalUsers} />
      </CardContent>
    </Card>
  );
}

type FilterUpdateArgs = {
  searchParams: ReturnType<typeof useSearchParams>;
  pathname: string;
  router: ReturnType<typeof useRouter>;
  key: string;
  value: string;
};

const updateSearchParam = ({ searchParams, pathname, router, key, value }: FilterUpdateArgs) => {
  const params = new URLSearchParams(searchParams);

  if (value) {
    params.set(key, value);
  } else {
    params.delete(key);
  }
  params.delete("page");

  const query = params.toString();
  router.replace(query ? `${pathname}?${query}` : pathname);
  router.refresh();
};

function StatusFilter() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const current = searchParams.get("isActive");
  const value = current === "true" || current === "false" ? current : "";

  const updateStatus = (nextValue: string) => {
    updateSearchParam({
      searchParams,
      pathname,
      router,
      key: "isActive",
      value: nextValue,
    });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="flex items-center gap-2 hover:bg-inherit hover:text-inherit"
        >
          Status
          <Filter className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-40">
        <DropdownMenuLabel>Filter by status</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup value={value} onValueChange={updateStatus}>
          <DropdownMenuRadioItem value="">All</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="true">Active</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="false">Inactive</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function RoleFilter() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const roleValues = Object.values($Enums.Role);
  const current = searchParams.get("role");
  const value = roleValues.includes(current as $Enums.Role) ? (current ?? "") : "";

  const updateRole = (nextValue: string) => {
    updateSearchParam({
      searchParams,
      pathname,
      router,
      key: "role",
      value: nextValue,
    });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="flex items-center gap-2 hover:bg-inherit hover:text-inherit"
        >
          User Type
          <Filter className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-44">
        <DropdownMenuLabel>Filter by role</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup value={value} onValueChange={updateRole}>
          <DropdownMenuRadioItem value="">All</DropdownMenuRadioItem>
          {roleValues.map((role) => (
            <DropdownMenuRadioItem key={role} value={role}>
              {capitalCase(role)}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function DeleteDialog(props: { user: User }) {
  const { refresh } = useRouter();
  const [confirmationEmail, setConfirmationEmail] = useState("");

  const { user } = props;

  const removeHandler = async () => {
    if (confirmationEmail !== user.email) return;
    await deactivateUser(user.id);
    toast.success("User has been deleted");
    refresh();
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant={"ghost"} size={"icon"}>
          <Trash2 className="text-primary" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <div className="flex justify-center">
          <Image
            src={"/svg/question-help-danger.svg"}
            width={50}
            height={50}
            alt="Question"
            className="w-auto h-auto"
          />
        </div>

        <DialogHeader>
          <DialogTitle className="text-center">
            Are you sure want to deactivate {user.firstName} {user.lastName}?
          </DialogTitle>
          <DialogDescription className="text-destructive text-center">
            This user will be deactivated.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-3">
          <p className="text-sm select-none">
            To confirm, type &quot;{user.email}&quot; in the box below
          </p>
          <Input autoFocus onChange={(e) => setConfirmationEmail(e.target.value)} />
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant={"ghost"}>Cancel</Button>
          </DialogClose>
          <Button type="submit" variant={"destructive"} onClick={removeHandler}>
            Yes, Proceed
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

const formSchema = z
  .object({
    password: z
      .string()
      .optional()
      .refine((val) => !val || /[a-zA-Z0-9!@#^&*]+/.test(val), {
        message: "Password must contain alphanumeric characters or symbols",
      })
      .refine((val) => !val || val.length >= 6, {
        message: "Password must be at least 6 characters long",
      }), // a-z A-Z 0-9 !@#^&*
    confirmPassword: z.string().optional(),
    role: z.nativeEnum($Enums.Role),
    groupId: z.string().min(1, { message: "Required field" }),
    isActive: z.boolean().default(true),
  })
  .refine((data) => !data.password || data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

function UpdateDialog(props: { user: User; groups: GroupItem[] }) {
  const { refresh } = useRouter();
  const { user } = props;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      role: user.role,
      password: "",
      confirmPassword: "",
      groupId: user.groupId ?? "",
      isActive: user.isActive,
    },
  });

  const onUpdate = async (values: z.infer<typeof formSchema>) => {
    await updatePwAndRole(user.id, {
      password: values.password,
      role: values.role,
      groupId: values.groupId,
      isActive: values.isActive,
    });
    refresh();
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <div className="flex justify-end">
          <Button variant={"ghost"} size={"icon"}>
            <Pencil className="text-primary" />
          </Button>
        </div>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            Update {user.firstName} {user.lastName}
          </DialogTitle>
          <DialogDescription>
            Make changes here. Click update when you&apos;re done.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onUpdate)}>
            <div className="grid gap-3">
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>New Password</FormLabel>
                    <FormControl>
                      <PasswordInput id="password" {...field} />
                    </FormControl>
                    <FormDescription>
                      Use only letters (a-z, A-Z), numbers (0-9), and !@#^&*
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Confirm New Password</FormLabel>
                    <FormControl>
                      <PasswordInput id="confirmPassword" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                  <FormItem className="flex-1">
                    <FormLabel>Role</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Role" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="USER">USER</SelectItem>
                        <SelectItem value="ADMIN">ADMIN</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="groupId"
                render={({ field }) => (
                  <FormItem className="flex-1">
                    <FormLabel>Group</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Role" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {props.groups.map((group) => (
                          <SelectItem key={group.id} value={group.id}>
                            {group.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="isActive"
                render={({ field }) => (
                  <FormItem className="flex-1 flex items-center justify-between rounded-lg border p-3 shadow-sm">
                    <div className="space-y-0.5">
                      <FormLabel>Status</FormLabel>
                      <FormDescription>
                        Deactivate this user to prevent them from logging in and making orders.
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                  </FormItem>
                )}
              />

              <DialogFooter>
                <DialogClose asChild>
                  <Button variant={"ghost"}>Cancel</Button>
                </DialogClose>
                <Button type="submit">Update</Button>
              </DialogFooter>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

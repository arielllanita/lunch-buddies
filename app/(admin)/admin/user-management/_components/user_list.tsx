"use client";

import { deactivateUser, updatePwAndRole } from "@/actions/user.action";
import { ClientDataTable } from "@/components/client-data-table";
import { PasswordInput } from "@/components/input_password";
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
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { ChevronsUpDown, Check } from "lucide-react";
import { cn } from "@/lib/utils";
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
import { ArrowUpDown, Pencil, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import z from "zod";
import InputSearch from "./input_search";
import Image from "next/image";
import { toast } from "sonner";
import GroupUserFilter from "./group_user_filter";

// db.getCollection("users").updateMany({}, {$set: {groupId: ObjectId("68e3d1c827686ad8e56d06cf")}})

type GroupItem = { id: string; name: string };

type PageProps = {
  users: Prisma.UserGetPayload<{
    include: { group: { select: { id: true; name: true } } };
  }>[];
  groups: GroupItem[];
};

export default function UserList({ users, groups }: PageProps) {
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
      accessorKey: "group.name",
      header: "Group",
    },
    {
      accessorKey: "role",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => {
              const direction = column.getIsSorted();

              if (direction === "desc") {
                column.clearSorting();
              } else {
                column.toggleSorting(direction === "asc");
              }
            }}
            className="hover:bg-inherit hover:text-inherit"
          >
            User Type
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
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

        <ClientDataTable columns={columns} data={users} />
      </CardContent>
    </Card>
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
            This user will be deactivated. To reactivate, please contact DITS.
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
    },
  });

  const onUpdate = async (values: z.infer<typeof formSchema>) => {
    await updatePwAndRole(user.id, {
      password: values.password,
      role: values.role,
      groupId: values.groupId,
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
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" role="combobox" className={"justify-between"}>
                          {field.value
                            ? props.groups.find((g) => g.id === field.value)?.name
                            : "Select Group"}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="p-0 w-[280px]">
                        <Command>
                          <CommandInput placeholder="Search group..." />
                          <CommandList>
                            <CommandEmpty>No group found.</CommandEmpty>
                            <CommandGroup>
                              {props.groups.map((g) => (
                                <CommandItem
                                  key={g.id}
                                  value={g.name}
                                  onSelect={() => {
                                    field.onChange(g.id);
                                  }}
                                >
                                  <Check
                                    className={cn(
                                      "mr-2 h-4 w-4",
                                      field.value === g.id ? "opacity-100" : "opacity-0",
                                    )}
                                  />
                                  {g.name}
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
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

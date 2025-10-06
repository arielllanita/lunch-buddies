"use client";

import { deleteGroup, updateGroup } from "@/actions/group.action";
import { ClientDataTable } from "@/components/client-data-table";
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
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { Group } from "@prisma/client";
import { ColumnDef } from "@tanstack/react-table";
import { Pencil, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { formSchema } from "../_utils/formSchema";

export default function GroupList({ data }: { data: Group[] }) {
  const columns: ColumnDef<(typeof data)[number]>[] = [
    {
      accessorKey: "name",
      header: "Name",
    },
    {
      accessorKey: "email",
      header: "Email",
    },
    {
      accessorKey: "contactNumber",
      header: "Contact Number",
    },
    {
      accessorKey: "address",
      header: "Address",
    },
    {
      id: "actions",
      enableHiding: false,
      cell: ({ row }) => {
        const data = row.original;

        return (
          <div className="flex justify-end">
            <EditBtn data={data} />
            <DeleteBtn data={data} />
          </div>
        );
      },
    },
  ];

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex justify-between mb-4">
          <h1 className="text-3xl">Groups</h1>
        </div>
        <ClientDataTable columns={columns} data={data} />
      </CardContent>
    </Card>
  );
}

function EditBtn({ data }: { data: Group }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant={"ghost"} size={"icon"}>
          <Pencil className="text-primary" />
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[540px]">
        <EditForm data={data} />
      </DialogContent>
    </Dialog>
  );
}

function DeleteBtn({ data }: { data: Group }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant={"ghost"} size={"icon"}>
          <Trash2 className="text-primary" />
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[425px]">
        <DeleteForm data={data} />
      </DialogContent>
    </Dialog>
  );
}

function EditForm({ data }: { data: Group }) {
  const router = useRouter();
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: data.name,
      email: data.email,
      address: data.address,
      contactNumber: data.contactNumber,
      isFreeForFirstMainOrder: data.isFreeForFirstMainOrder,
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    await updateGroup(
      {
        name: values.name,
        email: values.email,
        address: values.address,
        contactNumber: values.contactNumber,
        isFreeForFirstMainOrder: values.isFreeForFirstMainOrder,
      },
      data.id
    );
    toast.success(`${values.name} updated successfully!`);
    router.refresh();
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
        <DialogHeader>
          <DialogTitle>Edit Group</DialogTitle>
          <DialogDescription>Update group details and save your changes.</DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-3">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem className="flex-1">
                <FormLabel>Name</FormLabel>
                <FormControl>
                  <Input type="text" placeholder="Name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem className="flex-1">
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input type="text" placeholder="Email" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="address"
            render={({ field }) => (
              <FormItem className="flex-1">
                <FormLabel>Address</FormLabel>
                <FormControl>
                  <Input type="text" placeholder="Address" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="contactNumber"
            render={({ field }) => (
              <FormItem className="flex-1">
                <FormLabel>Contact Number</FormLabel>
                <FormControl>
                  <Input type="text" placeholder="Contact Number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button type="submit" className="bg-primary">Save changes</Button>
          </DialogClose>
        </DialogFooter>
      </form>
    </Form>
  );
}

function DeleteForm({ data }: { data: Group }) {
  const router = useRouter();

  async function onDelete() {
    await deleteGroup(data.id);
    toast.success(`${data.name} archived successfully!`);
    router.refresh();
  }

  return (
    <div className="space-y-3">
      <DialogHeader>
        <DialogTitle>Archive Group</DialogTitle>
        <DialogDescription>
          This will set the group to inactive. You can restore it by editing later.
        </DialogDescription>
      </DialogHeader>
      <DialogFooter>
        <DialogClose asChild>
          <Button onClick={onDelete} className="bg-destructive">Confirm</Button>
        </DialogClose>
      </DialogFooter>
    </div>
  );
}

"use client";

import { removeSupplier, updateSupplier } from "@/actions/supplier.action";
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
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { zodResolver } from "@hookform/resolvers/zod";
import { Supplier } from "@prisma/client";
import { ColumnDef } from "@tanstack/react-table";
import { Pencil, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { cn } from "@/lib/utils";
import { formSchema } from "../_utils/form-schema";

export default function ListSupplier({ suppliers }: { suppliers: Supplier[] }) {
  const columns: ColumnDef<(typeof suppliers)[number]>[] = [
    {
      accessorKey: "name",
      header: "Supplier Name",
    },
    {
      accessorKey: "isActive",
      header: "Status",
      cell: ({ row }) => {
        const data = row.original;
        return (
          <span
            className={cn(
              "px-2 py-1 rounded-full text-xs font-medium",
              data.isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800",
            )}
          >
            {data.isActive ? "Active" : "Inactive"}
          </span>
        );
      },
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
          <h1 className="text-3xl">Food Suppliers</h1>
        </div>
        <ClientDataTable
          columns={columns}
          data={suppliers}
          getRowClassName={(row) => (!row.isActive ? "opacity-50 bg-muted/50" : "")}
        />
      </CardContent>
    </Card>
  );
}

function EditBtn({ data }: { data: Supplier }) {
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

function DeleteBtn({ data }: { data: Supplier }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant={"ghost"} size={"icon"} disabled={!data.isActive}>
          <Trash2 className="text-primary" />
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[425px]">
        <DeleteForm data={data} />
      </DialogContent>
    </Dialog>
  );
}

function EditForm({ data }: { data: Supplier }) {
  const router = useRouter();
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: data.name,
      isActive: data.isActive,
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    await updateSupplier(
      {
        name: values.name,
        isActive: values.isActive,
      },
      data.id,
    );
    toast.success(`${values.name} updated successfully!`);
    router.refresh();
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
        <DialogHeader>
          <DialogTitle>Edit Supplier</DialogTitle>
          <DialogDescription>Update supplier details and save your changes.</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-3">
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
            name="isActive"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm col-span-2">
                <div className="space-y-0.5">
                  <FormLabel>Status</FormLabel>
                  <FormDescription>
                    Deactivating this supplier will set it to inactive.
                  </FormDescription>
                </div>
                <FormControl>
                  <Switch checked={field.value} onCheckedChange={field.onChange} />
                </FormControl>
              </FormItem>
            )}
          />
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button type="submit" className="bg-primary">
              Save changes
            </Button>
          </DialogClose>
        </DialogFooter>
      </form>
    </Form>
  );
}

function DeleteForm({ data }: { data: Supplier }) {
  const router = useRouter();

  async function onDelete() {
    await removeSupplier(data.id);
    toast.success(`${data.name} deactivated successfully!`);
    router.refresh();
  }

  return (
    <div className="space-y-3">
      <DialogHeader>
        <DialogTitle>Deactivate {data.name}?</DialogTitle>
        <DialogDescription>This will set the supplier to inactive.</DialogDescription>
      </DialogHeader>
      <DialogFooter>
        <DialogClose asChild>
          <Button onClick={onDelete} variant={"destructive"}>
            Confirm
          </Button>
        </DialogClose>
      </DialogFooter>
    </div>
  );
}

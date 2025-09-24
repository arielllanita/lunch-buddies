"use client";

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
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { zodResolver } from "@hookform/resolvers/zod";
import { Group, Supplier } from "@prisma/client";
import { ColumnDef } from "@tanstack/react-table";
import { capitalCase } from "change-case";
import { format } from "date-fns/format";
import { Pencil, Trash2 } from "lucide-react";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useRef, useTransition } from "react";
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
            <EditBtn />
            <DeleteBtn />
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

function EditBtn() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant={"ghost"} size={"icon"}>
          <Pencil className="text-primary" />
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[425px]">edit</DialogContent>
    </Dialog>
  );
}

function DeleteBtn() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant={"ghost"} size={"icon"}>
          <Trash2 className="text-primary" />
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[425px]">delete</DialogContent>
    </Dialog>
  );
}

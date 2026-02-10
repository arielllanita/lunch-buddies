"use client";

import { addGroup } from "@/actions/group.action";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import z from "zod";
import { formSchema } from "../_utils/form-schema";
import { Switch } from "@/components/ui/switch";
import { Prisma } from "@prisma/client";

export default function AddGroup() {
  const [showForm, setshowForm] = useState(false);

  const router = useRouter();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      address: "",
      contactNumber: "",
      email: "",
      isActive: true,
      isFreeForFirstMainOrder: false,
      isFreeForFirstSideOrder: false,
      name: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      await addGroup({
        name: values.name,
        email: values.email,
        address: values.address,
        contactNumber: values.contactNumber,
        isActive: values.isActive,
        isFreeForFirstMainOrder: values.isFreeForFirstMainOrder,
        isFreeForFirstSideOrder: values.isFreeForFirstSideOrder,
      });
      toast.success(`${values.name} added successfully!`);
      form.reset();
      setshowForm(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unknown error", { duration: 5000 });
    } finally {
      router.refresh();
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <h1 className="text-4xl">Add Company</h1>
        <Button className="rounded-full p-0" size={"icon"} onClick={() => setshowForm(true)}>
          <Plus className="text-white" />
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardContent className="p-4">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)}>
                <div className="grid grid-cols-5 gap-3">
                  <div className="grid col-span-4 grid-cols-2 gap-3">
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

                    <FormField
                      control={form.control}
                      name="isFreeForFirstMainOrder"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                          <div className="space-y-0.5">
                            <FormLabel>Main Order</FormLabel>
                            <FormDescription>Free for the first main order.</FormDescription>
                          </div>
                          <FormControl>
                            <Switch checked={field.value} onCheckedChange={field.onChange} />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="isFreeForFirstSideOrder"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                          <div className="space-y-0.5">
                            <FormLabel>Side Order</FormLabel>
                            <FormDescription>Free for the first side order.</FormDescription>
                          </div>
                          <FormControl>
                            <Switch checked={field.value} onCheckedChange={field.onChange} />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="flex flex-col gap-3">
                    <Button
                      type="submit"
                      className="bg-primary"
                      loading={form.formState.isSubmitting}
                    >
                      Add Company <Plus />
                    </Button>
                    <Button
                      type="button"
                      variant={"outline"}
                      onClick={() => {
                        form.reset();
                        setshowForm(false);
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

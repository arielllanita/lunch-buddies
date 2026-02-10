"use client";

import { createDish } from "@/actions/dish.actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Form,
  FormControl,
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
import { Supplier } from "@prisma/client";
import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import z from "zod";
import { formSchema } from "../_utils/form-schema";
import ImgUpload, { ImgUploadRef } from "./img-upload";
import InputSearch from "./input-search";

export default function AddDish({ suppliers }: { suppliers: Supplier[] }) {
  const [showForm, setshowForm] = useState(false);

  const imgUploadRef = useRef<ImgUploadRef>(null);

  const router = useRouter();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      dish_name: "",
      dish_type: undefined,
      supplier: undefined,
      tags: "",
      price: 1,
      actualCost: 1,
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!imgUploadRef.current?.imgFile) {
      imgUploadRef.current?.error("Image is required");
      return;
    }

    if (imgUploadRef.current.imgFile.size > 3 * 1024 * 1024) {
      imgUploadRef.current?.error("Image size must be less than 3MB");
      return;
    }

    if (
      imgUploadRef.current.imgFile.type !== "image/jpeg" &&
      imgUploadRef.current.imgFile.type !== "image/png"
    ) {
      imgUploadRef.current?.error("Image type must be jpeg or png");
      return;
    }

    const formData = new FormData();
    formData.append("imgFile", imgUploadRef.current.imgFile);
    formData.append("name", values.dish_name);
    formData.append("type", values.dish_type);
    formData.append("supplierId", values.supplier);
    formData.append("tags", values.tags.trim());
    formData.append("price", `${values.price}`);
    formData.append("actualCost", `${values.actualCost}`);

    await createDish(formData);

    toast.success(`${values.dish_name} has been successfully added on your dish list`);
    form.reset();
    setshowForm(false);
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h1 className="text-4xl">Add Dish</h1>
          <Button className="rounded-full p-0" size={"icon"} onClick={() => setshowForm(true)}>
            <Plus className="text-white" />
          </Button>
        </div>

        <InputSearch />
      </div>

      {showForm && (
        <Card>
          <CardContent className="p-4">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)}>
                <div className="grid grid-cols-4 gap-3">
                  <div>
                    <ImgUpload ref={imgUploadRef} />
                  </div>

                  <div className="col-span-2 flex flex-col gap-3">
                    <div className="flex gap-3">
                      <FormField
                        control={form.control}
                        name="dish_name"
                        render={({ field }) => (
                          <FormItem className="flex-1">
                            <FormLabel>Dish name</FormLabel>
                            <FormControl>
                              <Input type="text" placeholder="Dish name" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="flex gap-3">
                      <FormField
                        control={form.control}
                        name="dish_type"
                        render={({ field }) => (
                          <FormItem className="flex-1">
                            <FormLabel>Dish type</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Dish Type" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="MAIN">Main Dish</SelectItem>
                                <SelectItem value="SIDE">Side Dish</SelectItem>
                                <SelectItem value="EXTRA">Extra Order</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="supplier"
                        render={({ field }) => (
                          <FormItem className="flex-1">
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormLabel>Supplier</FormLabel>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Supplier" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {suppliers.map((s) => (
                                  <SelectItem key={s.id} value={s.id}>
                                    {s.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="flex gap-3">
                      <FormField
                        control={form.control}
                        name="actualCost"
                        render={({ field }) => (
                          <FormItem className="flex-1">
                            <FormLabel>Actual Cost</FormLabel>
                            <FormControl>
                              <Input type="number" placeholder="Actual Cost" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="price"
                        render={({ field }) => (
                          <FormItem className="flex-1">
                            <FormLabel>Selling Price</FormLabel>
                            <FormControl>
                              <Input type="number" placeholder="Price" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div>
                      <FormField
                        control={form.control}
                        name="tags"
                        render={({ field }) => (
                          <FormItem className="flex-1">
                            <FormLabel>Tags</FormLabel>
                            <FormControl>
                              <Input
                                type="text"
                                placeholder="Comma separated tags (ex. Spicy,Halal,Sea foods)"
                                {...field}
                              />
                              {/* <TagsInput
                                value={field.value}
                                onValueChange={field.onChange}
                                placeholder="Tags (comma separated ex. Spicy,Halal,Sea foods)"
                              /> */}
                              {/* <InputTags {...field} placeholder="Tags" /> */}
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-3">
                    <Button type="submit" className="bg-primary">
                      Add Dish <Plus />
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

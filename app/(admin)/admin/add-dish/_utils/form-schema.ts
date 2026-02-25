import { z } from "zod";

export const formSchema = z.object({
  dish_name: z.string().trim().min(1, { message: "Required" }),
  dish_type: z.string({ required_error: "Please select dish type" }),
  supplier: z.string({ required_error: "Please select a supplier" }),
  price: z.preprocess(
    (val) => {
      return typeof val === "string" && val
        ? parseFloat(val)
        : typeof val === "number"
          ? val
          : undefined;
    },
    z
      .number()
      .nonnegative("Price must be zero or greater")
      .refine((val) => /^\d+(\.\d{1,2})?$/.test(String(val)), {
        message: "Price must have at most two decimal places",
      }),
  ),
  actualCost: z.preprocess(
    (val) => {
      return typeof val === "string" && val
        ? parseFloat(val)
        : typeof val === "number"
          ? val
          : undefined;
    },
    z
      .number()
      .nonnegative("Price must be zero or greater")
      .refine((val) => /^\d+(\.\d{1,2})?$/.test(String(val)), {
        message: "Price must have at most two decimal places",
      }),
  ),
  tags: z.array(z.string()).max(3, { message: "Maximum of 3 tags allowed" }),
  isActive: z.boolean(),
});

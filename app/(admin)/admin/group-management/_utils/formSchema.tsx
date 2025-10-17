import { z } from "zod";

export const formSchema = z.object({
  name: z.string().min(1, { message: "Required" }),
  email: z.string().email(),
  address: z.string(),
  contactNumber: z.string(),
  isFreeForFirstMainOrder: z.boolean(),
  isFreeForFirstSideOrder: z.boolean(),
  isActive: z.boolean(),
});

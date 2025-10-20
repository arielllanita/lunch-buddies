"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { updatePasswordWithOld } from "@/actions/user.action";
import { PasswordInput } from "@/components/input_password";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { useTransition } from "react";
import { signOut } from "next-auth/react";

const formSchema = z
  .object({
    oldPassword: z.string(),
    password: z
      .string()
      .min(6, { message: "Password must be at least 6 characters long" })
      .max(20, { message: "Password must be less than 20 characters long" })
      .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z0-9]).+$/, {
        message:
          "Password must have at least one lowercase letter, one uppercase letter, one number, and one symbol",
      }),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export default function ChangePassword({
  isDialogOpen,
  setDialogState,
}: {
  isDialogOpen: boolean;
  setDialogState: (b: boolean) => void;
}) {
  const [isPending, startTransition] = useTransition();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      oldPassword: "",
      password: "",
      confirmPassword: "",
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      startTransition(async () => {
        const { success } = await updatePasswordWithOld(values.oldPassword, values.password);

        if (!success) {
          form.setError("oldPassword", { message: "Invalid password" });
          return;
        }

        onOpenChange(false);
        toast.success("You can now log in with your new password.");
        setTimeout(() => {
          signOut({ callbackUrl: "/" });
        }, 1500);
      });
    } catch (error) {
      toast.error("Failed to reset the password. Please try again.");
    }
  }

  function onOpenChange(open: boolean) {
    form.reset();
    setDialogState(open);
  }

  return (
    <Dialog open={isDialogOpen} onOpenChange={onOpenChange}>
      <DialogContent className="p-6">
        <DialogHeader>
          <DialogTitle>Reset password</DialogTitle>
          <DialogDescription>Enter your new password to reset your password</DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="grid gap-4">
              <FormField
                control={form.control}
                name="oldPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Old Password</FormLabel>
                    <FormControl>
                      <PasswordInput aria-describedby="Old Password" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>New Password</FormLabel>
                    <FormControl>
                      <PasswordInput aria-describedby="New Password" {...field} />
                    </FormControl>
                    <FormDescription>
                      Password must be at least 6 characters long and less than 20 characters long.
                      Password must have at least one lowercase letter, one uppercase letter, one
                      number, and one symbol.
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
                      <PasswordInput aria-describedby="Confirm New Password" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button type="submit" loading={isPending} className="w-full">
                Reset Password
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

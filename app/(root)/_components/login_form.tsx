"use client";

import { PasswordInput } from "@/components/input_password";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronRight } from "lucide-react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import z from "zod";
import NeedHelp from "./need_help";

const formSchema = z.object({
  email: z.string().email({ message: "Invalid email address" }),
  password: z.string().min(6, { message: "Must be 6 or more characters long" }),
});

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    const response = await signIn("credentials", {
      email: values.email,
      password: values.password,
      redirect: false,
    });

    if (!response?.ok) {
      form.setError("email", { type: "manual", message: "Invalid credential" });
      form.setError("password", { type: "manual", message: "Invalid credential" });
      return;
    }

    toast.success("You are signed in!");
    router.replace(searchParams.get("callbackUrl") ?? "/homepage");
  }

  const { isSubmitSuccessful, isSubmitted, isSubmitting } = form.formState;

  return (
    <Card className="w-[450px]">
      <CardHeader>
        <CardDescription>Welcome back</CardDescription>
        <CardTitle>Login to your account</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid w-full items-center gap-4">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input type="email" placeholder="Email" autoComplete="email" {...field} />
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
                    <FormControl>
                      <PasswordInput
                        placeholder="Password"
                        autoComplete="current-password"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                loading={isSubmitting || (isSubmitSuccessful && isSubmitted)}
                className="w-full"
              >
                Login Now <ChevronRight />
              </Button>
            </form>
          </Form>
        </div>
      </CardContent>
      {/* <CardFooter className="justify-center space-x-2">
        <p className="text-opacity-15">Need help on your account?</p>
        <NeedHelp />
      </CardFooter> */}
    </Card>
  );
}

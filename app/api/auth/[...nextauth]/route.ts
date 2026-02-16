import { auth_options } from "@/lib/auth-options";
import NextAuth from "next-auth";

const handler = NextAuth(auth_options);

export const dynamic = "force-dynamic";

export { handler as GET, handler as POST };

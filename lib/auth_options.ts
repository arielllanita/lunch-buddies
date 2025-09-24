import { loginUser } from "@/actions/user.action";
import { NextAuthOptions } from "next-auth";
import Credentials from "next-auth/providers/credentials";

export const auth_options: NextAuthOptions = {
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, req) {
        if (!credentials?.email || !credentials?.password) return null;

        const user = await loginUser(credentials.email, credentials.password);

        console.log("user", user);

        if (!user || !user.isActive) return null;
        if (user?.group && !user.group.isActive) return null;

        const sessionUser = {
          id: user.id,
          first_name: user.firstName,
          last_name: user.lastName,
          role: user.role,
        };

        return sessionUser;
      },
      type: "credentials",
    }),
  ],
  callbacks: {
    jwt: async ({ token, user }) => {
      if (user) {
        token.user = user;
      }
      return token;
    },
    session: async ({ session, token }) => {
      if (token?.user) {
        session.user = token.user;
      }
      return session;
    },
  },
  pages: { signIn: "/" },
  session: {
    strategy: "jwt",
    maxAge: 43200,
  },
};

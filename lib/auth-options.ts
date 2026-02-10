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

        // If user is not active or user's group is not active, don't allow login
        if (!user?.isActive || user?.group?.isActive === false) return null;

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
    maxAge: 14400, // 4 hours
  },
};

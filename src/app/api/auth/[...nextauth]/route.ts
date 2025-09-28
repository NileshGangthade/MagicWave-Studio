import NextAuth, { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  session: { strategy: "jwt" },
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    async signIn() {
      return true;
    },
    async jwt({ token }) {
      const adminEnv = process.env.ADMIN_EMAILS || process.env.ADMIN_EMAIL;
      const adminEmails = adminEnv
        ? adminEnv
            .split(",")
            .map((e) => e.trim().toLowerCase())
            .filter(Boolean)
        : [];

      if (token?.email) {
        token.isAdmin = adminEmails.includes(token.email.toLowerCase());
      }
      return token;
    },
    async session({ session, token }) {
      session.isAdmin = token?.isAdmin === true;
      return session;
    },
  },
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };

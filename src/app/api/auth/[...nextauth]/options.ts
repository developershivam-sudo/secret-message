import { NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcrypt"
import dbConnect from "@/lib/dbConnect"
import userModel from "@/models/user.model"


export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      id: "credentials",
      name: "Credentials",
      credentials: {
        identifier: { label: "Email or Username", type: "text" },
        password: { label: "Password", type: "password" }
      },

      async authorize(credentials) {
        if (!credentials?.identifier || !credentials.password) {
          return null
        }

        await dbConnect()
        try {
          const user = await userModel.findOne({
            $or: [
              { email: credentials.identifier },
              { username: credentials.identifier }
            ]
          })

          if (!user) {
            throw new Error("No user found with this email/username")
          }

          if (!user.isVerified) {
            throw new Error("Please verify your account before login")
          }

          const isPasswordCorrect = await bcrypt.compare(credentials.password, user.password)
          if (isPasswordCorrect) {
            return {
              id: user._id.toString(),
              _id: user._id.toString(),
              email: user.email,
              name: user.username,
              isVerified: user.isVerified,
              isAcceptingMessages: user.isAcceptingMessage,
              username: user.username,
            }
          } else {
            throw new Error("Incorrect Password")
          }

        } catch (err) {
          throw err instanceof Error ? err : new Error("Authentication failed")
        }
      }
    })
  ],

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token._id = user._id?.toString()
        token.isVerified = user.isVerified
        token.isAcceptingMessages = user.isAcceptingMessages
        token.username = user.username
      }

      return token
    },

    async session({ session, token }) {
      if (token) {
        session.user._id = token._id as string
        session.user.isVerified = token.isVerified as boolean
        session.user.isAcceptingMessages = token.isAcceptingMessages as boolean
        session.user.username = token.username as string
      }

      return session
    }
  },

  pages: {
    signIn: "/sign-in"
  },

  session: {
    strategy: "jwt"
  },
  
  secret: process.env.NEXTAUTH_SECRET,

}
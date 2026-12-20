import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { jwt } from "better-auth/plugins";
import { db, mongoClient } from "./mongodb";

const baseURL = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";

export const auth = betterAuth({
  appName: "Bechedaw.com",
  baseURL,
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins: [baseURL],

  database: mongodbAdapter(db, { client: mongoClient }),

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    autoSignIn: true,
  },

  // Google login (optional): .env.local-এ GOOGLE_CLIENT_ID ও
  // GOOGLE_CLIENT_SECRET থাকলেই চালু হবে। Google দিয়ে register করলে
  // buyer (user) account হবে; seller হতে চাইলে পরে Become a Seller থেকে
  // application করতে হবে।
  ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ? {
        socialProviders: {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          },
        },
      }
    : {}),

  user: {
    modelName: "users",
    additionalFields: {
      // Register-এর সময় ব্যবহারকারী শুধু এই পছন্দটা জানাতে পারে: Buy নাকি Sell।
      // আসল role server নিজে বসায় (নিচের databaseHooks দেখো)।
      accountType: {
        type: ["user", "seller"],
        required: false,
        defaultValue: "user",
        input: true,
      },
      // input: false মানে register/profile request-এ কেউ এই field বসাতে পারবে না।
      // তাই কেউ role: "admin" পাঠিয়ে admin হতে পারবে না।
      role: {
        type: ["admin", "user", "seller"],
        required: false,
        defaultValue: "user",
        input: false,
      },
      sellerStatus: {
        type: ["pending", "approved", "rejected"],
        required: false,
        input: false,
      },
      isBanned: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
      wishlist: {
        type: "string[]",
        required: false,
        defaultValue: [],
        input: false,
      },
      phone: { type: "string", required: false, input: true },
      address: { type: "string", required: false, input: true },
      businessName: { type: "string", required: false, input: true },
      businessDescription: { type: "string", required: false, input: true },
    },
  },

  session: { modelName: "sessions" },
  account: { modelName: "accounts" },
  verification: { modelName: "verifications" },

  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const wantsToSell = user.accountType === "seller";
          return {
            data: {
              ...user,
              role: wantsToSell ? "seller" : "user",
              sellerStatus: wantsToSell ? "pending" : undefined,
              isBanned: false,
              wishlist: [],
            },
          };
        },
      },
    },
  },

  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path === "/sign-up/email") {
        const password = (ctx.body as { password?: string } | undefined)
          ?.password;
        const valid =
          typeof password === "string" &&
          password.length >= 6 &&
          /[A-Z]/.test(password) &&
          /[a-z]/.test(password);
        if (!valid) {
          throw new APIError("BAD_REQUEST", {
            message:
              "Password must be at least 6 characters with one uppercase and one lowercase letter",
          });
        }
      }
    }),
  },

  plugins: [
    jwt({
      jwt: {
        expirationTime: "15m",
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          role: user.role,
          sellerStatus: user.sellerStatus,
        }),
      },
    }),
  ],
});

export type Session = typeof auth.$Infer.Session;

/**
 * Admin account seed script.
 * চালানোর নিয়ম: npm run seed:admin
 *
 * .env.local-এ ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD থাকতে হবে
 * (server-এর .env-তে যেই value বসিয়েছো, হুবহু একই)।
 * Admin public register দিয়ে তৈরি হয় না — এই script-ই একমাত্র পথ।
 *
 * Account আগে থেকে থাকলেও script-টা ADMIN_PASSWORD-কেই login password
 * হিসেবে বসিয়ে দেয় (password reset), যাতে পুরনো password মনে না থাকলেও
 * বা account Google দিয়ে বানানো হলেও email-password দিয়ে login করা যায়।
 */
import { hashPassword } from "better-auth/crypto";
import { ObjectId } from "mongodb";
import { auth } from "../src/lib/auth";
import { db, mongoClient } from "../src/lib/mongodb";

async function main() {
  const name = process.env.ADMIN_NAME ?? "Admin";
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD are required in .env.local");
  }
  if (password.length < 6 || !/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
    throw new Error(
      "ADMIN_PASSWORD must be at least 6 characters with one uppercase and one lowercase letter",
    );
  }

  const users = db.collection("users");
  let existing = await users.findOne({ email });

  if (!existing) {
    await auth.api.signUpEmail({
      body: { name, email, password, accountType: "user" },
    });
    existing = await users.findOne({ email });
    console.log(`Admin account created: ${email}`);
  } else {
    console.log(`Account already exists: ${email}`);

    // পুরনো account-এর password ADMIN_PASSWORD দিয়ে reset করো।
    // Google দিয়ে বানানো account-এ credential record নাও থাকতে পারে,
    // তখন নতুন করে তৈরি করা হয়।
    const accounts = db.collection("accounts");
    const passwordHash = await hashPassword(password);
    const userId = existing._id;
    const result = await accounts.updateOne(
      {
        providerId: "credential",
        $or: [{ userId }, { userId: userId.toString() }],
      },
      { $set: { password: passwordHash, updatedAt: new Date() } },
    );
    if (result.matchedCount === 0) {
      await accounts.insertOne({
        _id: new ObjectId(),
        userId,
        accountId: userId.toString(),
        providerId: "credential",
        password: passwordHash,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }
    console.log("Admin password set from ADMIN_PASSWORD.");
  }

  await users.updateOne(
    { email },
    {
      $set: { role: "admin", isBanned: false, updatedAt: new Date() },
      $unset: { sellerStatus: "" },
    },
  );
  console.log("Role set to admin. Login with ADMIN_EMAIL and ADMIN_PASSWORD.");

  // BetterAuth-এর index তৈরি শেষ হওয়ার সুযোগ দিয়ে তারপর connection বন্ধ করো,
  // না হলে MongoPoolClosedError লেখা আসে।
  await new Promise((resolve) => setTimeout(resolve, 1500));
  await mongoClient.close();
}

main().catch(async (error) => {
  console.error("Seed admin failed:", error);
  await mongoClient.close().catch(() => undefined);
  process.exit(1);
});

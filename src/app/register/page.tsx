"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import toast from "react-hot-toast";
import { signUp } from "@/lib/auth-client";
import GoogleButton from "@/components/GoogleButton";
import PasswordInput from "@/components/PasswordInput";
import ProfileImageUpload from "@/components/ProfileImageUpload";

export default function RegisterPage() {
  const router = useRouter();
  const [accountType, setAccountType] = useState<"user" | "seller">("user");
  const [loading, setLoading] = useState(false);
  const [profileImage, setProfileImage] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") ?? "");

    if (
      password.length < 6 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password)
    ) {
      toast.error(
        "Password must be at least 6 characters with one uppercase and one lowercase letter",
      );
      return;
    }

    setLoading(true);
    const { error } = await signUp.email({
      name: String(form.get("name") ?? "").trim(),
      email: String(form.get("email") ?? "").trim(),
      password,
      image: profileImage.trim() || undefined,
      accountType,
      phone: String(form.get("phone") ?? "").trim() || undefined,
      businessName:
        accountType === "seller"
          ? String(form.get("businessName") ?? "").trim() || undefined
          : undefined,
      businessDescription:
        accountType === "seller"
          ? String(form.get("businessDescription") ?? "").trim() || undefined
          : undefined,
    });
    setLoading(false);

    if (error) {
      toast.error(error.message ?? "Registration failed");
      return;
    }

    toast.success(
      accountType === "seller"
        ? "Seller account created. Admin approval is pending."
        : "Account created successfully",
    );
    router.push("/dashboard");
    router.refresh();
  };

  return (
    <section className="mx-auto max-w-xl px-4 py-12">
      <div className="card border border-base-300 bg-base-100 shadow-sm">
        <div className="card-body">
          <h1 className="card-title text-2xl">Create your account</h1>
          <p className="text-sm text-base-content/70">
            Join Bechedaw.com to buy or sell pre-owned goods.
          </p>

          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setAccountType("user")}
                className={`btn ${accountType === "user" ? "btn-primary" : "btn-outline"}`}
              >
                I want to Buy
              </button>
              <button
                type="button"
                onClick={() => setAccountType("seller")}
                className={`btn ${accountType === "seller" ? "btn-primary" : "btn-outline"}`}
              >
                I want to Sell
              </button>
            </div>
            {accountType === "seller" && (
              <div role="alert" className="alert alert-warning text-sm">
                Seller accounts need admin approval before creating listings.
              </div>
            )}

            <label className="form-control">
              <span className="label-text mb-1 font-medium">Full name</span>
              <input
                name="name"
                required
                className="input input-bordered w-full"
                placeholder="Your name"
              />
            </label>
            <label className="form-control">
              <span className="label-text mb-1 font-medium">Email</span>
              <input
                name="email"
                type="email"
                required
                className="input input-bordered w-full"
                placeholder="you@example.com"
              />
            </label>
            <div className="form-control">
              <span className="label-text mb-1 font-medium">Password</span>
              <PasswordInput
                placeholder="At least 6 characters, upper + lower case"
                autoComplete="new-password"
              />
            </div>
            <ProfileImageUpload
              value={profileImage}
              onChange={setProfileImage}
              onUploadingChange={setUploadingImage}
            />
            <label className="form-control">
              <span className="label-text mb-1 font-medium">
                Phone (optional)
              </span>
              <input
                name="phone"
                className="input input-bordered w-full"
                placeholder="01XXXXXXXXX"
              />
            </label>

            {accountType === "seller" && (
              <>
                <label className="form-control">
                  <span className="label-text mb-1 font-medium">
                    Business / shop name
                  </span>
                  <input
                    name="businessName"
                    required
                    className="input input-bordered w-full"
                    placeholder="Your shop name"
                  />
                </label>
                <label className="form-control">
                  <span className="label-text mb-1 font-medium">
                    Business description
                  </span>
                  <textarea
                    name="businessDescription"
                    className="textarea textarea-bordered w-full"
                    placeholder="What do you sell?"
                  />
                </label>
              </>
            )}

            <button
              disabled={loading || uploadingImage}
              className="btn btn-primary w-full"
            >
              {loading || uploadingImage ? (
                <span className="loading loading-spinner loading-sm" />
              ) : (
                "Register"
              )}
            </button>
          </form>

          <div className="divider text-sm">OR</div>
          <GoogleButton />
          <p className="text-center text-xs text-base-content/60">
            Google দিয়ে register করলে buyer account হবে। Seller হতে চাইলে পরে
            Become a Seller থেকে application করো।
          </p>

          <p className="mt-2 text-center text-sm">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-primary">
              Login
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}

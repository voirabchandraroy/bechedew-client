"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import toast from "react-hot-toast";
import { signIn } from "@/lib/auth-client";
import GoogleButton from "@/components/GoogleButton";
import PasswordInput from "@/components/PasswordInput";

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);

    setLoading(true);
    const { error } = await signIn.email({
      email: String(form.get("email") ?? "").trim(),
      password: String(form.get("password") ?? ""),
    });
    setLoading(false);

    if (error) {
      toast.error(error.message ?? "Invalid email or password");
      return;
    }

    toast.success("Welcome back!");
    router.push("/dashboard");
    router.refresh();
  };

  return (
    <section className="mx-auto max-w-md px-4 py-12">
      <div className="card border border-base-300 bg-base-100 shadow-sm">
        <div className="card-body">
          <h1 className="card-title text-2xl">Welcome back</h1>
          <p className="text-sm text-base-content/70">
            Login to continue buying and selling on Bechedaw.com.
          </p>

          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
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
                placeholder="Your password"
                autoComplete="current-password"
              />
            </div>
            <button disabled={loading} className="btn btn-primary w-full">
              {loading ? (
                <span className="loading loading-spinner loading-sm" />
              ) : (
                "Login"
              )}
            </button>
          </form>

          <div className="divider text-sm">OR</div>
          <GoogleButton />

          <p className="mt-2 text-center text-sm">
            New to Bechedaw?{" "}
            <Link href="/register" className="font-semibold text-primary">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}

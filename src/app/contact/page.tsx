"use client";

import { Mail, MapPin, Phone, Send } from "lucide-react";
import { FormEvent, useState } from "react";
import toast from "react-hot-toast";

export default function ContactPage() {
  const [sending, setSending] = useState(false);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSending(true);
    setTimeout(() => {
      setSending(false);
      toast.success("Message sent! We will get back to you soon.");
      (e.target as HTMLFormElement).reset();
    }, 600);
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-14">
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-bold lg:text-4xl">Contact Us</h1>
        <p className="mt-2 text-base-content/60">
          Questions about an order, selling, or your account? We are here to help.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-4">
          {[
            { icon: MapPin, title: "Office", text: "Dhaka, Bangladesh" },
            { icon: Mail, title: "Email", text: "support@bechedaw.com" },
            { icon: Phone, title: "Phone", text: "+880 1XXX-XXXXXX" },
          ].map((item) => (
            <div key={item.title} className="flex items-start gap-4 rounded-2xl border border-base-300 bg-base-100 p-5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-base-200 text-primary">
                <item.icon className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-semibold">{item.title}</h2>
                <p className="text-sm text-base-content/60">{item.text}</p>
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={submit}
          className="space-y-4 rounded-2xl border border-base-300 bg-base-100 p-6 shadow-sm"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="form-control">
              <span className="label-text mb-1 font-medium">Your name</span>
              <input required className="input input-bordered w-full" placeholder="Full name" />
            </label>
            <label className="form-control">
              <span className="label-text mb-1 font-medium">Email</span>
              <input required type="email" className="input input-bordered w-full" placeholder="you@example.com" />
            </label>
          </div>
          <label className="form-control">
            <span className="label-text mb-1 font-medium">Subject</span>
            <input required className="input input-bordered w-full" placeholder="How can we help?" />
          </label>
          <label className="form-control">
            <span className="label-text mb-1 font-medium">Message</span>
            <textarea required rows={5} className="textarea textarea-bordered w-full" placeholder="Write your message..." />
          </label>
          <button type="submit" disabled={sending} className="btn btn-primary w-full sm:w-auto">
            {sending ? <span className="loading loading-spinner loading-sm" /> : <><Send className="h-4 w-4" /> Send Message</>}
          </button>
        </form>
      </div>
    </section>
  );
}

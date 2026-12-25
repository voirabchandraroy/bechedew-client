"use client";

import { Bot, Send, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";
import { apiPost, formatPrice } from "@/lib/api";
import type { Listing } from "@/lib/types";

interface ChatMessage {
  role: "user" | "assistant";
  text: string;
  listings?: Listing[];
  error?: boolean;
}

export default function AiChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      text: "Hi! I'm the Bechedaw Assistant. Tell me what you're looking for — for example, “a used iPhone under ৳40,000 in Dhaka”.",
    },
  ]);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open, sending]);

  const send = async (e: FormEvent) => {
    e.preventDefault();
    const message = input.trim();
    if (!message || sending) return;
    setMessages((m) => [...m, { role: "user", text: message }]);
    setInput("");
    setSending(true);
    try {
      const res = await apiPost<{ reply?: string; listings?: Listing[] }>(
        "/ai/chat",
        { message },
        false,
      );
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          text: res.data?.reply ?? "Here is what I found for you.",
          listings: res.data?.listings ?? [],
        },
      ]);
    } catch (err) {
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          error: true,
          text:
            err instanceof Error
              ? `Sorry, I couldn't respond: ${err.message}`
              : "Sorry, something went wrong. Please try again.",
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="print:hidden">
      {open && (
        <div className="fixed bottom-24 right-4 z-[60] flex h-[min(560px,calc(100dvh-8rem))] w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-base-300 bg-base-100 shadow-2xl">
          <div className="flex items-center gap-3 bg-primary px-4 py-3 text-primary-content">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20">
              <Bot className="h-5 w-5" />
            </span>
            <div className="flex-1">
              <p className="font-semibold leading-tight">Bechedaw Assistant</p>
              <p className="text-xs opacity-80">AI shopping help</p>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="btn btn-ghost btn-circle btn-sm text-primary-content"
              aria-label="Close chat"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-base-200/60 p-4">
            {messages.map((msg, i) => (
              <div key={i} className={msg.role === "user" ? "text-right" : ""}>
                <div
                  className={`inline-block max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-left text-sm ${
                    msg.role === "user"
                      ? "bg-primary text-primary-content"
                      : msg.error
                        ? "border border-error/40 bg-error/10 text-error"
                        : "border border-base-300 bg-base-100"
                  }`}
                >
                  {msg.text}
                </div>
                {msg.listings && msg.listings.length > 0 && (
                  <div className="mt-2 space-y-2">
                    {msg.listings.map((listing) => (
                      <Link
                        key={listing._id}
                        href={`/listings/${listing._id}`}
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-3 rounded-xl border border-base-300 bg-base-100 p-2 text-left transition hover:border-primary"
                      >
                        {listing.images?.[0] ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={listing.images[0]}
                            alt={listing.title}
                            className="h-12 w-16 shrink-0 rounded-lg object-cover"
                          />
                        ) : (
                          <span className="flex h-12 w-16 shrink-0 items-center justify-center rounded-lg bg-base-200 text-xs text-base-content/40">
                            No image
                          </span>
                        )}
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-medium">
                            {listing.title}
                          </span>
                          <span className="block text-sm font-bold text-primary">
                            {formatPrice(listing.price)}
                          </span>
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {sending && (
              <div className="flex items-center gap-2 text-sm text-base-content/60">
                <span className="loading loading-dots loading-sm" /> Thinking...
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <form onSubmit={send} className="flex gap-2 border-t border-base-300 p-3">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about products..."
              className="input input-bordered w-full"
              aria-label="Chat message"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="btn btn-primary btn-square shrink-0"
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      <button
        onClick={() => setOpen((o) => !o)}
        className="btn btn-primary btn-circle fixed bottom-5 right-5 z-[60] h-14 w-14 shadow-xl"
        aria-label={open ? "Close AI assistant" : "Open AI assistant"}
        title="Bechedaw Assistant"
      >
        {open ? <X className="h-6 w-6" /> : <Sparkles className="h-6 w-6" />}
      </button>
    </div>
  );
}

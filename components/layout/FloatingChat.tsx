"use client";

import { useEffect, useState } from "react";
import { MessageSquare, X, Send } from "lucide-react";
import { createClient } from "@/utils/supabase/client";

interface FaqEntry {
  q: string;
  a: string;
}

const QUICK_FAQS: FaqEntry[] = [
  {
    q: "How does the 5-tier budget model work?",
    a: "Every service has 5 clear tiers (Starter to Enterprise). Slide your budget to see the exact deliverables unlocked.",
  },
  {
    q: "What if my budget is between two tiers?",
    a: "You get placed in the Floor-Tier and receive the entire difference as a Surplus Value Boost (extra pages, revisions, or priority features).",
  },
  {
    q: "How fast will an admin respond?",
    a: "All custom scope requests and client messages receive a guaranteed admin response within 24 hours.",
  },
];

export default function FloatingChat() {
  const [open, setOpen] = useState(false);
  const [faqs, setFaqs] = useState<FaqEntry[]>(QUICK_FAQS);
  const [messages, setMessages] = useState([
    {
      from: "bot",
      text: "Hi! Welcome to MIQSPIRE DIGITAL. Pick a question below or type your query.",
    },
  ]);
  const [input, setInput] = useState("");

  useEffect(() => {
    if (
      !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    ) {
      return;
    }

    let active = true;
    const supabase = createClient();

    supabase
      .from("floating_chat_faqs")
      .select("question, answer")
      .eq("is_active", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true })
      .then(({ data, error }) => {
        if (!active || error || !data || data.length === 0) return;
        setFaqs(
          data.map((row) => ({
            q: row.question,
            a: row.answer,
          }))
        );
      });

    return () => {
      active = false;
    };
  }, []);

  const handleFaqClick = (faq: FaqEntry) => {
    setMessages((prev) => [
      ...prev,
      { from: "user", text: faq.q },
      { from: "bot", text: faq.a },
    ]);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    setMessages((prev) => [
      ...prev,
      { from: "user", text: input },
      {
        from: "bot",
        text: "Thanks! For live project chat with our admin team (24h SLA), please log in or submit via the Contact page.",
      },
    ]);
    setInput("");
  };

  return (
    <div className="fixed bottom-16 right-4 z-40 md:bottom-6 md:right-6">
      {open && (
        <div className="layout-floating-chat-panel mb-3 flex h-96 w-80 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:w-96 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between bg-indigo-600 px-4 py-3 text-white">
            <div>
              <p className="text-sm font-semibold">MIQSPIRE Instant FAQ Bot</p>
              <p className="font-aisha text-sm text-indigo-100">
                24h Admin Response Guaranteed
              </p>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close chat">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-3 text-xs">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`max-w-[85%] rounded-xl px-3 py-2 leading-relaxed ${
                  m.from === "bot"
                    ? "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                    : "ml-auto bg-indigo-600 text-white"
                }`}
              >
                {m.text}
              </div>
            ))}
            <div className="space-y-1.5 pt-2">
              {faqs.map((faq) => (
                <button
                  key={faq.q}
                  onClick={() => handleFaqClick(faq)}
                  className="font-aisha block w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-left text-sm text-indigo-700 hover:border-indigo-400 hover:bg-indigo-50/60 dark:border-slate-700 dark:bg-slate-950/60 dark:text-indigo-300 dark:hover:border-indigo-500"
                >
                  {faq.q}
                </button>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleSend}
            className="flex border-t border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a quick question..."
              className="flex-1 bg-transparent px-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none dark:text-white dark:placeholder-slate-500"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="rounded-lg bg-indigo-600 p-2 text-white hover:bg-indigo-700 dark:hover:bg-indigo-500"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}

      <button
        onClick={() => setOpen(!open)}
        aria-label="Open FAQ Chatbot"
        className="ml-auto flex h-13 w-13 items-center justify-center rounded-full bg-indigo-600 p-3.5 text-white shadow-lg shadow-indigo-600/25 transition hover:scale-105 hover:bg-indigo-700 dark:shadow-indigo-600/30 dark:hover:bg-indigo-500"
      >
        <MessageSquare className="h-6 w-6" />
      </button>
    </div>
  );
}
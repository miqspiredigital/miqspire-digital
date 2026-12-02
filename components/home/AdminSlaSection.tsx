"use client";

import { useRouter } from "next/navigation";
import { MessageCircleCheck, MessageCircleMore } from "lucide-react";
import { createClient } from "@/utils/supabase/client";

export default function AdminSlaSection() {
  const router = useRouter();
  const supabase = createClient();

  const handleChatHere = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      router.push("/dashboard/chat");
    } else {
      router.push("/auth?redirect=/dashboard/chat");
    }
  };

  return (
    <section className="pb-20 pt-6 lg:pb-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:pl-20 lg:pr-8">
        <div className="rounded-3xl border border-indigo-200 bg-gradient-to-r from-indigo-50 via-white to-slate-50 p-8 shadow-xs sm:p-12 dark:border-indigo-500/40 dark:from-indigo-950/70 dark:via-slate-900 dark:to-slate-900 dark:shadow-none">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold text-slate-900 sm:text-4xl dark:text-white">
              24 - Hour Admin Response SLA
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
              Have a project brief, budget question, or custom requirement? Connect instantly via WhatsApp or open a direct real-time conversation with our admin team—guaranteed response within 24 hours.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <a
                href="https://wa.me/918137017304"
                target="_blank"
                rel="noopener noreferrer"
                className="font-aisha inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 text-sm text-white transition-transform duration-300 ease-in-out hover:scale-105 hover:bg-emerald-700 dark:hover:bg-emerald-500"
              >
                <MessageCircleCheck className="h-4 w-4" /> Chat on WhatsApp
              </a>

              <button
                onClick={handleChatHere}
                className="font-aisha inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm text-white transition-transform duration-300 ease-in-out hover:scale-105 hover:bg-indigo-700 dark:hover:bg-indigo-500"
              >
                <MessageCircleMore className="h-4 w-4" /> Chat here
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
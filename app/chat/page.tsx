"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { User } from "@supabase/supabase-js";
import {
  AlertCircle,
  ArrowLeft,
  CheckCheck,
  Loader2,
  LogOut,
  Send,
} from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import {
  ChatMessage,
  formatMessageTime,
} from "@/types/chat";

export default function PublicChatPage() {
  const router = useRouter();
  const supabase = createClient();
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [user, setUser] = useState<User | null>(null);

  // Auth form state
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [designation, setDesignation] = useState("");
  const [password, setPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Chat state
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  const syncClientProfileAndMessages = async (activeUser: User) => {
    const meta = activeUser.user_metadata || {};
    const displayName =
      String(meta.name || "").trim() ||
      activeUser.email?.split("@")[0] ||
      "Client";

    await supabase.from("client_profiles").upsert(
      {
        id: activeUser.id,
        name: displayName,
        email: activeUser.email || "",
        mobile_number: String(meta.mobile_number || "").trim(),
        company_name: String(meta.company_name || "").trim(),
        designation: String(meta.designation || "").trim(),
        last_seen_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    );

    const { data, error } = await supabase
      .from("chat_messages")
      .select("*")
      .eq("client_id", activeUser.id)
      .order("created_at", { ascending: true });

    if (!error && Array.isArray(data)) {
      setMessages(data as ChatMessage[]);
    }

    await supabase
      .from("chat_messages")
      .update({ read_by_client: true })
      .eq("client_id", activeUser.id)
      .eq("sender_role", "admin")
      .eq("read_by_client", false);
  };

  useEffect(() => {
    let active = true;

    async function initSession() {
      const {
        data: { user: currentUser },
      } = await supabase.auth.getUser();

      if (!active) return;

      if (currentUser?.app_metadata?.role === "admin") {
        router.replace("/admin/chat");
        return;
      }

      setUser(currentUser || null);
      if (currentUser) {
        await syncClientProfileAndMessages(currentUser);
      }
      if (active) setCheckingAuth(false);
    }

    initSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!active) return;
      const nextUser = session?.user || null;

      if (nextUser?.app_metadata?.role === "admin") {
        router.replace("/admin/chat");
        return;
      }

      setUser(nextUser);
      if (nextUser) {
        await syncClientProfileAndMessages(nextUser);
      } else {
        setMessages([]);
      }
      setCheckingAuth(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  // Presence heartbeat & realtime messages (INSERT + UPDATE read receipts)
  useEffect(() => {
    if (!user) return;
    const clientId = user.id;

    const pingPresence = () => {
      supabase
        .from("client_profiles")
        .update({ last_seen_at: new Date().toISOString() })
        .eq("id", clientId)
        .then(() => {});
    };

    pingPresence();
    const heartbeat = window.setInterval(pingPresence, 30_000);

    const channel = supabase
      .channel(`client-chat-${clientId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "chat_messages",
          filter: `client_id=eq.${clientId}`,
        },
        (payload) => {
          const incoming = payload.new as ChatMessage;
          setMessages((prev) => {
            if (prev.some((m) => m.id === incoming.id)) return prev;
            return [...prev, incoming];
          });
          if (incoming.sender_role === "admin") {
            supabase
              .from("chat_messages")
              .update({ read_by_client: true })
              .eq("id", incoming.id)
              .then(() => {});
          }
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "chat_messages",
          filter: `client_id=eq.${clientId}`,
        },
        (payload) => {
          const updated = payload.new as ChatMessage;
          setMessages((prev) =>
            prev.map((m) => (m.id === updated.id ? { ...m, ...updated } : m))
          );
        }
      )
      .subscribe();

    return () => {
      window.clearInterval(heartbeat);
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);

    try {
      if (authMode === "login") {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (error) {
          setAuthError(error.message);
          return;
        }

        if (data.user) {
          if (data.user.app_metadata?.role === "admin") {
            router.replace("/admin/chat");
            return;
          }
          setUser(data.user);
          await syncClientProfileAndMessages(data.user);
        }
      } else {
        if (!name.trim() || !mobileNumber.trim() || !designation.trim()) {
          setAuthError(
            "Please fill in your name, mobile number, and designation."
          );
          return;
        }

        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              name: name.trim(),
              mobile_number: mobileNumber.trim(),
              company_name: companyName.trim(),
              designation: designation.trim(),
            },
          },
        });

        if (error) {
          setAuthError(error.message);
          return;
        }

        if (data.session?.user) {
          setUser(data.session.user);
          await syncClientProfileAndMessages(data.session.user);
        } else {
          const { data: signInData, error: signInErr } =
            await supabase.auth.signInWithPassword({
              email: email.trim(),
              password,
            });
          if (signInErr) {
            setAuthError(signInErr.message);
            return;
          }
          if (signInData.user) {
            setUser(signInData.user);
            await syncClientProfileAndMessages(signInData.user);
          }
        }
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !draft.trim() || sending) return;

    const text = draft.trim();
    setDraft("");
    setChatError(null);
    setSending(true);

    const { data, error } = await supabase
      .from("chat_messages")
      .insert({
        client_id: user.id,
        sender_role: "client",
        sender_id: user.id,
        body: text,
        read_by_admin: false,
        read_by_client: true,
      })
      .select("*")
      .single();

    if (error) {
      setChatError(error.message);
      setDraft(text);
    } else if (data) {
      setMessages((prev) =>
        prev.some((m) => m.id === data.id) ? prev : [...prev, data as ChatMessage]
      );
    }

    setSending(false);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setMessages([]);
  };

  if (checkingAuth) {
    return (
      <div className="flex min-h-[75vh] items-center justify-center bg-slate-50 text-sm text-slate-600 dark:bg-slate-950 dark:text-slate-400">
        <Loader2 className="mr-2 h-4 w-4 animate-spin text-indigo-600" />
        Checking session...
      </div>
    );
  }

  // SECTION 1: LOGIN / SIGNUP (when signed out)
  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8 dark:bg-slate-950">
        <div className="mx-auto max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900/80 dark:shadow-none">
          <div className="mb-6 flex items-center justify-between">
            <button
              type="button"
              onClick={() => router.push("/contact")}
              className="inline-flex items-center gap-1.5 text-base text-slate-600 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
              Client Chat Access
            </span>
          </div>

          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            {authMode === "login" ? "Client Login" : "Create Client Account"}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {authMode === "login"
              ? "Sign in with your email and password to chat with Admin."
              : "Register your details to start a conversation with Admin."}
          </p>

          <div className="mt-5 grid grid-cols-2 rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-950">
            <button
              type="button"
              onClick={() => {
                setAuthMode("login");
                setAuthError(null);
              }}
              className={`rounded-lg py-2 text-xl font-bold transition ${
                authMode === "login"
                  ? "bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white"
                  : "text-slate-600 dark:text-slate-400"
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode("signup");
                setAuthError(null);
              }}
              className={`rounded-lg py-2 text-xl font-bold transition ${
                authMode === "signup"
                  ? "bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white"
                  : "text-slate-600 dark:text-slate-400"
              }`}
            >
              Sign Up
            </button>
          </div>

          {authError && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-800 dark:border-rose-500/30 dark:bg-rose-950/40 dark:text-rose-300">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="mt-5 space-y-4">
            {authMode === "signup" && (
              <>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className={INPUT_CLS}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)}
                    placeholder="+91 00000 00000"
                    className={INPUT_CLS}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Company Name
                  </label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Company or organization"
                    className={INPUT_CLS}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Designation *
                  </label>
                  <input
                    type="text"
                    required
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    placeholder="e.g. Founder, Manager, Coordinator"
                    className={INPUT_CLS}
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Email *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className={INPUT_CLS}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Password *
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className={INPUT_CLS}
              />
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-xl font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
            >
              {authLoading && <Loader2 className="h-4 w-4 animate-spin" />}
              {authMode === "login" ? "Login & Open Chat" : "Sign Up & Open Chat"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // SECTION 2: WHATSAPP / TELEGRAM STYLE CHAT WINDOW (when signed in)
  return (
    <div className="min-h-screen bg-slate-100 py-4 px-2 sm:py-8 sm:px-6 lg:px-8 dark:bg-slate-950">
      <div className="mx-auto flex h-[calc(100vh-5.5rem)] max-w-4xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-slate-50 shadow-sm dark:border-slate-800 dark:bg-slate-950 dark:shadow-none">
        <header className="flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:px-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => router.push("/contact")}
              aria-label="Back"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>

            <div>
              <h1 className="text-base font-bold text-slate-900 dark:text-white">
                Admin
              </h1>
              <span className="mt-0.5 inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                Response within 24 hours guaranteed
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xl font-semibold text-slate-700 transition hover:border-rose-300 hover:text-rose-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </header>

        <div className="flex-1 space-y-3 overflow-y-auto bg-slate-100/80 px-4 py-5 sm:px-6 dark:bg-slate-950/80">
          {messages.length === 0 ? (
            <div className="mx-auto my-10 max-w-sm rounded-2xl border border-slate-200 bg-white p-4 text-center text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
              No messages yet. Send a message below to start chatting with Admin.
            </div>
          ) : (
            messages.map((msg) => {
              const isSentByClient = msg.sender_role === "client";
              const isRead = Boolean(msg.read_by_admin);

              return (
                <div
                  key={msg.id}
                  className={`flex ${
                    isSentByClient ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-2.5 shadow-2xs sm:max-w-[65%] ${
                      isSentByClient
                        ? "rounded-br-sm border border-slate-200/90 bg-stone-100 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                        : "rounded-bl-sm border border-slate-200/80 bg-white text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
                    }`}
                  >
                    <p className="whitespace-pre-wrap text-sm leading-relaxed">
                      {msg.body}
                    </p>
                    <div className="mt-1 flex items-center justify-end gap-1 text-[10px] text-slate-500 dark:text-slate-400">
                      <span>{formatMessageTime(msg.created_at)}</span>
                      {isSentByClient && (
                        <CheckCheck
                          aria-label={isRead ? "Read" : "Delivered"}
                          className={`h-3.5 w-3.5 ${
                            isRead
                              ? "text-blue-500 dark:text-blue-400"
                              : "text-slate-400 dark:text-slate-500"
                          }`}
                        />
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        {chatError && (
          <div className="border-t border-rose-200 bg-rose-50 px-4 py-2 text-xs text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/50 dark:text-rose-300">
            {chatError}
          </div>
        )}

        <form
          onSubmit={handleSendMessage}
          className="flex items-center gap-2 border-t border-slate-200 bg-white px-3 py-3 sm:px-5 dark:border-slate-800 dark:bg-slate-900"
        >
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 rounded-full border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder-slate-500"
          />
          <button
            type="submit"
            disabled={sending || !draft.trim()}
            className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600 px-4 py-2.5 text-xl font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            <span>Send</span>
          </button>
        </form>
      </div>
    </div>
  );
}

const INPUT_CLS =
  "mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder-slate-500 dark:focus:border-indigo-500";
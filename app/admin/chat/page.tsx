"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { User as SupabaseUser } from "@supabase/supabase-js";
import {
  AlertCircle,
  ArrowLeft,
  CheckCheck,
  Edit3,
  Loader2,
  Plus,
  Send,
  Trash2,
  User,
  X,
} from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import {
  ChatMessage,
  ClientProfile,
  formatMessageTime,
  isClientOnline,
} from "@/types/chat";

export default function AdminChatPage() {
  const router = useRouter();
  const supabase = createClient();
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const longPressTimerRef = useRef<number | null>(null);

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [adminUser, setAdminUser] = useState<SupabaseUser | null>(null);

  const [clients, setClients] = useState<ClientProfile[]>([]);
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [unreadCounts, setUnreadCounts] = useState<Record<string, number>>({});
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);

  const [mobilePane, setMobilePane] = useState<"list" | "chat">("list");

  const [actionMenuClient, setActionMenuClient] = useState<ClientProfile | null>(
    null
  );

  const [modalMode, setModalMode] = useState<"add" | "edit" | null>(null);
  const [editingClientId, setEditingClientId] = useState<string | null>(null);
  const [formName, setFormName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formMobile, setFormMobile] = useState("");
  const [formCompany, setFormCompany] = useState("");
  const [formDesignation, setFormDesignation] = useState("");
  const [formPassword, setFormPassword] = useState("");
  const [savingClient, setSavingClient] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const loadClientsAndUnread = async () => {
    const [{ data: clientRows }, { data: unreadRows }] = await Promise.all([
      supabase
        .from("client_profiles")
        .select("*")
        .order("name", { ascending: true }),
      supabase
        .from("chat_messages")
        .select("client_id")
        .eq("sender_role", "client")
        .eq("read_by_admin", false),
    ]);

    if (Array.isArray(clientRows)) {
      const list = clientRows as ClientProfile[];
      setClients(list);
      setSelectedClientId((prev) => prev || list[0]?.id || null);
    }

    const counts: Record<string, number> = {};
    if (Array.isArray(unreadRows)) {
      for (const row of unreadRows) {
        const cid = String(row.client_id);
        counts[cid] = (counts[cid] || 0) + 1;
      }
    }
    setUnreadCounts(counts);
  };

  useEffect(() => {
    let active = true;

    async function init() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!active) return;

      if (!user || user.app_metadata?.role !== "admin") {
        router.replace("/admin/login");
        return;
      }

      setAdminUser(user);
      await loadClientsAndUnread();
      if (active) setCheckingAuth(false);
    }

    init();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  useEffect(() => {
    if (!selectedClientId || !adminUser) return;
    const clientId = selectedClientId;
    let active = true;

    async function fetchConversation() {
      const { data } = await supabase
        .from("chat_messages")
        .select("*")
        .eq("client_id", clientId)
        .order("created_at", { ascending: true });

      if (!active) return;

      if (Array.isArray(data)) {
        setMessages(data as ChatMessage[]);
      }

      await supabase
        .from("chat_messages")
        .update({ read_by_admin: true })
        .eq("client_id", clientId)
        .eq("sender_role", "client")
        .eq("read_by_admin", false);

      if (!active) return;

      setUnreadCounts((prev) => ({ ...prev, [clientId]: 0 }));
    }

    fetchConversation();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedClientId, adminUser?.id]);

  // Realtime updates for messages, read receipts & client online presence
  useEffect(() => {
    if (!adminUser) return;

    const channel = supabase
      .channel("admin-live-chat")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "chat_messages",
        },
        (payload) => {
          const incoming = payload.new as ChatMessage;

          if (incoming.client_id === selectedClientId) {
            setMessages((prev) =>
              prev.some((m) => m.id === incoming.id)
                ? prev
                : [...prev, incoming]
            );
            if (incoming.sender_role === "client") {
              supabase
                .from("chat_messages")
                .update({ read_by_admin: true })
                .eq("id", incoming.id)
                .then(() => {});
            }
          } else if (incoming.sender_role === "client") {
            setUnreadCounts((prev) => ({
              ...prev,
              [incoming.client_id]: (prev[incoming.client_id] || 0) + 1,
            }));
          }
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "chat_messages",
        },
        (payload) => {
          const updated = payload.new as ChatMessage;
          if (updated.client_id === selectedClientId) {
            setMessages((prev) =>
              prev.map((m) => (m.id === updated.id ? { ...m, ...updated } : m))
            );
          }
        }
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "client_profiles",
        },
        () => {
          loadClientsAndUnread();
        }
      )
      .subscribe();

    const pollTimer = window.setInterval(() => {
      loadClientsAndUnread();
    }, 20_000);

    return () => {
      window.clearInterval(pollTimer);
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adminUser?.id, selectedClientId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const selectedClient = useMemo(
    () => clients.find((c) => c.id === selectedClientId) || null,
    [clients, selectedClientId]
  );

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminUser || !selectedClientId || !draft.trim() || sending) return;

    const text = draft.trim();
    setDraft("");
    setSending(true);

    const { data, error } = await supabase
      .from("chat_messages")
      .insert({
        client_id: selectedClientId,
        sender_role: "admin",
        sender_id: adminUser.id,
        body: text,
        read_by_admin: true,
        read_by_client: false,
      })
      .select("*")
      .single();

    if (!error && data) {
      setMessages((prev) =>
        prev.some((m) => m.id === data.id) ? prev : [...prev, data as ChatMessage]
      );
    }

    setSending(false);
  };

  const startLongPress = (client: ClientProfile) => {
    clearLongPress();
    longPressTimerRef.current = window.setTimeout(() => {
      setActionMenuClient(client);
    }, 550);
  };

  const clearLongPress = () => {
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const openAddModal = () => {
    setFeedback(null);
    setModalMode("add");
    setEditingClientId(null);
    setFormName("");
    setFormEmail("");
    setFormMobile("");
    setFormCompany("");
    setFormDesignation("");
    setFormPassword("");
  };

  const openEditModal = (client: ClientProfile) => {
    setActionMenuClient(null);
    setFeedback(null);
    setModalMode("edit");
    setEditingClientId(client.id);
    setFormName(client.name);
    setFormEmail(client.email);
    setFormMobile(client.mobile_number || "");
    setFormCompany(client.company_name || "");
    setFormDesignation(client.designation || "");
    setFormPassword("");
  };

  const handleSaveClient = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingClient(true);
    setFeedback(null);

    try {
      if (modalMode === "add") {
        const res = await fetch("/api/admin/clients", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: formName,
            email: formEmail,
            mobile_number: formMobile,
            company_name: formCompany,
            designation: formDesignation,
            password: formPassword,
          }),
        });
        const json = await res.json();
        if (!res.ok) {
          setFeedback({ type: "error", message: json.error || "Failed." });
          return;
        }
        setFeedback({ type: "success", message: "Client account created." });
        setModalMode(null);
        await loadClientsAndUnread();
        if (json.client?.id) {
          setSelectedClientId(json.client.id);
          setMobilePane("chat");
        }
      } else if (modalMode === "edit" && editingClientId) {
        const res = await fetch("/api/admin/clients", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: editingClientId,
            name: formName,
            email: formEmail,
            mobile_number: formMobile,
            company_name: formCompany,
            designation: formDesignation,
          }),
        });
        const json = await res.json();
        if (!res.ok) {
          setFeedback({ type: "error", message: json.error || "Failed." });
          return;
        }
        setFeedback({ type: "success", message: "Client account updated." });
        setModalMode(null);
        await loadClientsAndUnread();
      }
    } finally {
      setSavingClient(false);
    }
  };

  const handleDeleteClient = async (client: ClientProfile) => {
    setActionMenuClient(null);
    setFeedback(null);

    const res = await fetch(
      `/api/admin/clients?id=${encodeURIComponent(client.id)}`,
      { method: "DELETE" }
    );
    const json = await res.json();

    if (!res.ok) {
      setFeedback({ type: "error", message: json.error || "Delete failed." });
      return;
    }

    setFeedback({ type: "success", message: `Deleted ${client.name}.` });
    if (selectedClientId === client.id) {
      setSelectedClientId(null);
      setMessages([]);
    }
    await loadClientsAndUnread();
  };

  if (checkingAuth) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center text-sm text-slate-600 dark:text-slate-400">
        Verifying admin access...
      </div>
    );
  }

  const clientOnline = selectedClient
    ? isClientOnline(selectedClient.last_seen_at)
    : false;

  return (
    <div className="min-h-screen bg-slate-100 py-4 px-2 sm:py-6 sm:px-6 lg:px-8 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl">
        {feedback && (
          <div
            className={`mb-3 flex items-center justify-between rounded-2xl border px-4 py-2.5 text-xs font-semibold ${
              feedback.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-950/40 dark:text-emerald-300"
                : "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-500/30 dark:bg-rose-950/40 dark:text-rose-300"
            }`}
          >
            <span className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {feedback.message}
            </span>
            <button type="button" onClick={() => setFeedback(null)}>
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* TWO WINDOWS: CHATS LIST + CHATTING WINDOW */}
        <div className="grid h-[calc(100vh-7rem)] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm lg:grid-cols-12 dark:border-slate-800 dark:bg-slate-900 dark:shadow-none">
          {/* WINDOW 1: CHATS LIST */}
          <aside
            className={`relative flex flex-col border-r border-slate-200 bg-white lg:col-span-4 dark:border-slate-800 dark:bg-slate-900 ${
              mobilePane === "chat" ? "hidden lg:flex" : "flex"
            }`}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => router.push("/admin/dashboard")}
                  aria-label="Back to dashboard"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <h1 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Chats ({clients.length})
                </h1>
              </div>
              <span className="text-[11px] text-slate-400">
                Long-press client to manage
              </span>
            </div>

            <div className="flex-1 divide-y divide-slate-100 overflow-y-auto dark:divide-slate-800/80">
              {clients.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                  No signed-up clients yet. Use + to add one.
                </div>
              ) : (
                clients.map((client) => {
                  const isSelected = client.id === selectedClientId;
                  const unread = (unreadCounts[client.id] || 0) > 0;

                  return (
                    <button
                      key={client.id}
                      type="button"
                      onClick={() => {
                        setSelectedClientId(client.id);
                        setMobilePane("chat");
                      }}
                      onPointerDown={() => startLongPress(client)}
                      onPointerUp={clearLongPress}
                      onPointerLeave={clearLongPress}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        setActionMenuClient(client);
                      }}
                      className={`flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition select-none ${
                        isSelected
                          ? "bg-indigo-50/80 dark:bg-indigo-950/35"
                          : "hover:bg-slate-50 dark:hover:bg-slate-800/60"
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                          <User className="h-5 w-5" />
                        </div>
                        <span
                          className={`truncate text-sm ${
                            unread
                              ? "font-extrabold text-slate-950 dark:text-white"
                              : "font-medium text-slate-800 dark:text-slate-200"
                          }`}
                        >
                          {client.name}
                        </span>
                      </div>

                      {unread && (
                        <span
                          aria-label="Unread message"
                          className="h-3 w-3 shrink-0 rounded-full bg-rose-600"
                        />
                      )}
                    </button>
                  );
                })
              )}
            </div>

            <button
              type="button"
              onClick={openAddModal}
              aria-label="Add new client account"
              className="absolute right-5 bottom-5 flex h-13 w-13 items-center justify-center rounded-full bg-indigo-600 text-white shadow-lg transition hover:scale-105 hover:bg-indigo-700"
            >
              <Plus className="h-6 w-6" />
            </button>
          </aside>

          {/* WINDOW 2: CHATTING WINDOW */}
          <section
            className={`flex flex-col bg-slate-100/80 lg:col-span-8 dark:bg-slate-950/80 ${
              mobilePane === "list" ? "hidden lg:flex" : "flex"
            }`}
          >
            {selectedClient ? (
              <>
                <header className="flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:px-6 dark:border-slate-800 dark:bg-slate-900">
                  <button
                    type="button"
                    onClick={() => setMobilePane("list")}
                    aria-label="Back to chats list"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full text-slate-700 hover:bg-slate-100 lg:hidden dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <ArrowLeft className="h-5 w-5" />
                  </button>

                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                    <User className="h-5 w-5" />
                  </div>

                  <div>
                    <h2 className="text-base font-bold text-slate-900 dark:text-white">
                      {selectedClient.name}
                    </h2>
                    <span
                      className={`mt-0.5 inline-flex items-center gap-1.5 text-xs font-semibold ${
                        clientOnline
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      <span
                        className={`h-2 w-2 rounded-full ${
                          clientOnline ? "bg-emerald-500" : "bg-slate-400"
                        }`}
                      />
                      {clientOnline ? "Online" : "Offline"}
                    </span>
                  </div>
                </header>

                <div className="flex-1 space-y-3 overflow-y-auto px-4 py-5 sm:px-6">
                  {messages.length === 0 ? (
                    <div className="mx-auto my-10 max-w-sm rounded-2xl border border-slate-200 bg-white p-4 text-center text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                      No messages in this conversation yet.
                    </div>
                  ) : (
                    messages.map((msg) => {
                      const sentByAdmin = msg.sender_role === "admin";
                      const isRead = Boolean(msg.read_by_client);

                      return (
                        <div
                          key={msg.id}
                          className={`flex ${
                            sentByAdmin ? "justify-end" : "justify-start"
                          }`}
                        >
                          <div
                            className={`max-w-[80%] rounded-2xl px-4 py-2.5 shadow-2xs sm:max-w-[65%] ${
                              sentByAdmin
                                ? "rounded-br-sm border border-slate-200/90 bg-stone-100 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                                : "rounded-bl-sm border border-slate-200/80 bg-white text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
                            }`}
                          >
                            <p className="whitespace-pre-wrap text-sm leading-relaxed">
                              {msg.body}
                            </p>
                            <div className="mt-1 flex items-center justify-end gap-1 text-[10px] text-slate-500 dark:text-slate-400">
                              <span>{formatMessageTime(msg.created_at)}</span>
                              {sentByAdmin && (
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

                <form
                  onSubmit={handleSendReply}
                  className="flex items-center gap-2 border-t border-slate-200 bg-white px-3 py-3 sm:px-5 dark:border-slate-800 dark:bg-slate-900"
                >
                  <input
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder={`Message ${selectedClient.name}...`}
                    className="flex-1 rounded-full border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder-slate-500"
                  />
                  <button
                    type="submit"
                    disabled={sending || !draft.trim()}
                    className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
                  >
                    <Send className="h-4 w-4" />
                    <span>Send</span>
                  </button>
                </form>
              </>
            ) : (
              <div className="flex flex-1 items-center justify-center p-6 text-sm text-slate-500 dark:text-slate-400">
                Select a client from the chats list to open the conversation.
              </div>
            )}
          </section>
        </div>
      </div>

      {/* LONG-PRESS ACTION POPUP (EDIT / DELETE CLIENT ACCOUNT) */}
      {actionMenuClient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="w-full max-w-xs rounded-2xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {actionMenuClient.name}
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {actionMenuClient.email}
            </p>

            <div className="mt-4 space-y-2">
              <button
                type="button"
                onClick={() => openEditModal(actionMenuClient)}
                className="flex w-full items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <Edit3 className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                Edit Client Account
              </button>

              <button
                type="button"
                onClick={() => handleDeleteClient(actionMenuClient)}
                className="flex w-full items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-950/40 dark:text-rose-300"
              >
                <Trash2 className="h-4 w-4" />
                Delete Client Account
              </button>
            </div>

            <button
              type="button"
              onClick={() => setActionMenuClient(null)}
              className="mt-3 w-full rounded-xl py-2 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* ADD / EDIT CLIENT POPUP FORM */}
      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                {modalMode === "add"
                  ? "Add New Client Account"
                  : "Edit Client Account"}
              </h3>
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveClient} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Name *
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className={MODAL_INPUT_CLS}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Email *
                </label>
                <input
                  type="email"
                  required
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  className={MODAL_INPUT_CLS}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Mobile Number
                </label>
                <input
                  type="tel"
                  value={formMobile}
                  onChange={(e) => setFormMobile(e.target.value)}
                  className={MODAL_INPUT_CLS}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Company Name
                  </label>
                  <input
                    type="text"
                    value={formCompany}
                    onChange={(e) => setFormCompany(e.target.value)}
                    className={MODAL_INPUT_CLS}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Designation
                  </label>
                  <input
                    type="text"
                    value={formDesignation}
                    onChange={(e) => setFormDesignation(e.target.value)}
                    className={MODAL_INPUT_CLS}
                  />
                </div>
              </div>

              {modalMode === "add" && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Password *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={formPassword}
                    onChange={(e) => setFormPassword(e.target.value)}
                    className={MODAL_INPUT_CLS}
                  />
                </div>
              )}

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setModalMode(null)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xl font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingClient}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2 text-xl font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  {savingClient && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  {modalMode === "add" ? "Create Account" : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const MODAL_INPUT_CLS =
  "mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white";
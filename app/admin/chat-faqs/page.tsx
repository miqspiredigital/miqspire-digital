"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Plus,
  Pencil,
  Trash2,
  Save,
  X,
  ArrowUp,
  ArrowDown,
  MessageSquare,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowLeft,
} from "lucide-react";
import { createClient } from "@/utils/supabase/client";

export interface ChatFaqItem {
  id: string;
  question: string;
  answer: string;
  sort_order: number;
  is_active: boolean;
}

export default function AdminChatFaqsPage() {
  const router = useRouter();
  const supabase = createClient();

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [faqs, setFaqs] = useState<ChatFaqItem[]>([]);

  // Form state for adding / editing
  const [editingId, setEditingId] = useState<string | null>(null);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [isActive, setIsActive] = useState(true);

  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const loadFaqs = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("floating_chat_faqs")
      .select("id, question, answer, sort_order, is_active")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });

    if (error) {
      setStatus({ type: "error", message: error.message });
    } else {
      setFaqs(data || []);
    }
    setLoading(false);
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

      setCheckingAuth(false);
      await loadFaqs();
    }

    init();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  const resetForm = () => {
    setEditingId(null);
    setQuestion("");
    setAnswer("");
    setIsActive(true);
  };

  const handleEditClick = (item: ChatFaqItem) => {
    setStatus(null);
    setEditingId(item.id);
    setQuestion(item.question);
    setAnswer(item.answer);
    setIsActive(item.is_active);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanQ = question.trim();
    const cleanA = answer.trim();

    if (!cleanQ || !cleanA) {
      setStatus({
        type: "error",
        message: "Both question and bot answer are required.",
      });
      return;
    }

    setSaving(true);
    setStatus(null);

    try {
      if (editingId) {
        const { error } = await supabase
          .from("floating_chat_faqs")
          .update({
            question: cleanQ,
            answer: cleanA,
            is_active: isActive,
          })
          .eq("id", editingId);

        if (error) {
          setStatus({ type: "error", message: error.message });
        } else {
          setStatus({ type: "success", message: "FAQ updated." });
          resetForm();
          await loadFaqs();
        }
      } else {
        const nextOrder =
          faqs.length > 0
            ? Math.max(...faqs.map((f) => f.sort_order)) + 1
            : 1;

        const { error } = await supabase.from("floating_chat_faqs").insert({
          question: cleanQ,
          answer: cleanA,
          sort_order: nextOrder,
          is_active: isActive,
        });

        if (error) {
          setStatus({ type: "error", message: error.message });
        } else {
          setStatus({
            type: "success",
            message: "New FAQ added to the floating chat window.",
          });
          resetForm();
          await loadFaqs();
        }
      }
    } catch {
      setStatus({
        type: "error",
        message: "Could not save FAQ. Please try again.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setStatus(null);
    const { error } = await supabase
      .from("floating_chat_faqs")
      .delete()
      .eq("id", id);

    if (error) {
      setStatus({ type: "error", message: error.message });
    } else {
      if (editingId === id) resetForm();
      setStatus({ type: "success", message: "FAQ removed." });
      setFaqs((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const handleToggleActive = async (item: ChatFaqItem) => {
    setStatus(null);
    const nextState = !item.is_active;
    const { error } = await supabase
      .from("floating_chat_faqs")
      .update({ is_active: nextState })
      .eq("id", item.id);

    if (error) {
      setStatus({ type: "error", message: error.message });
    } else {
      setFaqs((prev) =>
        prev.map((f) => (f.id === item.id ? { ...f, is_active: nextState } : f))
      );
    }
  };

  const handleMove = async (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= faqs.length) return;

    const reordered = [...faqs];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);

    const updated = reordered.map((item, idx) => ({
      ...item,
      sort_order: idx + 1,
    }));

    setFaqs(updated);
    setStatus(null);

    const results = await Promise.all(
      updated.map((item) =>
        supabase
          .from("floating_chat_faqs")
          .update({ sort_order: item.sort_order })
          .eq("id", item.id)
      )
    );

    const failed = results.find((r) => r.error);
    if (failed?.error) {
      setStatus({ type: "error", message: failed.error.message });
      await loadFaqs();
    }
  };

  if (checkingAuth) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-sm text-slate-600 dark:text-slate-400">
        Verifying admin access...
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50/70 pb-24 pt-8 lg:pt-12 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900/75 dark:shadow-none">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Floating Chat Manager
            </p>
            <h1 className="mt-1 flex items-center gap-2.5 text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
              <MessageSquare className="h-7 w-7 text-indigo-600 dark:text-indigo-400" />
              Chat Widget FAQs
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Add, edit, reorder, or toggle quick questions shown inside the floating chat window.
            </p>
          </div>

          <Link
            href="/admin/dashboard"
            className="font-aisha inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-700 transition hover:border-indigo-500 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-400"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Dashboard
          </Link>
        </div>

        {/* Status Banner */}
        {status && (
          <div
            className={`mt-5 flex items-center gap-2.5 rounded-2xl border p-4 text-sm font-medium ${
              status.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-950/40 dark:text-emerald-300"
                : "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-500/30 dark:bg-rose-950/40 dark:text-rose-300"
            }`}
          >
            {status.type === "success" ? (
              <CheckCircle2 className="h-5 w-5 shrink-0" />
            ) : (
              <AlertCircle className="h-5 w-5 shrink-0" />
            )}
            <span>{status.message}</span>
          </div>
        )}

        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Add / Edit FAQ Form */}
          <div className="lg:col-span-5">
            <form
              onSubmit={handleSubmit}
              className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900/75 dark:shadow-none"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {editingId ? "Edit FAQ" : "Add New FAQ"}
                </h2>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" /> Cancel Edit
                  </button>
                )}
              </div>

              <div className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="faq-question"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300"
                  >
                    Quick Question Prompt
                  </label>
                  <input
                    id="faq-question"
                    type="text"
                    required
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder="e.g., How do I start a custom bundle?"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder-slate-500 dark:focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="faq-answer"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300"
                  >
                    Bot Reply Answer
                  </label>
                  <textarea
                    id="faq-answer"
                    rows={4}
                    required
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    placeholder="Write the response the bot sends when clicked..."
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder-slate-500 dark:focus:border-indigo-500"
                  />
                </div>

                <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span>Show in Floating Chat widget</span>
                </label>

                <button
                  type="submit"
                  disabled={saving}
                  className="font-aisha flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-base text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60 dark:hover:bg-indigo-500"
                >
                  {saving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : editingId ? (
                    <>
                      <Save className="h-4 w-4" />
                      Update FAQ
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" />
                      Add FAQ
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Existing FAQs List */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900/75 dark:shadow-none">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Configured FAQs ({faqs.length})
                </h2>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Active items appear in order
                </span>
              </div>

              {loading ? (
                <p className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                  Loading FAQs...
                </p>
              ) : faqs.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                  No FAQs in database yet. Add one on the left or keep default quick FAQs.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {faqs.map((item, idx) => (
                    <div
                      key={item.id}
                      className={`rounded-2xl border p-4 transition ${
                        item.is_active
                          ? "border-slate-200 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-950/60"
                          : "border-slate-200/70 bg-slate-100/50 opacity-65 dark:border-slate-800/60 dark:bg-slate-950/30"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                              #{idx + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleToggleActive(item)}
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                item.is_active
                                  ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300"
                                  : "bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                              }`}
                            >
                              {item.is_active ? "Active" : "Hidden"}
                            </button>
                          </div>

                          <p className="mt-1.5 text-sm font-bold text-slate-900 dark:text-white">
                            {item.question}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                            {item.answer}
                          </p>
                        </div>

                        <div className="flex shrink-0 flex-col gap-1">
                          <div className="flex gap-1">
                            <button
                              type="button"
                              onClick={() => handleMove(idx, "up")}
                              disabled={idx === 0}
                              aria-label="Move up"
                              className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-35 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMove(idx, "down")}
                              disabled={idx === faqs.length - 1}
                              aria-label="Move down"
                              className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-35 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <div className="flex gap-1">
                            <button
                              type="button"
                              onClick={() => handleEditClick(item)}
                              aria-label="Edit FAQ"
                              className="rounded-lg border border-slate-200 bg-white p-1.5 text-indigo-600 hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-900 dark:text-indigo-400 dark:hover:bg-slate-800"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(item.id)}
                              aria-label="Delete FAQ"
                              className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-950/40 dark:text-rose-400 dark:hover:bg-rose-950/70"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
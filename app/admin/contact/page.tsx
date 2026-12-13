"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Loader2,
  Mail,
  Phone,
  Save,
  Star,
  Trash2,
  XCircle,
} from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import {
  ContactPageContent,
  DEFAULT_CONTACT_PAGE_CONTENT,
} from "@/types/contact-page";
import { ClientReviewSubmission } from "@/types/review";

export default function AdminContactPage() {
  const router = useRouter();
  const supabase = createClient();

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [saving, setSaving] = useState(false);
  const [content, setContent] = useState<ContactPageContent>(
    DEFAULT_CONTACT_PAGE_CONTENT
  );
  const [submissions, setSubmissions] = useState<ClientReviewSubmission[]>([]);
  const [actionId, setActionId] = useState<string | null>(null);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const loadSubmissions = async () => {
    const { data, error } = await supabase
      .from("client_reviews")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && Array.isArray(data)) {
      setSubmissions(data as ClientReviewSubmission[]);
    }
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

      const { data } = await supabase
        .from("site_content")
        .select("home_sections")
        .eq("id", "contact_page")
        .maybeSingle();

      if (!active) return;

      if (data?.home_sections && typeof data.home_sections === "object") {
        const stored = data.home_sections as Partial<ContactPageContent>;
        setContent({
          hero: { ...DEFAULT_CONTACT_PAGE_CONTENT.hero, ...(stored.hero || {}) },
          company: {
            ...DEFAULT_CONTACT_PAGE_CONTENT.company,
            ...(stored.company || {}),
          },
          form: { ...DEFAULT_CONTACT_PAGE_CONTENT.form, ...(stored.form || {}) },
          whatsapp: {
            ...DEFAULT_CONTACT_PAGE_CONTENT.whatsapp,
            ...(stored.whatsapp || {}),
          },
          admin_chat: {
            ...DEFAULT_CONTACT_PAGE_CONTENT.admin_chat,
            ...(stored.admin_chat || {}),
          },
        });
      }

      await loadSubmissions();
      if (active) setCheckingAuth(false);
    }

    init();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  const handleSave = async () => {
    setSaving(true);
    setStatus(null);

    const { error } = await supabase.from("site_content").upsert(
      {
        id: "contact_page",
        home_sections: content,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    );

    if (error) {
      setStatus({ type: "error", message: error.message });
    } else {
      setStatus({ type: "success", message: "Contact page content saved." });
      router.refresh();
    }

    setSaving(false);
  };

  const handleApproveAndPublish = async (sub: ClientReviewSubmission) => {
    setActionId(sub.id);
    setStatus(null);

    const reviewId = sub.published_review_id || `p-rev-${sub.id.slice(0, 8)}`;
    const roleOrOrg = sub.company_name?.trim()
      ? `${sub.designation.trim()} • ${sub.company_name.trim()}`
      : sub.designation.trim();

    const { error: pubError } = await supabase.from("agency_reviews").upsert(
      {
        id: reviewId,
        client_name: sub.name.trim(),
        role_or_org: roleOrOrg,
        rating: sub.rating,
        comment: sub.comment.trim(),
        project_name: sub.project_name.trim(),
        source_submission_id: sub.id,
      },
      { onConflict: "id" }
    );

    if (pubError) {
      setStatus({ type: "error", message: pubError.message });
      setActionId(null);
      return;
    }

    const { error: updError } = await supabase
      .from("client_reviews")
      .update({
        status: "approved",
        published_review_id: reviewId,
      })
      .eq("id", sub.id);

    if (updError) {
      setStatus({ type: "error", message: updError.message });
    } else {
      setStatus({
        type: "success",
        message: `Published review from ${sub.name} to portfolio reviews (${reviewId}).`,
      });
      await loadSubmissions();
      router.refresh();
    }

    setActionId(null);
  };

  const handleReject = async (sub: ClientReviewSubmission) => {
    setActionId(sub.id);
    setStatus(null);

    const { error } = await supabase
      .from("client_reviews")
      .update({ status: "rejected" })
      .eq("id", sub.id);

    if (error) {
      setStatus({ type: "error", message: error.message });
    } else {
      setStatus({
        type: "success",
        message: `Marked review from ${sub.name} as rejected.`,
      });
      await loadSubmissions();
    }

    setActionId(null);
  };

  const handleDeleteSubmission = async (sub: ClientReviewSubmission) => {
    setActionId(sub.id);
    setStatus(null);

    const { error } = await supabase
      .from("client_reviews")
      .delete()
      .eq("id", sub.id);

    if (error) {
      setStatus({ type: "error", message: error.message });
    } else {
      setStatus({
        type: "success",
        message: "Removed review submission.",
      });
      await loadSubmissions();
    }

    setActionId(null);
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
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900/75 dark:shadow-none">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Contact &amp; Reviews CMS
            </p>
            <h1 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
              Manage Contact Page &amp; Review Submissions
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Update contact details, chat links, and approve client reviews for portfolio display.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/contact"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-indigo-500 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              View /contact <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              href="/admin/dashboard"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-indigo-500 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <ArrowLeft className="h-4 w-4" /> Dashboard
            </Link>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Save Changes
            </button>
          </div>
        </div>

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

        {/* Page Settings */}
        <div className="mt-6 space-y-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-slate-900/75 dark:shadow-none">
          <section className="space-y-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              1. Hero Section
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Heading">
                <input
                  type="text"
                  value={content.hero.heading}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      hero: { ...content.hero, heading: e.target.value },
                    })
                  }
                  className={INPUT_CLS}
                />
              </Field>
              <Field label="Hero Image URL">
                <input
                  type="text"
                  value={content.hero.image_url}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      hero: { ...content.hero, image_url: e.target.value },
                    })
                  }
                  placeholder="/contact-hero.png or https://..."
                  className={INPUT_CLS}
                />
              </Field>
            </div>
            <Field label="Subheading">
              <input
                type="text"
                value={content.hero.subheading}
                onChange={(e) =>
                  setContent({
                    ...content,
                    hero: { ...content.hero, subheading: e.target.value },
                  })
                }
                className={INPUT_CLS}
              />
            </Field>
            <Field label="Description">
              <textarea
                rows={2}
                value={content.hero.description}
                onChange={(e) =>
                  setContent({
                    ...content,
                    hero: { ...content.hero, description: e.target.value },
                  })
                }
                className={INPUT_CLS}
              />
            </Field>
          </section>

          <section className="space-y-4 border-t border-slate-200 pt-6 dark:border-slate-800">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              2. Company Name &amp; Address
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Company Name">
                <input
                  type="text"
                  value={content.company.name}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      company: { ...content.company, name: e.target.value },
                    })
                  }
                  className={INPUT_CLS}
                />
              </Field>
              <Field label="Target Email">
                <input
                  type="email"
                  value={content.company.email}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      company: { ...content.company, email: e.target.value },
                    })
                  }
                  className={INPUT_CLS}
                />
              </Field>
              <Field label="Tagline">
                <input
                  type="text"
                  value={content.company.tagline}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      company: { ...content.company, tagline: e.target.value },
                    })
                  }
                  className={INPUT_CLS}
                />
              </Field>
              <Field label="Availability / Hours">
                <input
                  type="text"
                  value={content.company.hours}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      company: { ...content.company, hours: e.target.value },
                    })
                  }
                  className={INPUT_CLS}
                />
              </Field>
            </div>
            <Field label="Address">
              <textarea
                rows={2}
                value={content.company.address}
                onChange={(e) =>
                  setContent({
                    ...content,
                    company: { ...content.company, address: e.target.value },
                  })
                }
                className={INPUT_CLS}
              />
            </Field>
          </section>

          <section className="space-y-4 border-t border-slate-200 pt-6 dark:border-slate-800">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              3. Chat Cards (WhatsApp &amp; Admin Chat)
            </h2>
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-3 rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  WhatsApp Card
                </p>
                <Field label="Phone Number (country code + digits)">
                  <input
                    type="text"
                    value={content.whatsapp.phone_number}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        whatsapp: {
                          ...content.whatsapp,
                          phone_number: e.target.value,
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
                <Field label="Card Title">
                  <input
                    type="text"
                    value={content.whatsapp.title}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        whatsapp: {
                          ...content.whatsapp,
                          title: e.target.value,
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
                <Field label="Default WhatsApp Message">
                  <textarea
                    rows={2}
                    value={content.whatsapp.default_message}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        whatsapp: {
                          ...content.whatsapp,
                          default_message: e.target.value,
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
              </div>

              <div className="space-y-3 rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
                <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Admin Chat Card
                </p>
                <Field label="Card Title">
                  <input
                    type="text"
                    value={content.admin_chat.title}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        admin_chat: {
                          ...content.admin_chat,
                          title: e.target.value,
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
                <Field label="Chat Page Route">
                  <input
                    type="text"
                    value={content.admin_chat.chat_href}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        admin_chat: {
                          ...content.admin_chat,
                          chat_href: e.target.value,
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
                <Field label="Description">
                  <textarea
                    rows={2}
                    value={content.admin_chat.description}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        admin_chat: {
                          ...content.admin_chat,
                          description: e.target.value,
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </Field>
              </div>
            </div>
          </section>
        </div>

        {/* 4. Review Submissions Section */}
        <section
          id="review-submissions"
          className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-slate-900/75 dark:shadow-none"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                4. Review Submissions ({submissions.length})
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Approve &amp; publish submissions to appear in the portfolio reviews section (showing name, designation/role, star rating, and review comment).
              </p>
            </div>
            <Link
              href="/portfolio#reviews"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-indigo-500 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              View Portfolio Reviews <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {submissions.length === 0 ? (
            <p className="mt-6 rounded-2xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
              No review submissions yet.
            </p>
          ) : (
            <div className="mt-6 space-y-4">
              {submissions.map((sub) => {
                const busy = actionId === sub.id;
                const badgeClass =
                  sub.status === "approved"
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-500/30"
                    : sub.status === "rejected"
                      ? "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-500/30"
                      : "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-500/30";

                return (
                  <div
                    key={sub.id}
                    className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-950/50"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-bold text-slate-900 dark:text-white">
                            {sub.name}
                          </h3>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${badgeClass}`}
                          >
                            {sub.status}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                            {sub.rating}/5
                          </span>
                        </div>

                        <p className="mt-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                          {sub.designation}
                          {sub.company_name ? ` • ${sub.company_name}` : ""} •
                          Project: {sub.project_name}
                        </p>

                        <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                          <span className="inline-flex items-center gap-1">
                            <Mail className="h-3.5 w-3.5" />
                            {sub.email}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Phone className="h-3.5 w-3.5" />
                            {sub.mobile_number}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleApproveAndPublish(sub)}
                          disabled={busy}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                        >
                          {busy ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          )}
                          Approve &amp; Publish
                        </button>

                        {sub.status !== "rejected" && (
                          <button
                            type="button"
                            onClick={() => handleReject(sub)}
                            disabled={busy}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-rose-400 hover:text-rose-600 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                          >
                            <XCircle className="h-3.5 w-3.5" /> Reject
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleDeleteSubmission(sub)}
                          disabled={busy}
                          className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-rose-400 dark:hover:bg-rose-950/40"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Delete
                        </button>
                      </div>
                    </div>

                    <p className="mt-3 rounded-xl border border-slate-200/80 bg-white p-3.5 text-sm leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                      “{sub.comment}”
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

const INPUT_CLS =
  "mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 transition focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder-slate-500 dark:focus:border-indigo-500";

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
        {label}
      </label>
      {children}
    </div>
  );
}
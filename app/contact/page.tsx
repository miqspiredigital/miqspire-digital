"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  Loader2,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Send,
  ShieldCheck,
  Star,
} from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import {
  ContactPageContent,
  DEFAULT_CONTACT_PAGE_CONTENT,
} from "@/types/contact-page";

function mergeContactContent(
  stored?: Partial<ContactPageContent> | null
): ContactPageContent {
  return {
    hero: { ...DEFAULT_CONTACT_PAGE_CONTENT.hero, ...(stored?.hero || {}) },
    company: {
      ...DEFAULT_CONTACT_PAGE_CONTENT.company,
      ...(stored?.company || {}),
      email: stored?.company?.email?.trim() || "miqspiredigital@gmail.com",
    },
    form: { ...DEFAULT_CONTACT_PAGE_CONTENT.form, ...(stored?.form || {}) },
    whatsapp: {
      ...DEFAULT_CONTACT_PAGE_CONTENT.whatsapp,
      ...(stored?.whatsapp || {}),
    },
    admin_chat: {
      ...DEFAULT_CONTACT_PAGE_CONTENT.admin_chat,
      ...(stored?.admin_chat || {}),
    },
  };
}

export default function ContactPage() {
  const router = useRouter();
  const supabase = createClient();

  const [content, setContent] = useState<ContactPageContent>(
    DEFAULT_CONTACT_PAGE_CONTENT
  );
  const [senderName, setSenderName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [subject, setSubject] = useState(
    DEFAULT_CONTACT_PAGE_CONTENT.form.default_subject
  );
  const [message, setMessage] = useState("");
  const [formNotice, setFormNotice] = useState<string | null>(null);
  const [checkingSession, setCheckingSession] = useState(false);

  // Review form state
  const [reviewerName, setReviewerName] = useState("");
  const [designation, setDesignation] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [reviewerEmail, setReviewerEmail] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [projectName, setProjectName] = useState("");
  const [rating, setRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewStatus, setReviewStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  useEffect(() => {
    let active = true;

    async function loadContent() {
      const { data } = await supabase
        .from("site_content")
        .select("home_sections")
        .eq("id", "contact_page")
        .maybeSingle();

      if (!active) return;

      if (data?.home_sections && typeof data.home_sections === "object") {
        const merged = mergeContactContent(
          data.home_sections as Partial<ContactPageContent>
        );
        setContent(merged);
        setSubject(merged.form.default_subject);
      }
    }

    loadContent();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const targetEmail = content.company.email || "miqspiredigital@gmail.com";

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormNotice(null);

    if (!message.trim()) {
      setFormNotice("Please enter your message before continuing to email.");
      return;
    }

    const cleanSubject =
      subject.trim() || content.form.default_subject || "Inquiry";
    const bodyLines = [
      senderName.trim() ? `Name: ${senderName.trim()}` : null,
      senderEmail.trim() ? `Email: ${senderEmail.trim()}` : null,
      "",
      message.trim(),
    ].filter((line): line is string => line !== null);

    const params = new URLSearchParams({
      subject: cleanSubject,
      body: bodyLines.join("\n"),
    });

    setFormNotice(`Redirecting to ${targetEmail}...`);
    window.location.href = `mailto:${encodeURIComponent(targetEmail)}?${params.toString()}`;
  };

  const sanitizedPhone = content.whatsapp.phone_number.replace(/\D/g, "");
  const whatsappHref = `https://wa.me/${sanitizedPhone || "910000000000"}?text=${encodeURIComponent(
    content.whatsapp.default_message
  )}`;

  const handleAdminChatClick = async () => {
    setCheckingSession(true);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session?.user) {
        router.push(content.admin_chat.chat_href || "/chat");
      } else {
        const nextPath = encodeURIComponent(
          content.admin_chat.chat_href || "/chat"
        );
        router.push(`/login?mode=login&next=${nextPath}`);
      }
    } finally {
      setCheckingSession(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewStatus(null);

    if (
      !reviewerName.trim() ||
      !designation.trim() ||
      !reviewerEmail.trim() ||
      !mobileNumber.trim() ||
      !projectName.trim() ||
      !reviewComment.trim()
    ) {
      setReviewStatus({
        type: "error",
        message: "Please complete all required review fields.",
      });
      return;
    }

    setSubmittingReview(true);

    const { error } = await supabase.from("client_reviews").insert({
      name: reviewerName.trim(),
      designation: designation.trim(),
      company_name: companyName.trim() || null,
      email: reviewerEmail.trim(),
      mobile_number: mobileNumber.trim(),
      project_name: projectName.trim(),
      rating,
      comment: reviewComment.trim(),
      status: "pending",
    });

    if (error) {
      setReviewStatus({ type: "error", message: error.message });
    } else {
      setReviewStatus({
        type: "success",
        message:
          "Thank you! Your review has been submitted for admin approval.",
      });
      setReviewerName("");
      setDesignation("");
      setCompanyName("");
      setReviewerEmail("");
      setMobileNumber("");
      setProjectName("");
      setRating(5);
      setReviewComment("");
    }

    setSubmittingReview(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-28 text-slate-900 dark:bg-slate-950 dark:text-white">
      {/* 1. Hero Section */}
      <section
        id="contact-hero"
        className="scroll-mt-24 border-b border-slate-200/80 bg-white pt-12 pb-16 sm:pt-16 sm:pb-20 dark:border-slate-800/80 dark:bg-slate-900/50"
      >
        <div className="mx-auto max-w-6xl pl-16 pr-4 sm:pl-20 sm:pr-6 lg:pl-24 lg:pr-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              

              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
                {content.hero.heading}
              </h1>

              <p className="mt-4 text-lg font-medium text-slate-700 dark:text-slate-200">
                {content.hero.subheading}
              </p>

              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
                {content.hero.description}
              </p>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-slate-100 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                {content.hero.image_url ? (
                  <div className="aspect-4/3 w-full overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={content.hero.image_url}
                      alt={content.hero.image_alt || content.hero.heading}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex aspect-4/3 flex-col justify-between bg-linear-to-br from-indigo-50 via-white to-slate-100 p-6 dark:from-indigo-950/50 dark:via-slate-900 dark:to-slate-950">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-lg bg-indigo-600/10 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                        {content.company.name}
                      </span>
                      <MessageCircle className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                    </div>
                    <div>
                      <p className="text-base font-bold text-slate-900 dark:text-white">
                        {content.company.tagline}
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {content.company.address} • {targetEmail}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Company Info & Email Form */}
      <section id="contact-form" className="scroll-mt-24 py-14 sm:py-16">
        <div className="mx-auto max-w-6xl pl-16 pr-4 sm:pl-20 sm:pr-6 lg:pl-24 lg:pr-8">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-5">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-7 dark:border-slate-800 dark:bg-slate-900/75 dark:shadow-none">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
                  <Building2 className="h-5 w-5" />
                </div>

                <h2 className="mt-4 text-xl font-extrabold text-slate-900 dark:text-white">
                  {content.company.name}
                </h2>
                <p className="mt-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  {content.company.tagline}
                </p>

                <div className="mt-5 space-y-4 border-t border-slate-200/80 pt-5 text-sm dark:border-slate-800">
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Address
                      </p>
                      <p className="mt-0.5 whitespace-pre-line font-medium text-slate-800 dark:text-slate-200">
                        {content.company.address}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Email
                      </p>
                      <a
                        href={`mailto:${targetEmail}`}
                        className="mt-0.5 inline-block font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                      >
                        {targetEmail}
                      </a>
                    </div>
                  </div>

                  {content.company.hours && (
                    <div className="flex items-start gap-3">
                      <Clock className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Availability
                        </p>
                        <p className="mt-0.5 font-medium text-slate-800 dark:text-slate-200">
                          {content.company.hours}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-slate-900/75 dark:shadow-none">
                <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  {content.form.heading}
                </h2>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                  {content.form.subheading}
                </p>

                <form onSubmit={handleEmailSubmit} className="mt-6 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                        Your Name
                      </label>
                      <input
                        type="text"
                        value={senderName}
                        onChange={(e) => setSenderName(e.target.value)}
                        placeholder="Enter your name"
                        className={INPUT_CLS}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                        Your Email
                      </label>
                      <input
                        type="email"
                        value={senderEmail}
                        onChange={(e) => setSenderEmail(e.target.value)}
                        placeholder="you@example.com"
                        className={INPUT_CLS}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      Subject
                    </label>
                    <input
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className={INPUT_CLS}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      Message
                    </label>
                    <textarea
                      rows={4}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us about your project, timeline, or question..."
                      className={INPUT_CLS}
                    />
                  </div>

                  {formNotice && (
                    <p className="rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2.5 text-xs font-medium text-indigo-800 dark:border-indigo-500/30 dark:bg-indigo-950/50 dark:text-indigo-200">
                      {formNotice}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {content.form.helper_note}
                    </p>
                    <button
                      type="submit"
                      className="group inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-xl text-white transition hover:bg-indigo-700"
                    >
                      <Send className="-translate-y-0.5 h-4 w-4 transition-all duration-200 ease-out group-hover:-translate-y-1 group-hover:translate-x-1" />
                      {content.form.submit_label}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Two Chat Cards: WhatsApp & Chat With Admin */}
      <section
        id="chat-options"
        className="scroll-mt-24 border-y border-slate-200/80 bg-white py-14 sm:py-16 dark:border-slate-800/80 dark:bg-slate-900/50"
      >
        <div className="mx-auto max-w-6xl pl-16 pr-4 sm:pl-20 sm:pr-6 lg:pl-24 lg:pr-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Direct Chat Options
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 sm:text-base dark:text-slate-400">
              Choose WhatsApp for instant messaging or sign in with your email
              and password to chat directly with the admin.
            </p>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-slate-50/75 p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900/85">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                    <MessageCircle className="h-3.5 w-3.5" />
                    {content.whatsapp.badge}
                  </span>
                </div>

                <h3 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
                  {content.whatsapp.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {content.whatsapp.description}
                </p>
              </div>

              <div className="mt-6 pt-2 group">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
                >
                  {content.whatsapp.cta_label}
                  <ArrowRight className="h-4 w-4 transition-all duration-200 ease-out group-hover:translate-x-1" />
                </a>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-slate-50/75 p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900/85">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {content.admin_chat.badge}
                  </span>
                </div>

                <h3 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
                  {content.admin_chat.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {content.admin_chat.description}
                </p>

                <div className="mt-4 flex items-start gap-2 rounded-2xl border border-slate-200/80 bg-white p-3.5 text-xs font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300">
                  <Lock className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                  <span>{content.admin_chat.auth_note}</span>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleAdminChatClick}
                  disabled={checkingSession}
                  className="group inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-xl text-white transition hover:bg-indigo-700 disabled:opacity-60"
                >
                  {content.admin_chat.cta_label}
                  <ArrowRight className="-translate-y-0.5 h-4 w-4 transition-all duration-200 ease-out group-hover:translate-x-1" />
                </button>
                <Link
                  href="/login?mode=signup&next=/chat"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-800 transition hover:border-indigo-500 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:border-indigo-400"
                >
                  Create Account
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Bottom Review Section */}
      <section id="review" className="scroll-mt-24 py-14 sm:py-16">
        <div className="mx-auto max-w-6xl pl-16 pr-4 sm:pl-20 sm:pr-6 lg:pl-24 lg:pr-8">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 lg:p-10 dark:border-slate-800 dark:bg-slate-900/75 dark:shadow-none">
            <div className="max-w-2xl">
              
              <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                Share a Project Review
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                Worked with us on a project? Submit your rating and review. Once
                approved by our team, it will appear in our portfolio reviews.
              </p>
            </div>

            {reviewStatus && (
              <div
                className={`mt-6 flex items-center gap-2.5 rounded-2xl border p-4 text-sm font-medium ${
                  reviewStatus.type === "success"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-950/40 dark:text-emerald-300"
                    : "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-500/30 dark:bg-rose-950/40 dark:text-rose-300"
                }`}
              >
                {reviewStatus.type === "success" ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
                ) : (
                  <AlertCircle className="h-5 w-5 shrink-0" />
                )}
                <span>{reviewStatus.message}</span>
              </div>
            )}

            <form onSubmit={handleReviewSubmit} className="mt-6 space-y-5">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={reviewerName}
                    onChange={(e) => setReviewerName(e.target.value)}
                    placeholder="e.g. Faisal K."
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
                    placeholder="e.g. Event & Community Coordinator"
                    className={INPUT_CLS}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Company Name (Optional)
                  </label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Optional organization / company"
                    className={INPUT_CLS}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={reviewerEmail}
                    onChange={(e) => setReviewerEmail(e.target.value)}
                    placeholder="name@example.com"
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
                    Project Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    placeholder="e.g. Web Platform / Brand Kit"
                    className={INPUT_CLS}
                  />
                </div>
              </div>

              {/* Star Rating 1 to 5 */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  Rating (1 to 5 Stars) *
                </label>
                <div className="mt-2 flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((starValue) => {
                    const active = starValue <= rating;
                    return (
                      <button
                        key={starValue}
                        type="button"
                        onClick={() => setRating(starValue)}
                        aria-label={`Rate ${starValue} out of 5 stars`}
                        className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border transition ${
                          active
                            ? "border-amber-300 bg-amber-50 text-amber-500 dark:border-amber-500/40 dark:bg-amber-950/50 dark:text-amber-400"
                            : "border-slate-300 bg-white text-slate-400 hover:border-amber-300 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-600"
                        }`}
                      >
                        <Star
                          className={`h-5 w-5 ${
                            active ? "fill-amber-400 text-amber-400" : ""
                          }`}
                        />
                      </button>
                    );
                  })}
                  <span className="ml-2 text-xs font-semibold text-slate-600 dark:text-slate-400">
                    {rating} / 5
                  </span>
                </div>
              </div>

              {/* Descriptive Review */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  Descriptive Review *
                </label>
                <textarea
                  rows={4}
                  required
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share your experience working with us, communication, delivery quality, and results..."
                  className={INPUT_CLS}
                />
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="group inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-xl text-white transition hover:bg-indigo-700 disabled:opacity-60"
                >
                  {submittingReview ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="-translate-y-0.5 h-4 w-4 transition-all duration-200 ease-out group-hover:translate-x-1 group-hover:-translate-y-1" />
                  )}
                  Submit Review
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}

const INPUT_CLS =
  "mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder-slate-500 dark:focus:border-indigo-500";
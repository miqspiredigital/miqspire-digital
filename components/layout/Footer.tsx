import Link from "next/link";
import Image from "next/image";
import {
  FaGithub,
  FaXTwitter,
  FaLinkedinIn,
  FaInstagram,
  FaYoutube,
  FaFacebook,
} from "react-icons/fa6";
import { ExternalLink } from "lucide-react";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "Portfolio", href: "/portfolio" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
];

const SOCIAL_LINKS = [
  { label: "YouTube", href: "https://youtube.com", icon: FaYoutube },
  { label: "Facebook", href: "https://facebook.com", icon: FaFacebook },
  { label: "Instagram", href: "https://instagram.com", icon: FaInstagram },
  { label: "X", href: "https://x.com", icon: FaXTwitter },
  { label: "LinkedIn", href: "https://linkedin.com", icon: FaLinkedinIn },
  { label: "GitHub", href: "https://github.com", icon: FaGithub },
];

export default function Footer() {
  return (
    <footer
      id="site-footer"
      className="border-t border-slate-200 bg-slate-50 pb-20 pt-14 text-slate-700 md:pb-12 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-3">
          {/* Column 1: Logo & Brief Bio */}
          <div>
            <Link href="/" className="flex items-center gap-2.5">
              <Image
                src="/logo.png"
                alt="MIQSPIRE DIGITAL Logo"
                width={36}
                height={36}
                priority
                className="h-9 w-9 rounded-lg object-contain"
              />
              <span className="font-aisha text-2xl tracking-tight text-slate-900 dark:text-white">
                MIQSPIRE{" "}
                <span className="text-indigo-600 dark:text-indigo-400">DIGITAL</span>
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Where Creativity Meets Digital Craft. A budget-first digital services
              agency delivering web, mobile, design, and multilingual growth
              solutions with transparent 5-tier pricing.
            </p>
          </div>

          {/* Column 2: Navigation & Academy Link */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-900 dark:text-white">
              Navigation & Ecosystem
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="font-aisha text-xl text-slate-600 transition hover:text-indigo-600 dark:text-slate-400 dark:hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li className="pt-2">
                <a
                  href="https://academy.miqspire.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-aisha group inline-flex items-center gap-1.5 text-xl text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
                >
                  MIQSPIRE ACADEMY{" "}
                  <ExternalLink className="h-3.5 w-3.5 transition-transform duration-200 ease-out group-hover:translate-x-1 group-hover:-translate-y-1" />
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Social Media Links */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-900 dark:text-white">
              Connect With Us
            </h3>
            <ul className="mt-4 flex flex-wrap gap-3">
              {SOCIAL_LINKS.map((social) => {
                const Icon = social.icon;

                return (
                  <li key={social.label}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.label}
                      title={social.label}
                      className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-2.5 text-slate-700 shadow-2xs transition-all duration-200 hover:scale-105 hover:border-indigo-500 hover:text-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:shadow-none dark:hover:text-white"
                    >
                      <Icon className="h-5 w-5" />
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-slate-200 pt-6 text-center text-xs text-slate-500 dark:border-slate-800/80">
          © 2026 MIQSPIRE DIGITAL. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
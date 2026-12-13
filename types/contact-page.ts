export interface ContactPageContent {
  hero: {
    heading: string;
    subheading: string;
    description: string;
    image_url: string;
    image_alt: string;
  };
  company: {
    name: string;
    tagline: string;
    address: string;
    email: string;
    hours: string;
  };
  form: {
    heading: string;
    subheading: string;
    submit_label: string;
    default_subject: string;
    helper_note: string;
  };
  whatsapp: {
    badge: string;
    title: string;
    description: string;
    phone_number: string; // digits only with country code, e.g. 919876543210
    default_message: string;
    cta_label: string;
  };
  admin_chat: {
    badge: string;
    title: string;
    description: string;
    auth_note: string;
    chat_href: string;
    login_href: string;
    cta_label: string;
  };
}

export const DEFAULT_CONTACT_PAGE_CONTENT: ContactPageContent = {
  hero: {
    heading: "Start a Conversation With MIQSPIRE DIGITAL",
    subheading:
      "Have a project scope, budget question, or inquiry? Reach out via email, WhatsApp, or direct client chat.",
    description:
      "Send a direct email draft, message on WhatsApp for quick updates, or sign in with your email and password to open the admin chat workspace.",
    image_url: "",
    image_alt: "MIQSPIRE DIGITAL contact overview",
  },
  company: {
    name: "MIQSPIRE DIGITAL",
    tagline: "Digital Services & Creative Studio",
    address: "Pullara, Kerala, India",
    email: "miqspiredigital@gmail.com",
    hours: "Mon – Sat • 9:00 AM – 7:00 PM IST",
  },
  form: {
    heading: "Send an Email Inquiry",
    subheading:
      "Fill in your details below and we will open your email client addressed to miqspiredigital@gmail.com with everything ready to send.",
    submit_label: "Continue to Email",
    default_subject: "Project Inquiry — MIQSPIRE DIGITAL",
    helper_note:
      "Clicking submit prepares your message and redirects to miqspiredigital@gmail.com via your default mail app.",
  },
  whatsapp: {
    badge: "Instant Messenger",
    title: "Chat on WhatsApp",
    description:
      "Prefer quick back-and-forth on WhatsApp? Open a direct chat with a pre-filled inquiry message.",
    phone_number: "910000000000",
    default_message:
      "Hello MIQSPIRE DIGITAL, I would like to discuss a project or inquiry.",
    cta_label: "Open WhatsApp Chat",
  },
  admin_chat: {
    badge: "Client Chat Portal",
    title: "Chat With Admin",
    description:
      "Start a direct conversation with the admin inside the platform. Client sign-in or sign-up with email and password is required first.",
    auth_note:
      "Requires email & password sign-in or account registration before entering the chat room.",
    chat_href: "/chat",
    login_href: "/login?mode=login&next=/chat",
    cta_label: "Sign In & Open Chat",
  },
};
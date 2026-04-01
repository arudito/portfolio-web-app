import Link from "next/link";
import { Globe, Briefcase, Mail, Code2, Heart } from "lucide-react";

const socialLinks = [
  { href: "https://github.com", label: "GitHub", icon: Code2 },
  { href: "https://linkedin.com", label: "LinkedIn", icon: Briefcase },
  { href: "https://twitter.com", label: "Twitter / X", icon: Globe },
  { href: "mailto:hello@example.com", label: "Email", icon: Mail },
];

const footerLinks = [
  { href: "/blog", label: "Blog" },
  { href: "/tools", label: "Tools" },
  { href: "/games", label: "Games" },
  { href: "/#contact", label: "Contact" },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-border bg-surface/50 border-t">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 grid grid-cols-1 gap-8 md:grid-cols-3">
          {/* Brand */}
          <div>
            <Link
              href="/"
              className="font-display text-foreground mb-3 flex items-center gap-2 text-lg font-bold"
            >
              <Code2 className="text-primary h-5 w-5" />
              Raisul
            </Link>
            <p className="text-muted text-sm leading-relaxed">
              Full-stack developer building interactive experiences, useful
              tools, and the occasional fun game.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-display text-foreground mb-3 font-semibold">
              Quick Links
            </h3>
            <ul className="space-y-2">
              {footerLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-muted hover:text-primary text-sm transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Social */}
          <div>
            <h3 className="font-display text-foreground mb-3 font-semibold">
              Connect
            </h3>
            <div className="flex gap-3">
              {socialLinks.map(({ href, label, icon: Icon }) => (
                <a
                  key={href}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="text-muted hover:text-primary hover:bg-primary/10 rounded-md p-2 transition-colors"
                >
                  <Icon className="h-5 w-5" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="border-border flex flex-col items-center justify-between gap-3 border-t pt-6 sm:flex-row">
          <p className="text-muted text-sm">
            &copy; {year} Raisul. All rights reserved.
          </p>
          <p className="text-muted flex items-center gap-1 text-sm">
            Built with{" "}
            <Heart className="text-secondary fill-secondary h-3 w-3" /> using
            Next.js & Tailwind CSS
          </p>
        </div>
      </div>
    </footer>
  );
}

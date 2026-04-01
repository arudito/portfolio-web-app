"use client";

import { useRef, useState } from "react";
import { useInView } from "@/hooks/useInView";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { cn } from "@/lib/utils";
import {
  Send,
  CheckCircle,
  AlertCircle,
  Loader2,
  Mail,
  Globe,
  Briefcase,
} from "lucide-react";

const schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  email: z.string().email("Please enter a valid email address."),
  message: z.string().min(10, "Message must be at least 10 characters."),
  website: z.string().max(0), // honeypot
});

type FormValues = z.infer<typeof schema>;

const SOCIALS = [
  { href: "https://github.com", icon: Globe, label: "GitHub" },
  { href: "https://linkedin.com", icon: Briefcase, label: "LinkedIn" },
  { href: "mailto:hello@example.com", icon: Mail, label: "Email" },
];

export default function ContactSection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { threshold: 0.1 });
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { website: "" },
  });

  const onSubmit = async (data: FormValues) => {
    setStatus("loading");
    setErrorMsg("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        throw new Error(json.error ?? "Something went wrong.");
      }
      setStatus("success");
      reset();
    } catch (err) {
      setStatus("error");
      setErrorMsg(err instanceof Error ? err.message : "Something went wrong.");
    }
  };

  return (
    <section id="contact" className="py-24" ref={ref}>
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div
          className={cn(
            "transition-all duration-700",
            inView ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
          )}
        >
          <div className="mb-12 text-center">
            <p className="text-primary mb-3 text-sm font-medium tracking-widest uppercase">
              Say Hello
            </p>
            <h2 className="font-display text-foreground text-4xl font-bold">
              Get In Touch
            </h2>
            <p className="text-muted mx-auto mt-4 max-w-xl text-base">
              Have a project in mind, a question, or just want to say hi? My
              inbox is always open.
            </p>
          </div>

          <div className="grid gap-10 lg:grid-cols-5 lg:gap-16">
            {/* Left — info */}
            <div className="flex flex-col justify-center gap-6 lg:col-span-2">
              <div>
                <h3 className="font-display text-foreground mb-2 font-semibold">
                  Let&apos;s work together
                </h3>
                <p className="text-muted text-sm leading-relaxed">
                  Whether it&apos;s a freelance project, a full-time role, or
                  just a cool idea — I&apos;d love to hear from you.
                </p>
              </div>
              <div className="flex flex-col gap-3">
                {SOCIALS.map(({ href, icon: Icon, label }) => (
                  <a
                    key={href}
                    href={href}
                    target={href.startsWith("mailto") ? undefined : "_blank"}
                    rel="noopener noreferrer"
                    className="text-muted hover:text-primary flex items-center gap-3 text-sm transition-colors"
                  >
                    <span className="bg-surface border-border flex h-9 w-9 items-center justify-center rounded-lg border">
                      <Icon className="h-4 w-4" />
                    </span>
                    {label}
                  </a>
                ))}
              </div>
            </div>

            {/* Right — form */}
            <div className="lg:col-span-3">
              {status === "success" ? (
                <div className="border-accent/30 bg-accent/5 flex flex-col items-center justify-center gap-4 rounded-2xl border py-16 text-center">
                  <CheckCircle className="text-accent h-12 w-12" />
                  <h3 className="font-display text-foreground text-xl font-bold">
                    Message Sent!
                  </h3>
                  <p className="text-muted text-sm">
                    Thanks for reaching out. I&apos;ll get back to you soon.
                  </p>
                  <button
                    onClick={() => setStatus("idle")}
                    className="text-primary mt-2 text-sm underline underline-offset-3"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit(onSubmit)}
                  className="border-border bg-surface space-y-5 rounded-2xl border p-6 sm:p-8"
                  noValidate
                >
                  {/* Honeypot */}
                  <input
                    type="text"
                    tabIndex={-1}
                    aria-hidden="true"
                    className="hidden"
                    {...register("website")}
                  />

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label className="text-foreground mb-1.5 block text-sm font-medium">
                        Name
                      </label>
                      <input
                        type="text"
                        placeholder="Your name"
                        {...register("name")}
                        className={cn(
                          "bg-surface-2 w-full rounded-lg border px-4 py-2.5 text-sm",
                          "text-foreground placeholder:text-muted",
                          "focus:ring-primary/40 focus:border-primary focus:ring-2 focus:outline-none",
                          "transition-colors",
                          errors.name ? "border-secondary" : "border-border"
                        )}
                      />
                      {errors.name && (
                        <p className="text-secondary mt-1 text-xs">
                          {errors.name.message}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="text-foreground mb-1.5 block text-sm font-medium">
                        Email
                      </label>
                      <input
                        type="email"
                        placeholder="your@email.com"
                        {...register("email")}
                        className={cn(
                          "bg-surface-2 w-full rounded-lg border px-4 py-2.5 text-sm",
                          "text-foreground placeholder:text-muted",
                          "focus:ring-primary/40 focus:border-primary focus:ring-2 focus:outline-none",
                          "transition-colors",
                          errors.email ? "border-secondary" : "border-border"
                        )}
                      />
                      {errors.email && (
                        <p className="text-secondary mt-1 text-xs">
                          {errors.email.message}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="text-foreground mb-1.5 block text-sm font-medium">
                      Message
                    </label>
                    <textarea
                      rows={5}
                      placeholder="Tell me about your project or idea…"
                      {...register("message")}
                      className={cn(
                        "bg-surface-2 w-full resize-none rounded-lg border px-4 py-2.5 text-sm",
                        "text-foreground placeholder:text-muted",
                        "focus:ring-primary/40 focus:border-primary focus:ring-2 focus:outline-none",
                        "transition-colors",
                        errors.message ? "border-secondary" : "border-border"
                      )}
                    />
                    {errors.message && (
                      <p className="text-secondary mt-1 text-xs">
                        {errors.message.message}
                      </p>
                    )}
                  </div>

                  {status === "error" && (
                    <div className="border-secondary/30 bg-secondary/5 text-secondary flex items-center gap-2 rounded-lg border px-4 py-3 text-sm">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      {errorMsg}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={status === "loading"}
                    className={cn(
                      "flex w-full items-center justify-center gap-2 rounded-lg px-6 py-3",
                      "font-semibold text-white transition-all duration-200",
                      "disabled:cursor-not-allowed disabled:opacity-60",
                      "hover:shadow-primary/30 hover:scale-[1.01] hover:shadow-lg"
                    )}
                    style={{ background: "var(--primary)" }}
                  >
                    {status === "loading" ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Sending…
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        Send Message
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

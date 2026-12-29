"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Check,
  Clock,
  Loader2,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { contactOptions } from "@/config/site";

type SubmitStatus = "idle" | "sending" | "success" | "error";

export function ContactSection() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [projectType, setProjectType] = useState("");
  const [budget, setBudget] = useState("");
  const [timeline, setTimeline] = useState("");
  const [message, setMessage] = useState("");
  const [gotcha, setGotcha] = useState("");
  const [status, setStatus] = useState<SubmitStatus>("idle");
  const [feedbackMessage, setFeedbackMessage] = useState("");

  const resetForm = () => {
    setName("");
    setEmail("");
    setProjectType("");
    setBudget("");
    setTimeline("");
    setMessage("");
    setGotcha("");
    setStatus("idle");
    setFeedbackMessage("");
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!projectType || !budget || !timeline) {
      setStatus("error");
      setFeedbackMessage(
        "Please select a project type, budget range, and timeline before sending."
      );
      return;
    }

    setStatus("sending");
    setFeedbackMessage("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          projectType,
          budget,
          timeline,
          message,
          _gotcha: gotcha,
        }),
      });

      const result = (await response.json()) as {
        ok?: boolean;
        error?: string;
      };

      if (response.ok && result.ok) {
        setStatus("success");
        setFeedbackMessage("Request sent! I'll get back to you soon.");
      } else {
        setStatus("error");
        setFeedbackMessage(
          result.error || "Something went wrong. Please try again."
        );
      }
    } catch {
      setStatus("error");
      setFeedbackMessage("Something went wrong. Please try again.");
    }
  };

  return (
    <section id="contact" className="py-24 px-4 relative">
      <div className="mx-auto max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-14"
        >
          <span className="font-mono text-xs uppercase tracking-widest text-cyan-600 dark:text-cyan-400">
            Start a Conversation
          </span>
          <h2 className="font-display text-3xl sm:text-5xl font-bold gradient-text mt-2 mb-4">
            Get In Touch
          </h2>
          <p className="text-slate-600 dark:text-slate-400 max-w-lg mx-auto">
            Have a project in mind? Let&apos;s talk.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <motion.aside
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-4 space-y-4"
          >
            <div className="rounded-2xl glass-panel p-6">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-purple-600 text-white mb-4 shadow-md">
                <Sparkles className="h-5 w-5" />
              </div>
              <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white mb-2">
                Solo Dev, Rapid Execution
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Share your goals, budget range, and ideal timeline. Every
                inquiry goes directly to me—no agencies or middlemen.
              </p>
            </div>

            <div className="rounded-2xl glass-panel p-5 space-y-3.5 text-sm">
              <div className="flex items-start gap-3">
                <Clock className="h-4 w-4 text-cyan-500 mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">
                    Flexible Timelines
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    From rapid 1–2 week MVPs to multi-month product builds.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <ShieldCheck className="h-4 w-4 text-purple-500 mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">
                    Protected Submissions
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Routed through a server-side endpoint with spam protection.
                  </p>
                </div>
              </div>
            </div>
          </motion.aside>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-8 rounded-3xl glass-panel p-6 sm:p-8 relative overflow-hidden"
          >
            <AnimatePresence mode="wait">
              {status === "success" ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 280, damping: 22 }}
                  className="py-12 text-center"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{
                      type: "spring",
                      stiffness: 300,
                      damping: 18,
                      delay: 0.1,
                    }}
                    className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-500"
                  >
                    <Check className="h-8 w-8" />
                  </motion.div>
                  <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-white mb-2">
                    Request Sent!
                  </h3>
                  <p className="text-slate-600 dark:text-slate-400 mb-7">
                    {feedbackMessage}
                  </p>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="inline-flex items-center gap-2 rounded-full bg-slate-100 dark:bg-white/10 px-6 py-2.5 text-sm font-semibold text-slate-800 dark:text-white hover:bg-cyan-500/15 transition-colors"
                  >
                    Send Another Request
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onSubmit={handleSubmit}
                  className="space-y-6"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block font-mono text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2"
                      >
                        Your Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        name="name"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        placeholder="Alex Rivera"
                        required
                        className="w-full rounded-xl px-4 py-3 text-sm bg-white/80 dark:bg-obsidian-900/70 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/25 outline-none transition-all"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block font-mono text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2"
                      >
                        Your Email
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        name="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        placeholder="you@example.com"
                        required
                        className="w-full rounded-xl px-4 py-3 text-sm bg-white/80 dark:bg-obsidian-900/70 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/25 outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <span className="block font-mono text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
                      Project Type
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {contactOptions.projectTypes.map((option) => {
                        const isSelected = projectType === option.value;
                        return (
                          <motion.button
                            key={option.value}
                            type="button"
                            whileTap={{ scale: 0.97 }}
                            onClick={() => setProjectType(option.value)}
                            className={`rounded-xl px-3 py-2.5 text-xs sm:text-sm font-medium border text-left transition-all ${
                              isSelected
                                ? "bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border-cyan-400 text-cyan-700 dark:text-cyan-200 shadow-sm"
                                : "bg-white/60 dark:bg-obsidian-900/50 border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-cyan-400/50"
                            }`}
                          >
                            {option.label}
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <span className="block font-mono text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
                        Budget Range
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        {contactOptions.budgets.map((option) => {
                          const isSelected = budget === option.value;
                          return (
                            <motion.button
                              key={option.value}
                              type="button"
                              whileTap={{ scale: 0.97 }}
                              onClick={() => setBudget(option.value)}
                              className={`rounded-xl px-3 py-2 text-xs font-medium border transition-all ${
                                isSelected
                                  ? "bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border-cyan-400 text-cyan-700 dark:text-cyan-200"
                                  : "bg-white/60 dark:bg-obsidian-900/50 border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-cyan-400/50"
                              }`}
                            >
                              {option.label}
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <span className="block font-mono text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
                        Timeline
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        {contactOptions.timelines.map((option) => {
                          const isSelected = timeline === option.value;
                          return (
                            <motion.button
                              key={option.value}
                              type="button"
                              whileTap={{ scale: 0.97 }}
                              onClick={() => setTimeline(option.value)}
                              className={`rounded-xl px-3 py-2 text-xs font-medium border transition-all ${
                                isSelected
                                  ? "bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border-cyan-400 text-cyan-700 dark:text-cyan-200"
                                  : "bg-white/60 dark:bg-obsidian-900/50 border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-cyan-400/50"
                              }`}
                            >
                              {option.label}
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block font-mono text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2"
                    >
                      Project Details
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      value={message}
                      onChange={(event) => setMessage(event.target.value)}
                      placeholder="Describe your project idea, features, and any specific requirements..."
                      required
                      rows={5}
                      className="w-full rounded-xl px-4 py-3 text-sm bg-white/80 dark:bg-obsidian-900/70 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/25 outline-none transition-all resize-y"
                    />
                  </div>

                  <input
                    type="text"
                    name="_gotcha"
                    value={gotcha}
                    onChange={(event) => setGotcha(event.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                    className="hidden"
                    aria-hidden="true"
                  />

                  <motion.button
                    type="submit"
                    disabled={status === "sending"}
                    whileHover={{ scale: status === "sending" ? 1 : 1.01 }}
                    whileTap={{ scale: status === "sending" ? 1 : 0.99 }}
                    className="btn-sheen w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-600 py-3.5 px-6 text-sm sm:text-base font-semibold text-white shadow-lg shadow-cyan-500/25 hover:shadow-xl hover:shadow-purple-500/30 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {status === "sending" ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        <span>Send Request</span>
                      </>
                    )}
                  </motion.button>

                  {status === "error" && feedbackMessage && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-start gap-2.5 rounded-xl bg-rose-500/10 border border-rose-500/25 px-4 py-3 text-xs sm:text-sm text-rose-600 dark:text-rose-300"
                    >
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>{feedbackMessage}</span>
                    </motion.div>
                  )}
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import { Send } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useT } from "@/components/providers/locale-provider";

const schema = z.object({ email: z.string().email() });

export function NewsletterForm({ compact = false }: { compact?: boolean }) {
  const t = useT();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<{ email: string }>({ resolver: zodResolver(schema) });

  async function onSubmit(values: { email: string }) {
    const res = await fetch("/api/newsletter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const json = await res.json().catch(() => ({}));
    if (json.ok) {
      toast.success(t("newsletter.success"));
      reset();
    } else {
      toast.error(json.message || t("newsletter.error"));
    }
  }

  if (compact) {
    return (
      <form onSubmit={handleSubmit(onSubmit)} className="flex gap-2">
        <Input type="email" placeholder={t("newsletter.placeholder")} {...register("email")} className="h-9" />
        <Button type="submit" size="sm" disabled={isSubmitting}>
          <Send className="h-4 w-4" />
        </Button>
      </form>
    );
  }

  return (
    <motion.form
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-3"
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
    >
      <Input type="email" placeholder={t("newsletter.placeholder")} {...register("email")} className="h-11" />
      {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
      <Button type="submit" disabled={isSubmitting} className="w-full">
        {t("newsletter.subscribe")} <Send className="h-4 w-4" />
      </Button>
    </motion.form>
  );
}

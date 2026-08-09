"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import { Loader2, MessageCircle, Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useT } from "@/components/providers/locale-provider";
import { useSettings } from "@/components/providers/settings-provider";
import { projectRequestSchema } from "@/lib/validations";

type ProjectType = "website" | "mobile" | "desktop" | "ecommerce" | "other";

export function ProjectRequestForm() {
  const t = useT();
  const { settings } = useSettings();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [projectType, setProjectType] = useState<ProjectType>("website");

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<z.infer<typeof projectRequestSchema>>({
    resolver: zodResolver(projectRequestSchema),
    defaultValues: { projectType: "website" },
  });

  async function onSubmit(values: z.infer<typeof projectRequestSchema>) {
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/project-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (res.ok) {
        toast.success(t("development.formSuccess"));
        reset({ projectType: "website" });
        setProjectType("website");
      } else {
        const data = await res.json();
        toast.error(data.message || t("errors.generic"));
      }
    } catch {
      toast.error(t("errors.generic"));
    } finally {
      setIsSubmitting(false);
    }
  }

  const projectTypes: Array<{ value: ProjectType; label: string }> = [
    { value: "website", label: t("development.projectTypeWebsite") },
    { value: "mobile", label: t("development.projectTypeMobile") },
    { value: "desktop", label: t("development.projectTypeDesktop") },
    { value: "ecommerce", label: t("development.projectTypeEcommerce") },
    { value: "other", label: t("development.projectTypeOther") },
  ];

  const whatsapp = settings?.contact?.whatsapp || settings?.contact?.phone;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <motion.form
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        onSubmit={handleSubmit(onSubmit)}
        className="glass-card space-y-4 p-6"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>{t("development.formName")} *</Label>
            <Input {...register("name")} />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>
          <div className="space-y-2">
            <Label>{t("development.formEmail")} *</Label>
            <Input type="email" {...register("email")} />
            {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
          </div>
          <div className="space-y-2">
            <Label>{t("development.formPhone")}</Label>
            <Input type="tel" {...register("phone")} />
          </div>
          <div className="space-y-2">
            <Label>{t("development.formBudget")}</Label>
            <Input placeholder={t("development.budgetFlexible")} {...register("budget")} />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label>{t("development.formProjectType")} *</Label>
            <Select
              value={projectType}
              onValueChange={(v) => {
                setProjectType(v as ProjectType);
                setValue("projectType", v as ProjectType);
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder={t("development.formProjectType")} />
              </SelectTrigger>
              <SelectContent>
                {projectTypes.map((p) => (
                  <SelectItem key={p.value} value={p.value}>
                    {p.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.projectType && <p className="text-xs text-destructive">{errors.projectType.message}</p>}
          </div>
        </div>
        <div className="space-y-2">
          <Label>{t("development.formMessage")} *</Label>
          <Textarea rows={5} placeholder={t("development.formMessageHint")} {...register("message")} />
          {errors.message && <p className="text-xs text-destructive">{errors.message.message}</p>}
        </div>
        <Button type="submit" size="lg" disabled={isSubmitting} className="w-full">
          {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          {t("development.formSubmit")}
        </Button>
      </motion.form>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.1 }}
        className="flex flex-col justify-between gap-6"
      >
        <div className="glass-card space-y-4 p-6">
          <h3 className="font-heading text-xl font-bold">{t("development.formSubtitle")}</h3>
          <ul className="space-y-3 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
              {t("development.step1Text")}
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
              {t("development.step2Text")}
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
              {t("development.step3Text")}
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
              {t("development.step4Text")}
            </li>
          </ul>
        </div>

        {whatsapp && (
          <a
            href={`https://wa.me/${whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(t("development.cta"))}`}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-green-600 to-green-500 p-5 text-white shadow-lg transition-transform hover:-translate-y-1"
          >
            <MessageCircle className="h-6 w-6" />
            <span className="text-lg font-bold">{t("development.whatsapp")}</span>
          </a>
        )}
      </motion.div>
    </div>
  );
}

"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useState } from "react";
import { toast } from "sonner";
import { KeyRound, Loader2 } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { changePassword } from "@/actions/account";
import { changePasswordSchema } from "@/lib/validations";
import { useT } from "@/components/providers/locale-provider";

export function PasswordForm() {
  const t = useT();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<z.infer<typeof changePasswordSchema>>({ resolver: zodResolver(changePasswordSchema) });

  async function onSubmit(values: z.infer<typeof changePasswordSchema>) {
    setIsSubmitting(true);
    const res = await changePassword(values);
    if (res.ok) {
      toast.success(t("account.passwordChanged"));
      reset();
    } else {
      toast.error(res.message || t("account.wrongPassword"));
    }
    setIsSubmitting(false);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="glass-card space-y-5 p-6">
      <h2 className="flex items-center gap-2 font-heading text-lg font-bold">
        <KeyRound className="h-5 w-5 text-primary" /> {t("account.changePassword")}
      </h2>

      <div className="space-y-2">
        <Label htmlFor="currentPassword">{t("account.currentPassword")}</Label>
        <Input id="currentPassword" type="password" autoComplete="current-password" {...register("currentPassword")} />
        {errors.currentPassword && <p className="text-xs text-destructive">{errors.currentPassword.message}</p>}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="newPassword">{t("account.newPassword")}</Label>
          <Input id="newPassword" type="password" autoComplete="new-password" {...register("newPassword")} />
          {errors.newPassword && <p className="text-xs text-destructive">{errors.newPassword.message}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirmPassword">{t("auth.confirmPassword")}</Label>
          <Input id="confirmPassword" type="password" autoComplete="new-password" {...register("confirmPassword")} />
          {errors.confirmPassword && <p className="text-xs text-destructive">{errors.confirmPassword.message}</p>}
        </div>
      </div>

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        {t("account.changePassword")}
      </Button>
    </form>
  );
}

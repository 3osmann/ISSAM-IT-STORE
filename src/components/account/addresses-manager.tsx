"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useState } from "react";
import { toast } from "sonner";
import { Check, Loader2, MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { saveAddress, deleteAddress } from "@/actions/account";
import { addressSchema } from "@/lib/validations";
import { useT } from "@/components/providers/locale-provider";

type AddressData = {
  id: string;
  fullName: string;
  addressLine1: string;
  addressLine2: string | null;
  city: string;
  state: string | null;
  country: string;
  postalCode: string | null;
  phone: string | null;
  isDefault: boolean;
};

const empty = { fullName: "", addressLine1: "", addressLine2: "", city: "", state: "", country: "Morocco", postalCode: "", phone: "", isDefault: false };

export function AddressesManager({ initial }: { initial: AddressData[] }) {
  const t = useT();
  const [addresses, setAddresses] = useState(initial);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<z.infer<typeof addressSchema>>({ resolver: zodResolver(addressSchema), defaultValues: empty });

  function startAdd() {
    reset(empty);
    setEditingId("");
  }

  function startEdit(a: AddressData) {
    reset({
      fullName: a.fullName,
      addressLine1: a.addressLine1,
      addressLine2: a.addressLine2 ?? "",
      city: a.city,
      state: a.state ?? "",
      country: a.country,
      postalCode: a.postalCode ?? "",
      phone: a.phone ?? "",
      isDefault: a.isDefault,
    });
    setEditingId(a.id);
  }

  async function onSubmit(values: z.infer<typeof addressSchema>) {
    setIsSubmitting(true);
    const res = await saveAddress(values, editingId || undefined);
    if (res.ok) {
      toast.success("Address saved");
      setEditingId(null);
      window.location.reload();
    } else {
      toast.error(res.message || t("errors.generic"));
    }
    setIsSubmitting(false);
  }

  async function onDelete(id: string) {
    if (!confirm("Delete this address?")) return;
    const res = await deleteAddress(id);
    if (res.ok) {
      toast.success("Address deleted");
      window.location.reload();
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-3">
        {addresses.length === 0 && (
          <div className="glass-card flex flex-col items-center py-16 text-center">
            <MapPin className="mb-3 h-10 w-10 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">No saved addresses yet.</p>
          </div>
        )}
        {addresses.map((a) => (
          <div key={a.id} className="glass-card relative p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold">{a.fullName}</p>
                  {a.isDefault && <Badge variant="soft">Default</Badge>}
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {a.addressLine1}
                  {a.addressLine2 ? `, ${a.addressLine2}` : ""}
                  <br />
                  {a.city} {a.postalCode}, {a.country}
                </p>
                {a.phone && <p className="mt-1 text-sm text-muted-foreground">{a.phone}</p>}
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => startEdit(a)} aria-label="Edit">
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => onDelete(a.id)} aria-label="Delete">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        ))}

        <Button variant="outline" className="w-full" onClick={startAdd}>
          <Plus className="me-1 h-4 w-4" /> Add Address
        </Button>
      </div>

      {(editingId !== null || addresses.length === 0) && (
        <form onSubmit={handleSubmit(onSubmit)} className="glass-card h-fit space-y-4 p-6">
          <h2 className="font-heading text-lg font-bold">{editingId ? "Edit Address" : "New Address"}</h2>

          <div className="space-y-2">
            <Label>{t("checkout.fullName")}</Label>
            <Input {...register("fullName")} />
            {errors.fullName && <p className="text-xs text-destructive">{errors.fullName.message}</p>}
          </div>
          <div className="space-y-2">
            <Label>{t("checkout.address1")}</Label>
            <Input {...register("addressLine1")} />
            {errors.addressLine1 && <p className="text-xs text-destructive">{errors.addressLine1.message}</p>}
          </div>
          <div className="space-y-2">
            <Label>{t("checkout.address2")}</Label>
            <Input {...register("addressLine2")} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>{t("checkout.city")}</Label>
              <Input {...register("city")} />
              {errors.city && <p className="text-xs text-destructive">{errors.city.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>{t("checkout.state")}</Label>
              <Input {...register("state")} />
            </div>
            <div className="space-y-2">
              <Label>{t("checkout.country")}</Label>
              <Input {...register("country")} />
            </div>
            <div className="space-y-2">
              <Label>{t("checkout.postalCode")}</Label>
              <Input {...register("postalCode")} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>{t("checkout.phone")}</Label>
            <Input {...register("phone")} />
          </div>

          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            <Checkbox onCheckedChange={(v) => setValue("isDefault", !!v)} />
            Set as default
          </label>

          <div className="flex gap-2">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
              {t("common.save")}
            </Button>
            {editingId && (
              <Button type="button" variant="ghost" onClick={() => setEditingId(null)}>
                {t("common.cancel")}
              </Button>
            )}
          </div>
        </form>
      )}
    </div>
  );
}

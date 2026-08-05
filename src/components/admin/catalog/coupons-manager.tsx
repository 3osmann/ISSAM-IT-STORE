"use client";

import { useRouter } from "next/navigation";
import { useTransition, useState } from "react";
import { toast } from "sonner";
import { BadgePercent, Copy, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { saveCoupon, deleteCoupon } from "@/actions/admin";
import { cn } from "@/lib/utils";

type Row = {
  id: string;
  code: string;
  type: string;
  value: number;
  minOrder: number | null;
  maxDiscount: number | null;
  usageLimit: number | null;
  usedCount: number;
  isActive: boolean;
  startsAt: Date | null;
  expiresAt: Date | null;
};

const empty = { code: "", type: "PERCENTAGE", value: 10, minOrder: "", maxDiscount: "", usageLimit: "", isActive: true, expiresAt: "" };

export function CouponsManager({ coupons }: { coupons: Row[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [editing, setEditing] = useState<Row | null>(null);
  const [form, setForm] = useState<Record<string, string | boolean | number>>(empty);

  function submit() {
    if (!String(form.code)) return toast.error("Code is required");
    startTransition(async () => {
      const payload = {
        code: String(form.code),
        type: String(form.type),
        value: Number(form.value),
        minOrder: form.minOrder ? Number(form.minOrder) : null,
        maxDiscount: form.maxDiscount ? Number(form.maxDiscount) : null,
        usageLimit: form.usageLimit ? Number(form.usageLimit) : null,
        isActive: Boolean(form.isActive),
        expiresAt: form.expiresAt ? new Date(String(form.expiresAt)).toISOString() : null,
      };
      const res = await saveCoupon(payload, editing?.id);
      if (res.ok) {
        toast.success(editing ? "Coupon updated" : "Coupon created");
        setEditing(null);
        setForm(empty);
        router.refresh();
      } else toast.error(res.message || "Failed");
    });
  }

  function del(id: string) {
    if (!confirm("Delete this coupon?")) return;
    startTransition(async () => {
      await deleteCoupon(id);
      router.refresh();
    });
  }

  function copy(code: string) {
    navigator.clipboard.writeText(code);
    toast.success("Copied to clipboard");
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="space-y-4 p-6">
          <h2 className="flex items-center gap-2 font-heading text-base font-bold">
            <BadgePercent className="h-4 w-4 text-primary" /> {editing ? "Edit Coupon" : "New Coupon"}
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label>Code</Label>
              <Input value={String(form.code)} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="WELCOME10" />
            </div>
            <div className="space-y-2">
              <Label>Type</Label>
              <Select value={String(form.type)} onValueChange={(v) => setForm({ ...form, type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="PERCENTAGE">Percentage</SelectItem>
                  <SelectItem value="FIXED">Fixed amount</SelectItem>
                  <SelectItem value="FREE_SHIPPING">Free shipping</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Value</Label>
              <Input type="number" value={Number(form.value)} onChange={(e) => setForm({ ...form, value: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Min Order</Label>
              <Input type="number" value={String(form.minOrder)} onChange={(e) => setForm({ ...form, minOrder: e.target.value })} placeholder="optional" />
            </div>
            <div className="space-y-2">
              <Label>Max Discount</Label>
              <Input type="number" value={String(form.maxDiscount)} onChange={(e) => setForm({ ...form, maxDiscount: e.target.value })} placeholder="optional" />
            </div>
            <div className="space-y-2">
              <Label>Usage Limit</Label>
              <Input type="number" value={String(form.usageLimit)} onChange={(e) => setForm({ ...form, usageLimit: e.target.value })} placeholder="optional" />
            </div>
            <div className="space-y-2">
              <Label>Expires At</Label>
              <Input type="date" value={String(form.expiresAt)} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} />
            </div>
            <div className="flex items-end gap-2">
              <div className="flex items-center gap-2 pb-1">
                <input type="checkbox" checked={Boolean(form.isActive)} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} id="active" />
                <Label htmlFor="active" className="cursor-pointer">Active</Label>
              </div>
              <Button onClick={submit} disabled={pending}>
                {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                {editing ? "Update" : "Add"}
              </Button>
              {editing && <Button variant="ghost" onClick={() => { setEditing(null); setForm(empty); }}>Cancel</Button>}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <div className="divide-y">
            {coupons.map((c) => (
              <div key={c.id} className="flex flex-wrap items-center gap-4 px-5 py-3.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <BadgePercent className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-mono font-bold">{c.code}</p>
                    <Badge variant={c.isActive ? "success" : "secondary"} className={cn(!c.isActive && "opacity-50")}>
                      {c.isActive ? "active" : "inactive"}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {c.type === "PERCENTAGE" ? `${c.value}% off` : c.type === "FIXED" ? `$${c.value} off` : "Free shipping"}
                    {c.minOrder ? ` · min $${c.minOrder}` : ""}
                    {c.usageLimit ? ` · ${c.usedCount}/${c.usageLimit} used` : ` · ${c.usedCount} used`}
                    {c.expiresAt ? ` · expires ${new Date(c.expiresAt).toLocaleDateString()}` : ""}
                  </p>
                </div>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => copy(c.code)} title="Copy"><Copy className="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setEditing(c)}><Pencil className="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => del(c.id)}><Trash2 className="h-4 w-4" /></Button>
              </div>
            ))}
            {coupons.length === 0 && <p className="px-5 py-10 text-center text-sm text-muted-foreground">No coupons yet.</p>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

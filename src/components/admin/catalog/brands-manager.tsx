"use client";

import { useRouter } from "next/navigation";
import { useTransition, useState } from "react";
import { toast } from "sonner";
import { Loader2, Pencil, Plus, Tags, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { saveBrand, deleteBrand } from "@/actions/admin";

type Row = { id: string; name: string; slug: string; logo: string | null; description: string | null; isFeatured: boolean; productCount: number };

export function BrandsManager({ brands }: { brands: Row[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [editing, setEditing] = useState<Row | null>(null);
  const [form, setForm] = useState({ name: "", slug: "", logo: "", description: "", isFeatured: false });

  function submit() {
    if (!form.name) return toast.error("Name is required");
    startTransition(async () => {
      const res = await saveBrand(form, editing?.id);
      if (res.ok) {
        toast.success(editing ? "Brand updated" : "Brand created");
        setEditing(null);
        setForm({ name: "", slug: "", logo: "", description: "", isFeatured: false });
        router.refresh();
      } else toast.error(res.message || "Failed");
    });
  }

  function del(id: string) {
    if (!confirm("Delete this brand?")) return;
    startTransition(async () => {
      await deleteBrand(id);
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="space-y-4 p-6">
          <h2 className="flex items-center gap-2 font-heading text-base font-bold">
            <Tags className="h-4 w-4 text-primary" /> {editing ? "Edit Brand" : "New Brand"}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value, slug: form.slug || e.target.value.toLowerCase().replace(/\s+/g, "-") })} />
            </div>
            <div className="space-y-2">
              <Label>Slug</Label>
              <Input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Logo URL</Label>
              <Input value={form.logo} onChange={(e) => setForm({ ...form, logo: e.target.value })} />
            </div>
            <div className="flex items-end gap-4">
              <div className="flex items-center gap-2">
                <Switch checked={form.isFeatured} onCheckedChange={(v) => setForm({ ...form, isFeatured: v })} />
                <Label className="cursor-pointer">Featured</Label>
              </div>
              <Button onClick={submit} disabled={pending}>
                {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                {editing ? "Update" : "Add"}
              </Button>
              {editing && <Button variant="ghost" onClick={() => { setEditing(null); setForm({ name: "", slug: "", logo: "", description: "", isFeatured: false }); }}>Cancel</Button>}
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Description</Label>
              <Textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <div className="divide-y">
            {brands.map((b) => (
              <div key={b.id} className="flex items-center gap-4 px-5 py-3.5">
                <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-lg bg-muted">
                  {b.logo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={b.logo} alt={b.name} className="h-full w-full object-contain" loading="lazy" />
                  ) : (
                    <Tags className="h-5 w-5 text-muted-foreground" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-medium">{b.name}</p>
                    {b.isFeatured && <Badge variant="soft">Featured</Badge>}
                  </div>
                  <p className="text-xs text-muted-foreground">/{b.slug} · {b.productCount} products</p>
                </div>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setEditing(b)}><Pencil className="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => del(b.id)}><Trash2 className="h-4 w-4" /></Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

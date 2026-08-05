"use client";

import { useRouter } from "next/navigation";
import { useTransition, useState } from "react";
import { toast } from "sonner";
import { FolderTree, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { saveCategory, deleteCategory } from "@/actions/admin";

type Row = { id: string; name: string; slug: string; icon: string | null; image: string | null; isFeatured: boolean; sortOrder: number; productCount: number };

export function CategoriesManager({ categories }: { categories: Row[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [editing, setEditing] = useState<Row | null>(null);
  const [form, setForm] = useState({ name: "", slug: "", icon: "", isFeatured: false, sortOrder: 0 });

  function submit() {
    if (!form.name) {
      toast.error("Name is required");
      return;
    }
    startTransition(async () => {
      const res = await saveCategory(form, editing?.id);
      if (res.ok) {
        toast.success(editing ? "Category updated" : "Category created");
        setEditing(null);
        setForm({ name: "", slug: "", icon: "", isFeatured: false, sortOrder: 0 });
        router.refresh();
      } else toast.error(res.message || "Failed");
    });
  }

  function del(id: string) {
    if (!confirm("Delete this category?")) return;
    startTransition(async () => {
      await deleteCategory(id);
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="space-y-4 p-6">
          <h2 className="flex items-center gap-2 font-heading text-base font-bold">
            <FolderTree className="h-4 w-4 text-primary" /> {editing ? "Edit Category" : "New Category"}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value, slug: form.slug || e.target.value.toLowerCase().replace(/\s+/g, "-") })} placeholder="Laptops" />
            </div>
            <div className="space-y-2">
              <Label>Slug</Label>
              <Input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="laptops" />
            </div>
            <div className="space-y-2">
              <Label>Icon (emoji or name)</Label>
              <Input value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} placeholder="💻" />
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
              {editing && <Button variant="ghost" onClick={() => { setEditing(null); setForm({ name: "", slug: "", icon: "", isFeatured: false, sortOrder: 0 }); }}>Cancel</Button>}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <div className="divide-y">
            {categories.map((c) => (
              <div key={c.id} className="flex items-center gap-4 px-5 py-3.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted text-lg">{c.icon || "📁"}</div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-medium">{c.name}</p>
                    {c.isFeatured && <Badge variant="soft">Featured</Badge>}
                  </div>
                  <p className="text-xs text-muted-foreground">/{c.slug} · {c.productCount} products</p>
                </div>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setEditing(c)}><Pencil className="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => del(c.id)}><Trash2 className="h-4 w-4" /></Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

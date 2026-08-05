"use client";

import { useRouter } from "next/navigation";
import { useTransition, useState } from "react";
import { toast } from "sonner";
import { Loader2, MessageSquare, Pencil, Plus, Quote, Star, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { saveTestimonial, deleteTestimonial } from "@/actions/admin";

type Row = { id: string; name: string; role: string | null; content: string; rating: number; image: string | null; isActive: boolean; sortOrder: number };

const emptyForm = { name: "", role: "", content: "", rating: 5, image: "", isActive: true, sortOrder: 0 };

export function TestimonialsManager({ testimonials }: { testimonials: Row[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [editing, setEditing] = useState<Row | null>(null);
  const [form, setForm] = useState(emptyForm);

  function submit() {
    if (form.name.length < 2 || form.content.length < 5) return toast.error("Name and content are required");
    startTransition(async () => {
      const res = await saveTestimonial(
        { name: form.name, role: form.role || null, content: form.content, rating: form.rating, image: form.image || null, isActive: form.isActive, sortOrder: form.sortOrder },
        editing?.id
      );
      if (res.ok) {
        toast.success(editing ? "Testimonial updated" : "Testimonial created");
        setEditing(null);
        setForm(emptyForm);
        router.refresh();
      } else toast.error(res.message || "Failed");
    });
  }

  function del(id: string) {
    if (!confirm("Delete this testimonial?")) return;
    startTransition(async () => {
      await deleteTestimonial(id);
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="space-y-4 p-6">
          <h2 className="flex items-center gap-2 font-heading text-base font-bold">
            <Quote className="h-4 w-4 text-primary" /> {editing ? "Edit Testimonial" : "New Testimonial"}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Role</Label>
              <Input value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} placeholder="CTO, Acme Corp" />
            </div>
            <div className="space-y-2">
              <Label>Rating</Label>
              <Input type="number" min={1} max={5} value={form.rating} onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })} />
            </div>
            <div className="space-y-2">
              <Label>Photo URL</Label>
              <Input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Sort order</Label>
              <Input type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })} />
            </div>
            <div className="flex items-end gap-4">
              <div className="flex items-center gap-2 pb-1">
                <Switch checked={form.isActive} onCheckedChange={(v) => setForm({ ...form, isActive: v })} />
                <Label className="cursor-pointer">Active</Label>
              </div>
              <Button onClick={submit} disabled={pending}>
                {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                {editing ? "Update" : "Add"}
              </Button>
              {editing && <Button variant="ghost" onClick={() => { setEditing(null); setForm(emptyForm); }}>Cancel</Button>}
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Content</Label>
              <Textarea rows={3} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {testimonials.map((t) => (
          <Card key={t.id}>
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                    {t.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={t.image} alt={t.name} className="h-full w-full rounded-full object-cover" loading="lazy" />
                    ) : (
                      <MessageSquare className="h-5 w-5" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </div>
                <Badge variant={t.isActive ? "success" : "secondary"}>{t.isActive ? "active" : "hidden"}</Badge>
              </div>
              <div className="mt-3 flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} className={i <= t.rating ? "text-amber-400" : "text-muted-foreground/30"} size={14} fill="currentColor" />
                ))}
              </div>
              <p className="mt-2 text-sm text-muted-foreground">“{t.content}”</p>
              <div className="mt-3 flex justify-end gap-1">
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { setEditing(t); setForm({ name: t.name, role: t.role ?? "", content: t.content, rating: t.rating, image: t.image ?? "", isActive: t.isActive, sortOrder: t.sortOrder }); }}><Pencil className="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => del(t.id)}><Trash2 className="h-4 w-4" /></Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      {testimonials.length === 0 && <p className="py-10 text-center text-sm text-muted-foreground">No testimonials yet.</p>}
    </div>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { Download, Loader2, Mail, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { deleteSubscriber } from "@/actions/admin";

type Row = { id: string; email: string; isActive: boolean; createdAt: Date };

export function SubscribersManager({ subscribers }: { subscribers: Row[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const active = subscribers.filter((s) => s.isActive).length;

  function del(id: string) {
    if (!confirm("Remove this subscriber?")) return;
    startTransition(async () => {
      await deleteSubscriber(id);
      toast.success("Subscriber removed");
      router.refresh();
    });
  }

  function exportCsv() {
    const csv = "email,subscribed_at\n" + subscribers.map((s) => `"${s.email}",${s.createdAt.toISOString()}`).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "subscribers.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4">
        <Card className="flex-1">
          <CardContent className="flex items-center gap-3 p-5">
            <Mail className="h-5 w-5 text-primary" />
            <div>
              <p className="font-heading text-2xl font-bold">{subscribers.length}</p>
              <p className="text-xs text-muted-foreground">Total ({active} active)</p>
            </div>
          </CardContent>
        </Card>
        <Button variant="outline" onClick={exportCsv}>
          <Download className="h-4 w-4" /> Export CSV
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="divide-y">
            {subscribers.map((s) => (
              <div key={s.id} className="flex items-center gap-4 px-5 py-3.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Mail className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <p className="font-medium">{s.email}</p>
                  <p className="text-xs text-muted-foreground">{new Date(s.createdAt).toLocaleDateString()}</p>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${s.isActive ? "bg-emerald-500/10 text-emerald-500" : "bg-muted text-muted-foreground"}`}>
                  {s.isActive ? "subscribed" : "unsubscribed"}
                </span>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => del(s.id)} disabled={pending}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
            {subscribers.length === 0 && <p className="px-5 py-10 text-center text-sm text-muted-foreground">No subscribers yet.</p>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

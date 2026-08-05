"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Bell, CheckCheck } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { markNotificationsRead } from "@/actions/account";
import { cn } from "@/lib/utils";

type NotificationData = {
  id: string;
  title: string;
  message: string;
  link: string | null;
  isRead: boolean;
  createdAt: Date;
};

export function NotificationsList({ notifications, emptyLabel }: { notifications: NotificationData[]; emptyLabel: string }) {
  const [pending, startTransition] = useTransition();

  function markAll() {
    startTransition(async () => {
      await markNotificationsRead();
      toast.success("All notifications marked as read");
      window.location.reload();
    });
  }

  if (!notifications.length) {
    return (
      <div className="glass-card flex flex-col items-center py-20 text-center">
        <Bell className="mb-4 h-12 w-12 text-muted-foreground" />
        <p className="text-muted-foreground">{emptyLabel}</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <Button variant="outline" size="sm" onClick={markAll} disabled={pending}>
          <CheckCheck className="me-1 h-4 w-4" /> Mark all read
        </Button>
      </div>

      {notifications.map((n, i) => (
        <motion.div key={n.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
          {n.link ? (
            <Link href={n.link} className={cn("glass-card block p-4 transition hover:border-primary/40", !n.isRead && "border-primary/40 bg-primary/5")}>
              <NotificationInner n={n} />
            </Link>
          ) : (
            <div className={cn("glass-card p-4", !n.isRead && "border-primary/40 bg-primary/5")}>
              <NotificationInner n={n} />
            </div>
          )}
        </motion.div>
      ))}
    </div>
  );
}

function NotificationInner({ n }: { n: NotificationData }) {
  return (
    <div className="flex items-start gap-3">
      <div className={cn("mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full", n.isRead ? "bg-muted text-muted-foreground" : "bg-primary/10 text-primary")}>
        <Bell className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-medium">{n.title}</p>
        <p className="text-sm text-muted-foreground">{n.message}</p>
        <p className="mt-1 text-xs text-muted-foreground/70">{new Date(n.createdAt).toLocaleString()}</p>
      </div>
      {!n.isRead && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-primary" />}
    </div>
  );
}

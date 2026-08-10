"use client";

import dynamic from "next/dynamic";
import type { TechStack3DItem } from "@/components/services/tech-stack-3d";

const TechStack3D = dynamic(() => import("@/components/services/tech-stack-3d"), {
  ssr: false,
  loading: () => (
    <div className="flex min-h-[440px] items-center justify-center rounded-3xl border bg-card/40">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
    </div>
  ),
});

export default function TechStackSection({
  items,
  title,
  subtitle,
}: {
  items: TechStack3DItem[];
  title: string;
  subtitle: string;
}) {
  return <TechStack3D items={items} title={title} subtitle={subtitle} />;
}

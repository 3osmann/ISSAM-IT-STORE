"use client";

import { useRouter } from "next/navigation";
import { useTransition, useState } from "react";
import { toast } from "sonner";
import {
  BadgePercent,
  Brush,
  Building2,
  CircleDollarSign,
  CreditCard,
  Globe,
  Loader2,
  Mail,
  Megaphone,
  Menu,
  Save,
  Settings as SettingsIcon,
  Sparkles,
  Store,
  Truck,
  Wrench,
  X,
  Plus,
  Link2,
  Trash2,
  Eye,
  EyeOff,
  Code2,
  Clapperboard,
  ArrowUp,
  ArrowDown,
  ImagePlus,
  Layers,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { updateSettingsSection, saveMenuItems, updateAnnouncement, deleteAnnouncement, createAnnouncement } from "@/actions/admin";
import { ImageUpload } from "@/components/admin/settings/image-upload";
import { MediaUpload } from "@/components/admin/settings/media-upload";
import { ANIMATION_PRESETS, ALL_FEATURE_KEYS, mergeAnimationSettings, DEFAULT_ANIMATION_SETTINGS } from "@/lib/animations/config";
import type { AnimationPresetId, AnimationFeatureKey, AnimationSettings } from "@/lib/animations/config";
import type { ServicesMediaItem, TechStackItem } from "@/lib/settings";
import { cn } from "@/lib/utils";

type MenuRow = { id: string; label: string; url: string; icon: string | null; location: string; isActive: boolean; sortOrder: number; parentId: string | null };
type AnnouncementRow = { id: string; text: string; link: string | null; isActive: boolean };

type Props = {
  settings: Record<string, unknown>;
  menuItems: MenuRow[];
  announcements: AnnouncementRow[];
};

const TABS = [
  { id: "site", label: "Site & SEO", icon: Store },
  { id: "theme", label: "Theme", icon: Brush },
  { id: "animations", label: "Animations", icon: Sparkles },
  { id: "services", label: "Services", icon: Code2 },
  { id: "techStack", label: "Tech Stack", icon: Layers },
  { id: "header", label: "Header & Footer", icon: Building2 },
  { id: "contact", label: "Contact & Social", icon: Mail },
  { id: "shipping", label: "Shipping", icon: Truck },
  { id: "money", label: "Taxes & Currency", icon: CircleDollarSign },
  { id: "payment", label: "Payment", icon: CreditCard },
  { id: "misc", label: "Store & Maintenance", icon: Wrench },
  { id: "menus", label: "Menus", icon: Menu },
  { id: "announcements", label: "Announcements", icon: Megaphone },
];

export function SettingsManager({ settings, menuItems, announcements }: Props) {
  const [tab, setTab] = useState("site");

  return (
    <div className="flex flex-col gap-6 lg:flex-row">
      <nav className="flex shrink-0 gap-2 overflow-x-auto lg:w-52 lg:flex-col">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              "flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition",
              tab === t.id ? "bg-primary text-primary-foreground shadow-glow" : "text-muted-foreground hover:bg-muted"
            )}
          >
            <t.icon className="h-4 w-4" /> {t.label}
          </button>
        ))}
      </nav>
      <div className="min-w-0 flex-1 space-y-6">
        {tab === "site" && <SiteSettings settings={settings} />}
        {tab === "theme" && <ThemeSettings settings={settings} />}
        {tab === "animations" && <AnimationsSettings settings={settings} />}
        {tab === "services" && <ServicesMediaSettings settings={settings} />}
        {tab === "techStack" && <TechStackSettings settings={settings} />}
        {tab === "header" && <HeaderFooterSettings settings={settings} />}
        {tab === "contact" && <ContactSettings settings={settings} />}
        {tab === "shipping" && <ShippingSettings settings={settings} />}
        {tab === "money" && <MoneySettings settings={settings} />}
        {tab === "payment" && <PaymentSettings settings={settings} />}
        {tab === "misc" && <MiscSettings settings={settings} />}
        {tab === "menus" && <MenusSettings rows={menuItems} />}
        {tab === "announcements" && <AnnouncementsSettings rows={announcements} />}
      </div>
    </div>
  );
}

function useSave(key: string, onDone?: () => void) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const save = (value: unknown) =>
    startTransition(async () => {
      const res = await updateSettingsSection(key, value);
      if (res.ok) {
        toast.success("Saved");
        onDone?.();
        router.refresh();
      } else toast.error(res.message || "Failed to save");
    });
  return { pending, save };
}

function Section({ title, icon: Icon, children, onSave, pending }: { title: string; icon: React.ComponentType<{ className?: string }>; children: React.ReactNode; onSave: () => void; pending: boolean }) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle className="flex items-center gap-2 font-heading text-base font-bold">
          <Icon className="h-4 w-4 text-primary" /> {title}
        </CardTitle>
        <Button size="sm" onClick={onSave} disabled={pending}>
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save
        </Button>
      </CardHeader>
      <CardContent className="grid gap-4 sm:grid-cols-2">{children}</CardContent>
    </Card>
  );
}

function TextField({ label, value, onChange, placeholder, full }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; full?: boolean }) {
  return (
    <div className={cn("space-y-2", full && "sm:col-span-2")}>
      <Label>{label}</Label>
      <Input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
    </div>
  );
}

function NumberField({ label, value, onChange, full }: { label: string; value: number; onChange: (v: number) => void; full?: boolean }) {
  return (
    <div className={cn("space-y-2", full && "sm:col-span-2")}>
      <Label>{label}</Label>
      <Input type="number" value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}

function BoolField({ label, value, onChange, full }: { label: string; value: boolean; onChange: (v: boolean) => void; full?: boolean }) {
  return (
    <div className={cn("flex items-center justify-between gap-4 rounded-lg border p-3.5", full && "sm:col-span-2")}>
      <Label className="cursor-pointer font-medium">{label}</Label>
      <Switch checked={value} onCheckedChange={onChange} />
    </div>
  );
}

const FEATURE_LABELS: Record<AnimationFeatureKey, string> = {
  entrance: "Card entrance",
  hover: "Card hover lift & zoom",
  tilt: "3D tilt",
  floating: "Featured product float",
  rotation: "3D rotation (hero/showcase)",
  addToCart: "Fly-to-cart",
  wishlist: "Wishlist burst",
  pageTransitions: "Page transitions",
  scrollReveal: "Scroll reveal",
  category: "Category cards",
  skeleton: "Shimmer skeletons",
  quickView: "Quick view modal",
  price: "Animated price counter",
  gallery: "Gallery transitions",
  carousel: "Carousels",
  search: "Search result stagger",
  filter: "Grid layout animation",
  lowStock: "Low-stock pulse",
  flashSale: "Flash-sale badge",
};

function RangeField({
  label,
  value,
  min,
  max,
  step,
  suffix,
  onChange,
  full,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  suffix?: string;
  onChange: (v: number) => void;
  full?: boolean;
}) {
  return (
    <div className={cn("space-y-2", full && "sm:col-span-2")}>
      <div className="flex items-center justify-between">
        <Label>{label}</Label>
        <span className="text-xs font-semibold text-primary">
          {value}
          {suffix}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-2 w-full cursor-pointer appearance-none rounded-full bg-secondary accent-primary"
      />
    </div>
  );
}

function AnimationsSettings({ settings }: { settings: Record<string, unknown> }) {
  const initial = mergeAnimationSettings(settings.animations as AnimationSettings | undefined);
  const [preset, setPreset] = useState<AnimationPresetId>(initial.preset);
  const [enabled, setEnabled] = useState<Record<AnimationFeatureKey, boolean>>({ ...initial.enabled });
  const [reducedMotion, setReducedMotion] = useState(initial.reducedMotion);
  const [nums, setNums] = useState({
    duration: initial.duration,
    delay: initial.delay,
    intensity: initial.intensity,
    springStiffness: initial.springStiffness,
    springDamping: initial.springDamping,
    hoverScale: initial.hoverScale,
    tiltIntensity: initial.tiltIntensity,
    floatingIntensity: initial.floatingIntensity,
    rotationSpeed: initial.rotationSpeed,
    staggerDelay: initial.staggerDelay,
  });
  const { pending, save } = useSave("animations");

  const applyPreset = (id: AnimationPresetId) => {
    const p = ANIMATION_PRESETS[id].config;
    setPreset(id);
    if (p.enabled) setEnabled((prev) => ({ ...prev, ...p.enabled }));
    setNums((prev) => ({
      ...prev,
      ...(p.duration !== undefined && { duration: p.duration }),
      ...(p.delay !== undefined && { delay: p.delay }),
      ...(p.intensity !== undefined && { intensity: p.intensity }),
      ...(p.springStiffness !== undefined && { springStiffness: p.springStiffness }),
      ...(p.springDamping !== undefined && { springDamping: p.springDamping }),
      ...(p.hoverScale !== undefined && { hoverScale: p.hoverScale }),
      ...(p.tiltIntensity !== undefined && { tiltIntensity: p.tiltIntensity }),
      ...(p.floatingIntensity !== undefined && { floatingIntensity: p.floatingIntensity }),
      ...(p.rotationSpeed !== undefined && { rotationSpeed: p.rotationSpeed }),
      ...(p.staggerDelay !== undefined && { staggerDelay: p.staggerDelay }),
    }));
  };

  const saveAll = () =>
    save({
      preset,
      enabled,
      reducedMotion,
      ...nums,
    });

  const setNum = (k: keyof typeof nums) => (v: number) => setNums((prev) => ({ ...prev, [k]: v }));

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle className="flex items-center gap-2 font-heading text-base font-bold">
          <Sparkles className="h-4 w-4 text-primary" /> Animations
        </CardTitle>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={() => applyPreset("premium")}>
            Reset to defaults
          </Button>
          <Button size="sm" onClick={saveAll} disabled={pending}>
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Presets */}
        <div>
          <p className="mb-2 text-sm font-semibold">Preset</p>
          <div className="grid gap-2 sm:grid-cols-3">
            {(Object.keys(ANIMATION_PRESETS) as AnimationPresetId[]).map((id) => {
              const p = ANIMATION_PRESETS[id];
              const active = preset === id;
              return (
                <button
                  key={id}
                  onClick={() => applyPreset(id)}
                  className={cn(
                    "rounded-xl border p-3 text-start transition-all",
                    active ? "border-primary bg-primary/10 shadow-glow" : "hover:border-primary/40"
                  )}
                >
                  <p className="text-sm font-bold capitalize">{p.label}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{p.description}</p>
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Choosing a preset tunes the values and features below. You can still override individual toggles and sliders after.
          </p>
        </div>

        {/* Features */}
        <div>
          <p className="mb-2 text-sm font-semibold">Features</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {ALL_FEATURE_KEYS.map((k) => (
              <BoolField key={k} label={FEATURE_LABELS[k]} value={enabled[k]} onChange={(v) => setEnabled((prev) => ({ ...prev, [k]: v }))} />
            ))}
            <BoolField label="Respect reduced-motion preference" value={reducedMotion} onChange={setReducedMotion} />
          </div>
        </div>

        {/* Tuning */}
        <div>
          <p className="mb-2 text-sm font-semibold">Timing & intensity</p>
          <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
            <RangeField label="Duration (s)" value={nums.duration} min={0.1} max={1.5} step={0.05} onChange={setNum("duration")} />
            <RangeField label="Entrance delay (s)" value={nums.delay} min={0} max={0.6} step={0.01} onChange={setNum("delay")} />
            <RangeField label="Intensity" value={nums.intensity} min={0} max={2} step={0.05} onChange={setNum("intensity")} />
            <RangeField label="Stagger delay (s)" value={nums.staggerDelay} min={0} max={0.25} step={0.005} onChange={setNum("staggerDelay")} />
            <RangeField label="Spring stiffness" value={nums.springStiffness} min={80} max={500} step={5} onChange={setNum("springStiffness")} />
            <RangeField label="Spring damping" value={nums.springDamping} min={8} max={45} step={1} onChange={setNum("springDamping")} />
            <RangeField label="Hover zoom" value={nums.hoverScale} min={1} max={1.25} step={0.01} onChange={setNum("hoverScale")} />
            <RangeField label="Tilt (deg)" value={nums.tiltIntensity} min={0} max={12} step={0.5} onChange={setNum("tiltIntensity")} />
            <RangeField label="Float distance (px)" value={nums.floatingIntensity} min={0} max={20} step={1} onChange={setNum("floatingIntensity")} />
            <RangeField label="Rotation speed (s/rev)" value={nums.rotationSpeed} min={4} max={30} step={0.5} suffix="s" onChange={setNum("rotationSpeed")} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ServicesMediaSettings({ settings }: { settings: Record<string, unknown> }) {
  const raw = (settings.servicesMedia ?? {}) as { enabled?: boolean; items?: ServicesMediaItem[] };
  const savedItems = Array.isArray(raw.items) ? raw.items : [];
  const [enabled, setEnabled] = useState(Boolean(raw.enabled ?? true));
  const [items, setItems] = useState<ServicesMediaItem[]>(savedItems.map((i) => ({ ...i })));
  const { pending, save } = useSave("servicesMedia");

  const update = (id: string, patch: Partial<ServicesMediaItem>) =>
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));

  const add = () =>
    setItems((prev) => [
      ...prev,
      { id: crypto.randomUUID(), type: "image", url: "", title: "New project", caption: "", isActive: true, sortOrder: prev.length },
    ]);

  const remove = (id: string) => setItems((prev) => prev.filter((it) => it.id !== id));

  const move = (index: number, dir: -1 | 1) =>
    setItems((prev) => {
      const next = [...prev];
      const target = index + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next.map((it, i) => ({ ...it, sortOrder: i }));
    });

  const saveAll = () => save({ enabled, items });

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle className="flex items-center gap-2 font-heading text-base font-bold">
          <Code2 className="h-4 w-4 text-primary" /> Services — Example Projects
        </CardTitle>
        <Button size="sm" onClick={saveAll} disabled={pending}>
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save
        </Button>
      </CardHeader>
      <CardContent className="space-y-6">
        <p className="text-sm text-muted-foreground">
          Manage the example images and videos shown in the “Recent Projects” section of the Services page. Reorder, edit or hide each project.
        </p>
        <BoolField label="Show example projects on the Services page" value={enabled} onChange={setEnabled} full />

        <div className="space-y-4">
          {items.map((item, i) => (
            <div key={item.id} className="rounded-xl border bg-card p-4 shadow-soft">
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="flex items-center gap-2 text-sm font-bold">
                  <Code2 className="h-4 w-4 text-primary" /> Project {i + 1}
                  <Badge variant={item.isActive ? "soft" : "outline"} className="capitalize">
                    {item.type === "video" ? <Clapperboard className="me-1 h-3 w-3" /> : null}
                    {item.type}
                  </Badge>
                </p>
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => move(i, -1)} disabled={i === 0} title="Move up">
                    <ArrowUp className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => move(i, 1)} disabled={i === items.length - 1} title="Move down">
                    <ArrowDown className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => remove(item.id)} title="Delete">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <TextField label="Title" value={item.title} onChange={(v) => update(item.id, { title: v })} />
                <TextField label="Caption (optional)" value={item.caption ?? ""} onChange={(v) => update(item.id, { caption: v })} />
              </div>
              <div className="mt-3">
                <TextField
                  label="Link (optional)"
                  value={item.link ?? ""}
                  onChange={(v) => update(item.id, { link: v })}
                  placeholder="https://…  or  /projects/pro-car"
                  full
                />
              </div>

              <div className="mt-3 space-y-2">
                <Label>Type</Label>
                <div className="flex gap-2">
                  {(["image", "video"] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => update(item.id, { type: t })}
                      className={cn(
                        "flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium capitalize transition",
                        item.type === t ? "border-primary bg-primary/10 text-primary" : "text-muted-foreground hover:border-primary/40"
                      )}
                    >
                      {t === "video" ? <Clapperboard className="h-4 w-4" /> : <ImagePlus className="h-4 w-4" />}
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-3">
                <MediaUpload
                  label="Media file"
                  value={item.url}
                  onChange={(v) => update(item.id, { url: v })}
                  accept={item.type}
                  hint={item.type === "video" ? "MP4 / WebM up to 25MB, or paste a video URL." : "Paste a URL or upload an image (max 3MB)."}
                />
              </div>

              <div className="mt-3">
                <BoolField label="Visible on the page" value={item.isActive} onChange={(v) => update(item.id, { isActive: v })} full />
              </div>
            </div>
          ))}

          <Button variant="outline" size="sm" onClick={add}>
            <Plus className="h-4 w-4" /> Add project
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function TechStackSettings({ settings }: { settings: Record<string, unknown> }) {
  const raw = (settings.techStack ?? {}) as { enabled?: boolean; items?: TechStackItem[] };
  const savedItems = Array.isArray(raw.items) ? raw.items : [];
  const [enabled, setEnabled] = useState(Boolean(raw.enabled ?? true));
  const [items, setItems] = useState<TechStackItem[]>(savedItems.map((i) => ({ ...i })));
  const { pending, save } = useSave("techStack");

  const update = (id: string, patch: Partial<TechStackItem>) =>
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));

  const add = () =>
    setItems((prev) => [...prev, { id: crypto.randomUUID(), name: "New technology", image: "", isActive: true, sortOrder: prev.length }]);

  const remove = (id: string) => setItems((prev) => prev.filter((it) => it.id !== id));

  const move = (index: number, dir: -1 | 1) =>
    setItems((prev) => {
      const next = [...prev];
      const target = index + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next.map((it, i) => ({ ...it, sortOrder: i }));
    });

  const saveAll = () => save({ enabled, items });

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle className="flex items-center gap-2 font-heading text-base font-bold">
          <Layers className="h-4 w-4 text-primary" /> Tech Stack — Technology Logos
        </CardTitle>
        <Button size="sm" onClick={saveAll} disabled={pending}>
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save
        </Button>
      </CardHeader>
      <CardContent className="space-y-6">
        <p className="text-sm text-muted-foreground">
          Manage the programming languages and technologies shown on the Services page. Add, edit, reorder, hide or delete each one — and control its logo image.
        </p>
        <BoolField label="Show tech stack on the Services page" value={enabled} onChange={setEnabled} full />

        <div className="space-y-4">
          {items.map((item, i) => (
            <div key={item.id} className="rounded-xl border bg-card p-4 shadow-soft">
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="flex items-center gap-2 text-sm font-bold">
                  <Layers className="h-4 w-4 text-primary" /> Technology {i + 1}
                  <Badge variant={item.isActive ? "soft" : "outline"}>
                    {item.isActive ? "Visible" : "Hidden"}
                  </Badge>
                </p>
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => move(i, -1)} disabled={i === 0} title="Move up">
                    <ArrowUp className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => move(i, 1)} disabled={i === items.length - 1} title="Move down">
                    <ArrowDown className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => remove(item.id)} title="Delete">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <TextField label="Name" value={item.name} onChange={(v) => update(item.id, { name: v })} />
                <BoolField label="Visible on the page" value={item.isActive} onChange={(v) => update(item.id, { isActive: v })} />
              </div>

              <div className="mt-3">
                <MediaUpload
                  label="Logo image"
                  value={item.image}
                  onChange={(v) => update(item.id, { image: v })}
                  accept="image"
                  hint="Paste a logo URL or upload an image (max 3MB)."
                />
              </div>
            </div>
          ))}

          <Button variant="outline" size="sm" onClick={add}>
            <Plus className="h-4 w-4" /> Add technology
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function SiteSettings({ settings }: { settings: Record<string, unknown> }) {
  const site = (settings.site ?? {}) as Record<string, unknown>;
  const seo = (settings.seo ?? {}) as Record<string, unknown>;
  const savedLogo = (site.logo as string) ?? "";
  const savedLogoDark = (site.logoDark as string) ?? "";
  const restoreLogo = (site.previousLogo as string) ?? savedLogo;
  const restoreLogoDark = (site.previousLogoDark as string) ?? savedLogoDark;
  const [form, setForm] = useState({
    name: String(site.name ?? ""),
    tagline: String(site.tagline ?? ""),
    logo: savedLogo,
    logoDark: savedLogoDark,
    favicon: (site.favicon as string) ?? "",
    description: String(site.description ?? ""),
    metaTitle: String(seo.metaTitle ?? ""),
    metaDescription: String(seo.metaDescription ?? ""),
    ogImage: (seo.ogImage as string) ?? "",
  });
  const { pending: pendingSite, save: saveSite } = useSave("site");
  const { pending: pendingSeo, save: saveSeo } = useSave("seo");
  const set = (k: keyof typeof form) => (v: string) => setForm({ ...form, [k]: v });

  return (
    <Section
      title="Site & SEO"
      icon={Store}
      pending={pendingSite || pendingSeo}
      onSave={() => {
        saveSite({
          name: form.name,
          tagline: form.tagline,
          logo: form.logo || null,
          logoDark: form.logoDark || null,
          favicon: form.favicon || null,
          description: form.description,
        });
        saveSeo({ metaTitle: form.metaTitle, metaDescription: form.metaDescription, ogImage: form.ogImage });
      }}
    >
      <TextField label="Store name" value={form.name} onChange={set("name")} full />
      <TextField label="Tagline" value={form.tagline} onChange={set("tagline")} full />
      <TextField label="Description" value={form.description} onChange={set("description")} full />
      <ImageUpload
        label="Logo (light mode)"
        value={form.logo}
        onChange={set("logo")}
        hint="Shown in light theme. Paste a URL or upload a local image."
        onRevert={() => setForm({ ...form, logo: restoreLogo })}
        showRevert={Boolean(restoreLogo) && form.logo !== restoreLogo}
      />
      <ImageUpload
        label="Logo (dark mode)"
        value={form.logoDark}
        onChange={set("logoDark")}
        hint="Shown in dark theme. Leave empty to reuse the light logo."
        onRevert={() => setForm({ ...form, logoDark: restoreLogoDark })}
        showRevert={Boolean(restoreLogoDark) && form.logoDark !== restoreLogoDark}
      />
      <ImageUpload
        label="Favicon"
        value={form.favicon}
        onChange={set("favicon")}
        hint="Small icon, usually a .png or .svg square."
      />
      <TextField label="SEO Meta Title" value={form.metaTitle} onChange={set("metaTitle")} full />
      <TextField label="SEO Meta Description" value={form.metaDescription} onChange={set("metaDescription")} full />
      <ImageUpload
        label="OG Image"
        value={form.ogImage}
        onChange={set("ogImage")}
        hint="Shared image for social links (1200×630 recommended)."
      />
    </Section>
  );
}

function ThemeSettings({ settings }: { settings: Record<string, unknown> }) {
  const t = (settings.theme ?? {}) as Record<string, unknown>;
  const [form, setForm] = useState({
    primary: String(t.primary ?? ""),
    secondary: String(t.secondary ?? ""),
    accent: String(t.accent ?? ""),
    buttonColor: String(t.buttonColor ?? ""),
    buttonHover: String(t.buttonHover ?? ""),
    radius: Number(t.radius ?? 14),
    fontSans: String(t.fontSans ?? "Inter"),
    fontHeading: String(t.fontHeading ?? "Sora"),
    fontScale: Number(t.fontScale ?? 100),
    headingScale: Number(t.headingScale ?? 110),
  });
  const { pending, save } = useSave("theme");

  return (
    <Section title="Theme" icon={Brush} pending={pending} onSave={() => save(form)}>
      <TextField label="Primary color" value={form.primary} onChange={(v) => setForm({ ...form, primary: v })} />
      <TextField label="Secondary color" value={form.secondary} onChange={(v) => setForm({ ...form, secondary: v })} />
      <TextField label="Accent color" value={form.accent} onChange={(v) => setForm({ ...form, accent: v })} />
      <TextField label="Button color" value={form.buttonColor} onChange={(v) => setForm({ ...form, buttonColor: v })} />
      <TextField label="Button hover color" value={form.buttonHover} onChange={(v) => setForm({ ...form, buttonHover: v })} />
      <NumberField label="Radius (px)" value={form.radius} onChange={(v) => setForm({ ...form, radius: v })} />
      <TextField label="Sans font" value={form.fontSans} onChange={(v) => setForm({ ...form, fontSans: v })} />
      <TextField label="Heading font" value={form.fontHeading} onChange={(v) => setForm({ ...form, fontHeading: v })} />
      <NumberField label="Body font scale (%)" value={form.fontScale} onChange={(v) => setForm({ ...form, fontScale: v })} />
      <NumberField label="Heading font scale (%)" value={form.headingScale} onChange={(v) => setForm({ ...form, headingScale: v })} />
    </Section>
  );
}

function HeaderFooterSettings({ settings }: { settings: Record<string, unknown> }) {
  const header = (settings.header ?? {}) as Record<string, unknown>;
  const footer = (settings.footer ?? {}) as Record<string, unknown>;
  const [sticky, setSticky] = useState(Boolean(header.sticky ?? true));
  const [about, setAbout] = useState(String(footer.about ?? ""));
  const [copyright, setCopyright] = useState(String(footer.copyright ?? ""));
  const { pending: p1, save: s1 } = useSave("header");
  const { pending: p2, save: s2 } = useSave("footer");

  return (
    <>
      <Section title="Header" icon={Building2} pending={p1} onSave={() => s1({ sticky, announcementEnabled: true })}>
        <BoolField label="Sticky header" value={sticky} onChange={setSticky} full />
      </Section>
      <Section title="Footer" icon={Building2} pending={p2} onSave={() => s2({ about, copyright })}>
        <TextField label="About text" value={about} onChange={setAbout} full />
        <TextField label="Copyright" value={copyright} onChange={setCopyright} full />
      </Section>
    </>
  );
}

function ContactSettings({ settings }: { settings: Record<string, unknown> }) {
  const contact = (settings.contact ?? {}) as Record<string, unknown>;
  const social = (settings.social ?? {}) as Record<string, unknown>;
  const whatsapp = (settings.whatsapp ?? {}) as Record<string, unknown>;
  const [form, setForm] = useState({
    email: String(contact.email ?? ""),
    phone: String(contact.phone ?? ""),
    whatsapp: String(contact.whatsapp ?? ""),
    address: String(contact.address ?? ""),
    mapUrl: String(contact.mapUrl ?? ""),
    facebook: String(social.facebook ?? ""),
    instagram: String(social.instagram ?? ""),
    twitter: String(social.twitter ?? ""),
    tiktok: String(social.tiktok ?? ""),
    youtube: String(social.youtube ?? ""),
    waEnabled: Boolean(whatsapp.enabled ?? false),
    waNumber: String(whatsapp.number ?? ""),
    waMessage: String(whatsapp.message ?? ""),
  });
  const { pending: pendingContact, save: saveContact } = useSave("contact");
  const { pending: pendingSocial, save: saveSocial } = useSave("social");

  return (
    <Section
      title="Contact, Social & WhatsApp"
      icon={Mail}
      pending={pendingContact || pendingSocial}
      onSave={() => {
        saveContact({
          email: form.email,
          phone: form.phone,
          whatsapp: form.whatsapp,
          address: form.address,
          mapUrl: form.mapUrl,
        });
        saveSocial({ facebook: form.facebook, instagram: form.instagram, twitter: form.twitter, tiktok: form.tiktok, youtube: form.youtube });
      }}
    >
      <TextField label="Contact email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} />
      <TextField label="Contact phone" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} />
      <TextField label="WhatsApp number" value={form.whatsapp} onChange={(v) => setForm({ ...form, whatsapp: v })} />
      <TextField label="Address" value={form.address} onChange={(v) => setForm({ ...form, address: v })} full />
      <TextField label="Map embed URL" value={form.mapUrl} onChange={(v) => setForm({ ...form, mapUrl: v })} full />
      <TextField label="Facebook" value={form.facebook} onChange={(v) => setForm({ ...form, facebook: v })} />
      <TextField label="Instagram" value={form.instagram} onChange={(v) => setForm({ ...form, instagram: v })} />
      <TextField label="Twitter / X" value={form.twitter} onChange={(v) => setForm({ ...form, twitter: v })} />
      <TextField label="TikTok" value={form.tiktok} onChange={(v) => setForm({ ...form, tiktok: v })} />
      <TextField label="YouTube" value={form.youtube} onChange={(v) => setForm({ ...form, youtube: v })} />
      <BoolField label="Enable WhatsApp chat button" value={form.waEnabled} onChange={(v) => setForm({ ...form, waEnabled: v })} full />
      <TextField label="WhatsApp chat number" value={form.waNumber} onChange={(v) => setForm({ ...form, waNumber: v })} />
      <TextField label="WhatsApp default message" value={form.waMessage} onChange={(v) => setForm({ ...form, waMessage: v })} full />
    </Section>
  );
}

function ShippingSettings({ settings }: { settings: Record<string, unknown> }) {
  const shipping = (settings.shipping ?? {}) as Record<string, unknown>;
  const methods = (shipping.methods ?? []) as { name: string; price: number; eta: string }[];
  const [enabled, setEnabled] = useState(Boolean(shipping.enabled ?? true));
  const [freeAbove, setFreeAbove] = useState(Number(shipping.freeShippingAbove ?? 0));
  const [rows, setRows] = useState(methods);
  const { pending, save } = useSave("shipping");

  const saveAll = () => save({ enabled, methods: rows, freeShippingAbove: freeAbove });

  return (
    <Section title="Shipping" icon={Truck} pending={pending} onSave={saveAll}>
      <BoolField label="Enable shipping" value={enabled} onChange={setEnabled} full />
      <NumberField label="Free shipping above ($, 0 = off)" value={freeAbove} onChange={setFreeAbove} full />
      <div className="space-y-3 sm:col-span-2">
        <Label>Shipping methods</Label>
        {rows.map((m, i) => (
          <div key={i} className="grid gap-2 rounded-lg border p-3 sm:grid-cols-[1fr_120px_140px_36px]">
            <Input placeholder="Name" value={m.name} onChange={(e) => setRows(rows.map((r, j) => (j === i ? { ...r, name: e.target.value } : r)))} />
            <Input type="number" placeholder="Price" value={m.price} onChange={(e) => setRows(rows.map((r, j) => (j === i ? { ...r, price: Number(e.target.value) } : r)))} />
            <Input placeholder="ETA (3-5 days)" value={m.eta} onChange={(e) => setRows(rows.map((r, j) => (j === i ? { ...r, eta: e.target.value } : r)))} />
            <Button variant="ghost" size="icon" className="h-9 w-9 text-destructive" onClick={() => setRows(rows.filter((_, j) => j !== i))}><Trash2 className="h-4 w-4" /></Button>
          </div>
        ))}
        <Button variant="outline" size="sm" onClick={() => setRows([...rows, { name: "New method", price: 0, eta: "3-5 days" }])}>
          <Plus className="h-4 w-4" /> Add method
        </Button>
      </div>
    </Section>
  );
}

function MoneySettings({ settings }: { settings: Record<string, unknown> }) {
  const currency = (settings.currency ?? {}) as Record<string, unknown>;
  const taxes = (settings.taxes ?? {}) as Record<string, unknown>;
  const [code, setCode] = useState(String(currency.code ?? "USD"));
  const [symbol, setSymbol] = useState(String(currency.symbol ?? "$"));
  const [position, setPosition] = useState(String(currency.position ?? "before"));
  const [taxEnabled, setTaxEnabled] = useState(Boolean(taxes.enabled ?? true));
  const [taxRate, setTaxRate] = useState(Number(taxes.rate ?? 0));
  const [taxLabel, setTaxLabel] = useState(String(taxes.label ?? "VAT"));
  const { pending: p1, save: s1 } = useSave("currency");
  const { pending: p2, save: s2 } = useSave("taxes");

  return (
    <>
      <Section title="Currency" icon={CircleDollarSign} pending={p1} onSave={() => s1({ code, symbol, position })}>
        <TextField label="Currency code" value={code} onChange={setCode} />
        <TextField label="Symbol" value={symbol} onChange={setSymbol} />
        <div className="space-y-2">
          <Label>Position</Label>
          <div className="flex gap-2">
            {["before", "after"].map((p) => (
              <button
                key={p}
                onClick={() => setPosition(p)}
                className={cn("flex-1 rounded-lg border px-3 py-2 text-sm capitalize", position === p ? "border-primary bg-primary/10 text-primary" : "")}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      </Section>
      <Section title="Taxes" icon={BadgePercent} pending={p2} onSave={() => s2({ enabled: taxEnabled, rate: taxRate, label: taxLabel })}>
        <BoolField label="Enable taxes" value={taxEnabled} onChange={setTaxEnabled} full />
        <NumberField label="Tax rate (%)" value={taxRate} onChange={setTaxRate} />
        <TextField label="Tax label" value={taxLabel} onChange={setTaxLabel} />
      </Section>
    </>
  );
}

function PaymentSettings({ settings }: { settings: Record<string, unknown> }) {
  const payment = (settings.payment ?? {}) as Record<string, unknown>;
  const [cod, setCod] = useState(Boolean(payment.cod ?? true));
  const [stripe, setStripe] = useState(Boolean(payment.stripe ?? false));
  const [methods, setMethods] = useState<string[]>(Array.isArray(payment.methods) ? (payment.methods as string[]) : []);
  const { pending, save } = useSave("payment");

  return (
    <Section title="Payment" icon={CreditCard} pending={pending} onSave={() => save({ cod, stripe, methods })}>
      <BoolField
        label="Cash on delivery"
        value={cod}
        onChange={(v) => {
          setCod(v);
          setMethods(v ? [...new Set([...methods, "cod"])] : methods.filter((m) => m !== "cod"));
        }}
      />
      <BoolField
        label="Stripe"
        value={stripe}
        onChange={(v) => {
          setStripe(v);
          setMethods(v ? [...new Set([...methods, "stripe"])] : methods.filter((m) => m !== "stripe"));
        }}
      />
      <div className="sm:col-span-2 flex flex-wrap gap-2">
        {methods.map((m) => (
          <Badge key={m} variant="soft" className="capitalize">{m}</Badge>
        ))}
      </div>
    </Section>
  );
}

function MiscSettings({ settings }: { settings: Record<string, unknown> }) {
  const maintenance = (settings.maintenance ?? {}) as Record<string, unknown>;
  const store = (settings.store ?? {}) as Record<string, unknown>;
  const localization = (settings.localization ?? {}) as Record<string, unknown>;
  const [maintenanceOn, setMaintenanceOn] = useState(Boolean(maintenance.enabled ?? false));
  const [maintenanceMsg, setMaintenanceMsg] = useState(String(maintenance.message ?? "We'll be right back."));
  const [lowStock, setLowStock] = useState(Number(store.lowStockThreshold ?? 5));
  const [reviewsOn, setReviewsOn] = useState(Boolean(store.reviewsEnabled ?? true));
  const [autoApprove, setAutoApprove] = useState(Boolean(store.autoApproveReviews ?? false));
  const [defaultLocale, setDefaultLocale] = useState(String(localization.defaultLocale ?? "en"));
  const [locales, setLocales] = useState<string[]>((localization.locales as string[]) ?? ["en", "fr", "ar"]);
  const { pending: p1, save: s1 } = useSave("maintenance");
  const { pending: p2, save: s2 } = useSave("store");
  const { pending: p3, save: s3 } = useSave("localization");

  return (
    <>
      <Section title="Maintenance mode" icon={Wrench} pending={p1} onSave={() => s1({ enabled: maintenanceOn, message: maintenanceMsg })}>
        <BoolField label="Enable maintenance mode" value={maintenanceOn} onChange={setMaintenanceOn} full />
        <TextField label="Maintenance message" value={maintenanceMsg} onChange={setMaintenanceMsg} full />
      </Section>
      <Section title="Store options" icon={Store} pending={p2} onSave={() => s2({ lowStockThreshold: lowStock, reviewsEnabled: reviewsOn, autoApproveReviews: autoApprove })}>
        <NumberField label="Low stock threshold" value={lowStock} onChange={setLowStock} />
        <BoolField label="Enable reviews" value={reviewsOn} onChange={setReviewsOn} />
        <BoolField label="Auto-approve reviews" value={autoApprove} onChange={setAutoApprove} />
      </Section>
      <Section title="Languages" icon={Globe} pending={p3} onSave={() => s3({ locales, defaultLocale })}>
        <TextField label="Default locale" value={defaultLocale} onChange={setDefaultLocale} />
        <div className="space-y-2">
          <Label>Enabled locales</Label>
          <div className="flex flex-wrap gap-2">
            {locales.map((l) => (
              <Badge key={l} variant="soft">{l}</Badge>
            ))}
            <button
              onClick={() => setLocales([...locales, "en"])}
              className="flex h-6 w-6 items-center justify-center rounded-full border text-xs"
              title="Add locale"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>
        </div>
      </Section>
    </>
  );
}

function MenusSettings({ rows }: { rows: MenuRow[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [items, setItems] = useState<MenuRow[]>(rows.map((r) => ({ ...r })));
  const [draft, setDraft] = useState({ label: "", url: "", location: "header", icon: "" });

  const add = () => {
    if (!draft.label) return toast.error("Label is required");
    setItems([...items, { id: crypto.randomUUID(), label: draft.label, url: draft.url || "/", icon: draft.icon || null, location: draft.location, isActive: true, sortOrder: items.length, parentId: null }]);
    setDraft({ label: "", url: "", location: "header", icon: "" });
  };

  const save = () =>
    startTransition(async () => {
      const res = await saveMenuItems(items.filter((i) => i.label).map((i) => ({ id: i.id, label: i.label, url: i.url, location: i.location, sortOrder: i.sortOrder, icon: i.icon })));
      if (res.ok) {
        toast.success("Menus saved");
        router.refresh();
      } else toast.error("Failed to save menus");
    });

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle className="flex items-center gap-2 font-heading text-base font-bold">
          <Menu className="h-4 w-4 text-primary" /> Menus (header / footer / mobile)
        </CardTitle>
        <Button size="sm" onClick={save} disabled={pending}>
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save menus
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-2 sm:grid-cols-[1fr_1fr_120px_120px_auto]">
          <Input placeholder="Label (e.g. New Arrivals)" value={draft.label} onChange={(e) => setDraft({ ...draft, label: e.target.value })} />
          <Input placeholder="URL (/new-arrivals)" value={draft.url} onChange={(e) => setDraft({ ...draft, url: e.target.value })} />
          <Input placeholder="Icon name" value={draft.icon} onChange={(e) => setDraft({ ...draft, icon: e.target.value })} />
          <select value={draft.location} onChange={(e) => setDraft({ ...draft, location: e.target.value })} className="rounded-lg border bg-background px-2 py-2 text-sm">
            <option value="header">Header</option>
            <option value="footer">Footer</option>
            <option value="mobile">Mobile</option>
          </select>
          <Button size="icon" onClick={add} title="Add"><Plus className="h-4 w-4" /></Button>
        </div>
        <div className="divide-y rounded-lg border">
          {items.map((m, i) => (
            <div key={m.id} className="flex flex-wrap items-center gap-2 px-3 py-2">
              <input
                type="checkbox"
                checked={m.isActive}
                onChange={(e) => setItems(items.map((x, j) => (j === i ? { ...x, isActive: e.target.checked } : x)))}
                className="h-4 w-4"
                title="Active"
              />
              <Input value={m.label} onChange={(e) => setItems(items.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} className="h-8 flex-1" />
              <Input value={m.url} onChange={(e) => setItems(items.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)))} className="h-8 w-40" />
              <Badge variant="soft" className="w-20 justify-center capitalize">{m.location}</Badge>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => setItems(items.filter((_, j) => j !== i))}><Trash2 className="h-4 w-4" /></Button>
            </div>
          ))}
          {items.length === 0 && <p className="px-4 py-8 text-center text-sm text-muted-foreground">No menu items yet.</p>}
        </div>
      </CardContent>
    </Card>
  );
}

function AnnouncementsSettings({ rows }: { rows: AnnouncementRow[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [draft, setDraft] = useState({ text: "", link: "" });

  const add = () => {
    if (!draft.text) return toast.error("Text is required");
    startTransition(async () => {
      await createAnnouncement(draft.text, draft.link || null);
      setDraft({ text: "", link: "" });
      router.refresh();
    });
  };

  const toggle = (id: string, isActive: boolean) =>
    startTransition(async () => {
      await updateAnnouncement(id, { isActive: !isActive });
      router.refresh();
    });

  const del = (id: string) => {
    if (!confirm("Delete this announcement?")) return;
    startTransition(async () => {
      await deleteAnnouncement(id);
      router.refresh();
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-heading text-base font-bold">
          <Megaphone className="h-4 w-4 text-primary" /> Announcement Bar
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
          <Input placeholder="Announcement text" value={draft.text} onChange={(e) => setDraft({ ...draft, text: e.target.value })} />
          <Input placeholder="Link URL (optional)" value={draft.link} onChange={(e) => setDraft({ ...draft, link: e.target.value })} />
          <Button size="icon" onClick={add} disabled={pending} title="Add"><Plus className="h-4 w-4" /></Button>
        </div>
        <div className="divide-y rounded-lg border">
          {rows.map((a) => (
            <div key={a.id} className="flex items-center gap-3 px-4 py-3">
              <p className={cn("flex-1 text-sm", !a.isActive && "text-muted-foreground line-through")}>{a.text}</p>
              {a.link && <span className="flex items-center gap-1 text-xs text-muted-foreground"><Link2 className="h-3 w-3" /> {a.link}</span>}
              <Button variant="ghost" size="sm" onClick={() => toggle(a.id, a.isActive)}>{a.isActive ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}</Button>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => del(a.id)}><Trash2 className="h-4 w-4" /></Button>
            </div>
          ))}
          {rows.length === 0 && <p className="px-4 py-8 text-center text-sm text-muted-foreground">No announcements.</p>}
        </div>
      </CardContent>
    </Card>
  );
}

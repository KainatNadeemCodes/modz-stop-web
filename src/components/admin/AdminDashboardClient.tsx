"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  ImagePlus,
  KeyRound,
  LogOut,
  Save,
  Settings,
  Star,
  Trash2,
  Wrench,
} from "lucide-react";
import type {
  GalleryItemDTO,
  OpeningHourEntry,
  ParsedBusinessSettings,
  ParsedService,
  ReviewDTO,
} from "@/lib/types";

type TabId = "gallery" | "services" | "settings" | "reviews" | "security";

interface AdminDashboardClientProps {
  adminEmail: string;
  initialSettings: ParsedBusinessSettings;
  initialServices: ParsedService[];
  initialGallery: GalleryItemDTO[];
  initialReviews: ReviewDTO[];
}

export function AdminDashboardClient({
  adminEmail,
  initialSettings,
  initialServices,
  initialGallery,
  initialReviews,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>("gallery");
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // State
  const [gallery, setGallery] = useState<GalleryItemDTO[]>(initialGallery);
  const [services, setServices] = useState<ParsedService[]>(initialServices);
  const [settings, setSettings] = useState<ParsedBusinessSettings>(initialSettings);
  const [reviews, setReviews] = useState<ReviewDTO[]>(initialReviews);

  // Gallery upload form state
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [vehicleModel, setVehicleModel] = useState("");
  const [serviceSlug, setServiceSlug] = useState(
    initialServices[0]?.slug || "window-tinting-derby"
  );
  const [specBadge, setSpecBadge] = useState("");
  const [caption, setCaption] = useState("");
  const [featured, setFeatured] = useState(true);
  const [uploading, setUploading] = useState(false);

  // Review form state
  const [reviewAuthor, setReviewAuthor] = useState("");
  const [reviewVehicle, setReviewVehicle] = useState("");
  const [reviewServiceTag, setReviewServiceTag] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [savingReview, setSavingReview] = useState(false);

  // Settings & Password state
  const [savingSettings, setSavingSettings] = useState(false);
  const [savingServiceId, setSavingServiceId] = useState<string | null>(null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  const notify = (type: "success" | "error", text: string) => {
    setStatusMessage({ type, text });
    setTimeout(() => setStatusMessage(null), 5000);
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  /* -------------------- GALLERY HANDLERS -------------------- */
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] || null;
    setFile(selected);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(selected ? URL.createObjectURL(selected) : null);
  };

  const handleUploadPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      notify("error", "Please pick a photo from your device first.");
      return;
    }

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("title", title);
      fd.append("vehicleModel", vehicleModel);
      fd.append("serviceSlug", serviceSlug);
      fd.append("specBadge", specBadge);
      fd.append("caption", caption);
      fd.append("featured", String(featured));

      const res = await fetch("/api/admin/gallery", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        notify("error", data.error || "Upload failed.");
        return;
      }

      if (data.item) {
        setGallery((prev) => [data.item, ...prev]);
      }
      setFile(null);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
      setTitle("");
      setVehicleModel("");
      setSpecBadge("");
      setCaption("");
      notify("success", "Photo uploaded and published live to the website!");
      router.refresh();
    } catch {
      notify("error", "Network error while uploading photo.");
    } finally {
      setUploading(false);
    }
  };

  const handleToggleFeatured = async (item: GalleryItemDTO) => {
    const nextFeatured = !item.featured;
    const res = await fetch(`/api/admin/gallery/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ featured: nextFeatured }),
    });
    if (res.ok) {
      setGallery((prev) =>
        prev.map((g) =>
          g.id === item.id ? { ...g, featured: nextFeatured } : g
        )
      );
      notify("success", "Gallery item updated live.");
    }
  };

  const handleDeleteGalleryItem = async (id: string) => {
    if (!confirm("Delete this gallery photo permanently?")) return;
    const res = await fetch(`/api/admin/gallery/${id}`, { method: "DELETE" });
    if (res.ok) {
      setGallery((prev) => prev.filter((g) => g.id !== id));
      notify("success", "Photo removed from website.");
      router.refresh();
    } else {
      notify("error", "Failed to delete photo.");
    }
  };

  /* -------------------- SERVICE HANDLERS -------------------- */
  const handleSaveService = async (service: ParsedService) => {
    setSavingServiceId(service.id);
    try {
      const res = await fetch(`/api/admin/services/${service.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: service.title,
          summary: service.summary,
          description: service.description,
          startingPrice: service.startingPrice,
          turnaround: service.turnaround,
          active: service.active,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify("error", data.error || "Could not save service.");
        return;
      }
      notify("success", `${service.title} saved and published live.`);
      router.refresh();
    } finally {
      setSavingServiceId(null);
    }
  };

  /* -------------------- SETTINGS HANDLERS -------------------- */
  const updateHourRow = (
    idx: number,
    patch: Partial<OpeningHourEntry>
  ) => {
    setSettings((prev) => ({
      ...prev,
      openingHours: prev.openingHours.map((row, i) =>
        i === idx ? { ...row, ...patch } : row
      ),
    }));
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tagline: settings.tagline,
          description: settings.description,
          phoneDisplay: settings.phoneDisplay,
          phoneE164: settings.phoneE164,
          whatsappNumber: settings.whatsappNumber,
          email: settings.email || "",
          openDaysSummary: settings.openDaysSummary,
          openingHours: settings.openingHours,
          announcementText: settings.announcementText || "",
          announcementActive: settings.announcementActive,
          googleMapsUrl: settings.googleMapsUrl,
          googleReviewUrl: settings.googleReviewUrl || "",
          instagramUrl: settings.instagramUrl || "",
          tiktokUrl: settings.tiktokUrl || "",
          facebookUrl: settings.facebookUrl || "",
          linkedinUrl: settings.linkedinUrl || "",
          youtubeUrl: settings.youtubeUrl || "",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify("error", data.error || "Could not update settings.");
        return;
      }
      if (data.settings) setSettings(data.settings);
      notify("success", "Business info, hours & links published live!");
      router.refresh();
    } finally {
      setSavingSettings(false);
    }
  };

  /* -------------------- REVIEW HANDLERS -------------------- */
  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingReview(true);
    try {
      const res = await fetch("/api/admin/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName: reviewAuthor,
          vehicle: reviewVehicle || null,
          serviceTag: reviewServiceTag || null,
          rating: reviewRating,
          comment: reviewComment,
          featured: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify("error", data.error || "Failed to add review.");
        return;
      }
      setReviews((prev) => [
        {
          id: data.id,
          authorName: reviewAuthor,
          vehicle: reviewVehicle || null,
          serviceTag: reviewServiceTag || null,
          rating: reviewRating,
          comment: reviewComment,
          featured: true,
        },
        ...prev,
      ]);
      setReviewAuthor("");
      setReviewVehicle("");
      setReviewServiceTag("");
      setReviewRating(5);
      setReviewComment("");
      notify("success", "Review published live on the website!");
      router.refresh();
    } finally {
      setSavingReview(false);
    }
  };

  const handleDeleteReview = async (id: string) => {
    if (!confirm("Delete this customer review?")) return;
    const res = await fetch(`/api/admin/reviews/${id}`, { method: "DELETE" });
    if (res.ok) {
      setReviews((prev) => prev.filter((r) => r.id !== id));
      notify("success", "Review deleted.");
      router.refresh();
    }
  };

  /* -------------------- PASSWORD HANDLER -------------------- */
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPassword(true);
    try {
      const res = await fetch("/api/admin/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify("error", data.error || "Password update failed.");
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      notify("success", "Admin password updated successfully.");
    } finally {
      setSavingPassword(false);
    }
  };

  const tabs: Array<{ id: TabId; label: string; icon: React.ReactNode }> = [
    { id: "gallery", label: `Gallery (${gallery.length})`, icon: <ImagePlus className="h-4 w-4" /> },
    { id: "services", label: `Services (${services.length})`, icon: <Wrench className="h-4 w-4" /> },
    { id: "settings", label: "Hours & Info", icon: <Settings className="h-4 w-4" /> },
    { id: "reviews", label: `Reviews (${reviews.length})`, icon: <Star className="h-4 w-4" /> },
    { id: "security", label: "Security", icon: <KeyRound className="h-4 w-4" /> },
  ];

  return (
    <div className="min-h-screen bg-obsidian pb-16 studio-grid">
      {/* Top Admin Bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-obsidian/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div>
            <p className="font-display text-base font-bold tracking-[0.14em] text-white">
              MODZ STOP LTD · OWNER PORTAL
            </p>
            <p className="font-mono text-[11px] text-slate-400">
              Signed in as {adminEmail}
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-sky-400/50 hover:text-sky-200"
            >
              View Live Site
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full border border-red-500/30 bg-red-500/10 px-3.5 py-2 text-xs font-medium text-red-200 transition hover:bg-red-500/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
        {/* Status Toast */}
        {statusMessage ? (
          <div
            className={`mb-6 flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-sm ${
              statusMessage.type === "success"
                ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-200"
                : "border-red-500/40 bg-red-500/10 text-red-200"
            }`}
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {statusMessage.text}
          </div>
        ) : null}

        {/* Mobile-Friendly Horizontal Tab Pills */}
        <div className="flex flex-wrap gap-2 border-b border-white/10 pb-5">
          {tabs.map((tab) => {
            const active = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition ${
                  active
                    ? "border-sky-400 bg-sky-400 text-slate-950"
                    : "border-white/10 bg-white/5 text-slate-300 hover:border-white/25 hover:text-white"
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* ==================== TAB 1: GALLERY MANAGER ==================== */}
        {activeTab === "gallery" ? (
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            {/* Upload New Car Photo Form */}
            <form
              onSubmit={handleUploadPhoto}
              className="studio-glass h-fit rounded-3xl p-6 lg:col-span-5"
            >
              <h2 className="font-display text-xl font-bold text-white">
                Upload New Car Photo
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Upload straight from your phone or laptop (JPG, PNG, WebP, AVIF up to 10 MB). Publishes instantly to the Gallery &amp; matching Service page.
              </p>

              <div className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300">
                    Vehicle Photo *
                  </label>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    onChange={handleFileChange}
                    className="mt-1.5 block w-full cursor-pointer rounded-xl border border-dashed border-sky-400/40 bg-black/40 px-3 py-3 text-xs text-slate-300 file:mr-3 file:rounded-full file:border-0 file:bg-sky-400 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-slate-950"
                  />
                  {previewUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={previewUrl}
                      alt="Upload preview"
                      className="mt-3 aspect-[16/10] w-full rounded-xl border border-white/10 object-cover"
                    />
                  ) : null}
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300">
                    Photo Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Rear 5% Limo Tint & Gloss Roof"
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-sky-400"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-300">
                      Vehicle Make &amp; Model *
                    </label>
                    <input
                      type="text"
                      required
                      value={vehicleModel}
                      onChange={(e) => setVehicleModel(e.target.value)}
                      placeholder="e.g. Audi RS3"
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-sky-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300">
                      Spec Badge (Optional)
                    </label>
                    <input
                      type="text"
                      value={specBadge}
                      onChange={(e) => setSpecBadge(e.target.value)}
                      placeholder="e.g. 20% Dark Smoke"
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-sky-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300">
                    Service Category
                  </label>
                  <select
                    value={serviceSlug}
                    onChange={(e) => setServiceSlug(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white outline-none focus:border-sky-400"
                  >
                    {services.map((s) => (
                      <option key={s.id} value={s.slug} className="bg-slate-950">
                        {s.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300">
                    Short Caption (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    placeholder="Details about the film, wrap finish, or custom work..."
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-sky-400"
                  />
                </div>

                <label className="flex items-center gap-2.5 text-xs text-slate-300">
                  <input
                    type="checkbox"
                    checked={featured}
                    onChange={(e) => setFeatured(e.target.checked)}
                    className="h-4 w-4 accent-sky-400"
                  />
                  Feature on Homepage Showcase
                </label>

                <button
                  type="submit"
                  disabled={uploading}
                  className="cyan-ring inline-flex w-full items-center justify-center gap-2 rounded-full bg-sky-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-300 disabled:opacity-60"
                >
                  <ImagePlus className="h-4 w-4" />
                  {uploading ? "Uploading..." : "Publish Photo to Website"}
                </button>
              </div>
            </form>

            {/* Existing Photos List */}
            <div className="space-y-4 lg:col-span-7">
              <h2 className="font-display text-xl font-bold text-white">
                Published Gallery Photos ({gallery.length})
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {gallery.map((item) => (
                  <div
                    key={item.id}
                    className="studio-glass overflow-hidden rounded-2xl"
                  >
                    <div className="aspect-[16/10] w-full bg-black">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.imageUrl}
                        alt={item.altText}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="p-4">
                      <p className="font-mono text-[11px] text-sky-400">
                        {item.vehicleModel}
                        {item.specBadge ? ` · ${item.specBadge}` : ""}
                      </p>
                      <h3 className="mt-1 font-display text-sm font-semibold text-white">
                        {item.title}
                      </h3>
                      <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/10 pt-3">
                        <button
                          type="button"
                          onClick={() => handleToggleFeatured(item)}
                          className={`rounded-full px-3 py-1 font-mono text-[11px] transition ${
                            item.featured
                              ? "bg-sky-400/20 text-sky-300"
                              : "bg-white/5 text-slate-400"
                          }`}
                        >
                          {item.featured ? "★ Featured" : "Standard"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteGalleryItem(item.id)}
                          className="inline-flex items-center gap-1 rounded-full border border-red-500/30 bg-red-500/10 px-3 py-1 text-xs text-red-200 hover:bg-red-500/20"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : null}

        {/* ==================== TAB 2: SERVICES MANAGER ==================== */}
        {activeTab === "services" ? (
          <div className="mt-8 space-y-5">
            {services.map((service) => (
              <div key={service.id} className="studio-glass rounded-3xl p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="font-mono text-[11px] text-sky-400">
                      /services/{service.slug}
                    </span>
                    <h3 className="font-display text-lg font-bold text-white">
                      {service.title}
                    </h3>
                  </div>
                  <label className="flex items-center gap-2 text-xs text-slate-300">
                    <input
                      type="checkbox"
                      checked={service.active}
                      onChange={(e) =>
                        setServices((prev) =>
                          prev.map((s) =>
                            s.id === service.id
                              ? { ...s, active: e.target.checked }
                              : s
                          )
                        )
                      }
                      className="h-4 w-4 accent-sky-400"
                    />
                    Visible on Website
                  </label>
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs text-slate-400">
                      Starting Price Label
                    </label>
                    <input
                      type="text"
                      value={service.startingPrice || ""}
                      onChange={(e) =>
                        setServices((prev) =>
                          prev.map((s) =>
                            s.id === service.id
                              ? { ...s, startingPrice: e.target.value }
                              : s
                          )
                        )
                      }
                      className="mt-1 w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm text-white outline-none focus:border-sky-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400">
                      Typical Turnaround
                    </label>
                    <input
                      type="text"
                      value={service.turnaround || ""}
                      onChange={(e) =>
                        setServices((prev) =>
                          prev.map((s) =>
                            s.id === service.id
                              ? { ...s, turnaround: e.target.value }
                              : s
                          )
                        )
                      }
                      className="mt-1 w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm text-white outline-none focus:border-sky-400"
                    />
                  </div>
                </div>

                <div className="mt-4">
                  <label className="block text-xs text-slate-400">
                    Short Summary (Home Card)
                  </label>
                  <textarea
                    rows={2}
                    value={service.summary}
                    onChange={(e) =>
                      setServices((prev) =>
                        prev.map((s) =>
                          s.id === service.id
                            ? { ...s, summary: e.target.value }
                            : s
                        )
                      )
                    }
                    className="mt-1 w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm text-white outline-none focus:border-sky-400"
                  />
                </div>

                <div className="mt-4 flex justify-end">
                  <button
                    type="button"
                    disabled={savingServiceId === service.id}
                    onClick={() => handleSaveService(service)}
                    className="inline-flex items-center gap-2 rounded-full bg-sky-400 px-5 py-2 text-xs font-semibold text-slate-950 transition hover:bg-sky-300 disabled:opacity-60"
                  >
                    <Save className="h-3.5 w-3.5" />
                    {savingServiceId === service.id
                      ? "Saving..."
                      : "Save Service"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : null}

        {/* ==================== TAB 3: BUSINESS INFO, HOURS & SOCIALS ==================== */}
        {activeTab === "settings" ? (
          <form
            onSubmit={handleSaveSettings}
            className="studio-glass mt-8 space-y-6 rounded-3xl p-6 sm:p-8"
          >
            <div>
              <h2 className="font-display text-xl font-bold text-white">
                Business Info, Opening Hours &amp; Social Profiles
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Core legal name ({settings.businessName}) and Derby address ({settings.fullAddress}) stay locked for Google Business Profile consistency. Update hours, WhatsApp, banner offers, and social links anytime.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs text-slate-300">
                  Phone Number (Display)
                </label>
                <input
                  type="text"
                  value={settings.phoneDisplay}
                  onChange={(e) =>
                    setSettings({ ...settings, phoneDisplay: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white outline-none focus:border-sky-400"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300">
                  WhatsApp Number (Country code, no +)
                </label>
                <input
                  type="text"
                  value={settings.whatsappNumber}
                  onChange={(e) =>
                    setSettings({ ...settings, whatsappNumber: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 font-mono text-sm text-white outline-none focus:border-sky-400"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs text-slate-300">
                  Opening Hours Summary Badge
                </label>
                <input
                  type="text"
                  value={settings.openDaysSummary}
                  onChange={(e) =>
                    setSettings({ ...settings, openDaysSummary: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white outline-none focus:border-sky-400"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300">
                  Top Announcement Banner Text
                </label>
                <input
                  type="text"
                  value={settings.announcementText || ""}
                  onChange={(e) =>
                    setSettings({ ...settings, announcementText: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white outline-none focus:border-sky-400"
                />
                <label className="mt-2 flex items-center gap-2 text-xs text-slate-300">
                  <input
                    type="checkbox"
                    checked={settings.announcementActive}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        announcementActive: e.target.checked,
                      })
                    }
                    className="h-4 w-4 accent-sky-400"
                  />
                  Show Top Announcement Banner
                </label>
              </div>
            </div>

            {/* Daily Opening Hours */}
            <div className="border-t border-white/10 pt-5">
              <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-sky-400">
                Daily Schedule (Synced to Google JSON-LD Schema)
              </h3>
              <div className="mt-3 space-y-2.5">
                {settings.openingHours.map((row, idx) => (
                  <div
                    key={row.day}
                    className="grid grid-cols-12 items-center gap-2 rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-xs"
                  >
                    <span className="col-span-4 font-medium text-white sm:col-span-3">
                      {row.day}
                    </span>
                    <input
                      type="text"
                      value={row.open}
                      disabled={row.closed}
                      onChange={(e) => updateHourRow(idx, { open: e.target.value })}
                      className="col-span-3 rounded-lg border border-white/10 bg-black/60 px-2 py-1 font-mono text-white disabled:opacity-40"
                    />
                    <input
                      type="text"
                      value={row.close}
                      disabled={row.closed}
                      onChange={(e) => updateHourRow(idx, { close: e.target.value })}
                      className="col-span-3 rounded-lg border border-white/10 bg-black/60 px-2 py-1 font-mono text-white disabled:opacity-40"
                    />
                    <label className="col-span-2 flex items-center justify-end gap-1.5 text-[11px] text-slate-300 sm:col-span-3">
                      <input
                        type="checkbox"
                        checked={row.closed}
                        onChange={(e) =>
                          updateHourRow(idx, { closed: e.target.checked })
                        }
                        className="accent-sky-400"
                      />
                      Closed
                    </label>
                  </div>
                ))}
              </div>
            </div>

            {/* Social Links (also populates JSON-LD sameAs for SEO!) */}
            <div className="border-t border-white/10 pt-5">
              <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-sky-400">
                Social Profiles (Boosts Google Entity SEO)
              </h3>
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                {(
                  [
                    ["instagramUrl", "Instagram URL"],
                    ["tiktokUrl", "TikTok URL"],
                    ["facebookUrl", "Facebook URL"],
                    ["linkedinUrl", "LinkedIn Company Page URL"],
                    ["youtubeUrl", "YouTube URL"],
                    ["googleReviewUrl", "Google Review Link"],
                  ] as const
                ).map(([field, label]) => (
                  <div key={field}>
                    <label className="block text-xs text-slate-300">{label}</label>
                    <input
                      type="url"
                      value={settings[field] || ""}
                      onChange={(e) =>
                        setSettings({ ...settings, [field]: e.target.value })
                      }
                      placeholder="https://..."
                      className="mt-1 w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2 text-sm text-white placeholder:text-slate-600 outline-none focus:border-sky-400"
                    />
                  </div>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={savingSettings}
              className="cyan-ring inline-flex items-center gap-2 rounded-full bg-sky-400 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-300 disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {savingSettings ? "Saving..." : "Save & Publish Business Info"}
            </button>
          </form>
        ) : null}

        {/* ==================== TAB 4: REVIEWS MANAGER ==================== */}
        {activeTab === "reviews" ? (
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleAddReview}
              className="studio-glass h-fit space-y-4 rounded-3xl p-6 lg:col-span-5"
            >
              <h2 className="font-display text-xl font-bold text-white">
                Add Customer Review
              </h2>
              <div>
                <label className="block text-xs text-slate-300">
                  Customer Name *
                </label>
                <input
                  type="text"
                  required
                  value={reviewAuthor}
                  onChange={(e) => setReviewAuthor(e.target.value)}
                  placeholder="e.g. Bilal A."
                  className="mt-1 w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white outline-none focus:border-sky-400"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs text-slate-300">Vehicle</label>
                  <input
                    type="text"
                    value={reviewVehicle}
                    onChange={(e) => setReviewVehicle(e.target.value)}
                    placeholder="e.g. VW Golf R"
                    className="mt-1 w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white outline-none focus:border-sky-400"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300">Service</label>
                  <input
                    type="text"
                    value={reviewServiceTag}
                    onChange={(e) => setReviewServiceTag(e.target.value)}
                    placeholder="e.g. Window Tinting"
                    className="mt-1 w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white outline-none focus:border-sky-400"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs text-slate-300">
                  Star Rating (1–5)
                </label>
                <select
                  value={reviewRating}
                  onChange={(e) => setReviewRating(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white outline-none focus:border-sky-400"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n} className="bg-slate-950">
                      {"★".repeat(n)} ({n} / 5)
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-300">
                  Review Comment *
                </label>
                <textarea
                  rows={3}
                  required
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white outline-none focus:border-sky-400"
                />
              </div>
              <button
                type="submit"
                disabled={savingReview}
                className="cyan-ring inline-flex w-full items-center justify-center gap-2 rounded-full bg-sky-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-300 disabled:opacity-60"
              >
                <Star className="h-4 w-4" />
                {savingReview ? "Publishing..." : "Publish Review"}
              </button>
            </form>

            <div className="space-y-4 lg:col-span-7">
              <h2 className="font-display text-xl font-bold text-white">
                Published Reviews ({reviews.length})
              </h2>
              {reviews.map((r) => (
                <div key={r.id} className="studio-glass rounded-2xl p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-xs text-sky-300">
                        {"★".repeat(r.rating)}
                      </p>
                      <p className="mt-1 font-semibold text-white">
                        {r.authorName}
                      </p>
                      <p className="font-mono text-[11px] text-slate-400">
                        {[r.vehicle, r.serviceTag].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteReview(r.id)}
                      className="rounded-full border border-red-500/30 bg-red-500/10 p-2 text-red-200 hover:bg-red-500/20"
                      aria-label="Delete review"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="mt-3 text-sm text-slate-300">{r.comment}</p>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {/* ==================== TAB 5: SECURITY ==================== */}
        {activeTab === "security" ? (
          <form
            onSubmit={handleChangePassword}
            className="studio-glass mt-8 max-w-md space-y-4 rounded-3xl p-6 sm:p-8"
          >
            <h2 className="font-display text-xl font-bold text-white">
              Change Owner Password
            </h2>
            <div>
              <label className="block text-xs text-slate-300">
                Current Password
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white outline-none focus:border-sky-400"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300">
                New Password (min 8 characters)
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white outline-none focus:border-sky-400"
              />
            </div>
            <button
              type="submit"
              disabled={savingPassword}
              className="cyan-ring inline-flex w-full items-center justify-center gap-2 rounded-full bg-sky-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-300 disabled:opacity-60"
            >
              <KeyRound className="h-4 w-4" />
              {savingPassword ? "Updating..." : "Update Password"}
            </button>
          </form>
        ) : null}
      </main>
    </div>
  );
}

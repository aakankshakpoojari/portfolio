"use client";

import { useState } from "react";
import type { Profile } from "@portfolio/db";
import { adminFetch } from "@/lib/admin-api";
import { ImageUploadField } from "./ImageUploadField";
import { Save } from "lucide-react";

interface ProfileEditorProps {
  profile: Profile | null;
  section: "hero" | "about";
  onSaved: (updated: Profile) => void;
  onNotify: (type: "success" | "error", msg: string) => void;
}

export function ProfileEditor({
  profile,
  section,
  onSaved,
  onNotify,
}: ProfileEditorProps) {
  const [form, setForm] = useState({
    name: profile?.name || "Aakanksha K Poojari",
    headline: profile?.headline || "Full Stack Developer",
    bio:
      profile?.bio ||
      "Building the frontend you see\nand the backend you don't.",
    location: profile?.location || "",
    email: profile?.email || "",
    profileImageUrl: profile?.profileImageUrl?.trim() || "",
    resumeUrl: profile?.resumeUrl?.trim() || "",
    aboutHeading: profile?.aboutHeading || "About Aakanksha",
    aboutShortBio:
      profile?.aboutShortBio ||
      "Computer Science undergraduate skilled in DSA and full-stack development, experienced in building RESTful APIs, scalable applications, and database-driven systems using Java, Python, JavaScript, React, Node.js, and PostgreSQL.",
    aboutExpandedHeading:
      profile?.aboutExpandedHeading || "Hey, I'm Aakanksha.",
    aboutBio1:
      profile?.aboutBio1 ||
      "I’m a Computer Science undergraduate with a strong foundation in DSA and full-stack development, experienced in building RESTful APIs, scalable applications, and database-driven systems using Java, Python, JavaScript, React, Node.js, and PostgreSQL.",
    aboutBio2:
      profile?.aboutBio2 ||
      "I love turning complex computational challenges into elegant, efficient, and resilient software. When I'm not coding or participating in hackathons, you can find me exploring new web frameworks, practicing algorithmic problem solving, or experimenting with creative design interactions.",
    aboutImageUrl: profile?.aboutImageUrl?.trim() || "",
  });

  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await adminFetch<Profile>("/profile", {
        method: "PUT",
        body: JSON.stringify(form),
      });
      onSaved(updated);
      onNotify(
        "success",
        section === "hero"
          ? "Hero & profile details saved."
          : "About section text saved."
      );
    } catch (err: unknown) {
      onNotify(
        "error",
        err instanceof Error ? err.message : "Failed to save profile."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {section === "hero" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-emerald-300/80 mb-1.5">
              Display Name *
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#03140b] border border-emerald-500/25 text-white text-sm focus:outline-none focus:border-emerald-400"
            />
          </div>

          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-emerald-300/80 mb-1.5">
              Headline / Role *
            </label>
            <input
              type="text"
              required
              value={form.headline}
              onChange={(e) => setForm({ ...form, headline: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#03140b] border border-emerald-500/25 text-white text-sm focus:outline-none focus:border-emerald-400"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-mono uppercase tracking-wider text-emerald-300/80 mb-1.5">
              Hero Description / Tagline
            </label>
            <textarea
              rows={3}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#03140b] border border-emerald-500/25 text-white text-sm focus:outline-none focus:border-emerald-400"
            />
          </div>

          <div className="md:col-span-2">
            <ImageUploadField
              label="Profile Image"
              value={form.profileImageUrl}
              onChange={(url) => setForm({ ...form, profileImageUrl: url })}
              folder="profile"
              onError={(msg) => onNotify("error", msg)}
            />
          </div>

          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-emerald-300/80 mb-1.5">
              Contact Email
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#03140b] border border-emerald-500/25 text-white text-sm focus:outline-none focus:border-emerald-400"
            />
          </div>

          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-emerald-300/80 mb-1.5">
              Location
            </label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#03140b] border border-emerald-500/25 text-white text-sm focus:outline-none focus:border-emerald-400"
            />
          </div>

          <div className="md:col-span-2">
            <ImageUploadField
              label="Resume PDF / URL"
              value={form.resumeUrl}
              onChange={(url) => setForm({ ...form, resumeUrl: url })}
              folder="resume"
              accept=".pdf,application/pdf"
              isDocument
              onError={(msg) => onNotify("error", msg)}
            />
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-emerald-300/80 mb-1.5">
              Compact Section Heading
            </label>
            <input
              type="text"
              value={form.aboutHeading}
              onChange={(e) =>
                setForm({ ...form, aboutHeading: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#03140b] border border-emerald-500/25 text-white text-sm focus:outline-none focus:border-emerald-400"
            />
          </div>

          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-emerald-300/80 mb-1.5">
              Short Bio (Preview View)
            </label>
            <textarea
              rows={3}
              value={form.aboutShortBio}
              onChange={(e) =>
                setForm({ ...form, aboutShortBio: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#03140b] border border-emerald-500/25 text-white text-sm focus:outline-none focus:border-emerald-400"
            />
          </div>

          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-emerald-300/80 mb-1.5">
              Expanded Section Heading
            </label>
            <input
              type="text"
              value={form.aboutExpandedHeading}
              onChange={(e) =>
                setForm({ ...form, aboutExpandedHeading: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#03140b] border border-emerald-500/25 text-white text-sm focus:outline-none focus:border-emerald-400"
            />
          </div>

          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-emerald-300/80 mb-1.5">
              Expanded Bio — Paragraph 1
            </label>
            <textarea
              rows={4}
              value={form.aboutBio1}
              onChange={(e) => setForm({ ...form, aboutBio1: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#03140b] border border-emerald-500/25 text-white text-sm focus:outline-none focus:border-emerald-400"
            />
          </div>

          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-emerald-300/80 mb-1.5">
              Expanded Bio — Paragraph 2
            </label>
            <textarea
              rows={4}
              value={form.aboutBio2}
              onChange={(e) => setForm({ ...form, aboutBio2: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#03140b] border border-emerald-500/25 text-white text-sm focus:outline-none focus:border-emerald-400"
            />
          </div>

          <div>
            <ImageUploadField
              label="About Section Image (independent from Hero)"
              value={form.aboutImageUrl}
              onChange={(url) => setForm({ ...form, aboutImageUrl: url })}
              folder="profile"
              onError={(msg) => onNotify("error", msg)}
            />
          </div>
        </div>
      )}

      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-[#03140b] font-bold text-sm flex items-center gap-2 transition-colors cursor-pointer"
        >
          <Save className="w-4 h-4" />
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </form>
  );
}

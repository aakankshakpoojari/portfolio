"use client";

import { useState } from "react";
import Link from "next/link";
import type {
  Profile,
  Education,
  Experience,
  Project,
  Skill,
  Achievement,
  Hackathon,
  SocialLink,
} from "@portfolio/db";
import { createClient } from "@/lib/supabase/client";
import { ProfileEditor } from "./ProfileEditor";
import { SectionCrudEditor } from "./SectionCrudEditor";
import {
  User,
  FileText,
  GraduationCap,
  FolderGit2,
  Cpu,
  Trophy,
  Share2,
  LogOut,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

export interface PortfolioDataBundle {
  profile: Profile | null;
  education: Education[];
  experience: Experience[];
  projects: Project[];
  skills: Skill[];
  achievements: Achievement[];
  hackathons: Hackathon[];
  socialLinks: SocialLink[];
}

type TabKey =
  | "hero"
  | "about"
  | "edu-exp"
  | "projects"
  | "skills"
  | "achievements"
  | "socials";

interface AdminDashboardProps {
  initialData: PortfolioDataBundle;
  userEmail: string;
  onSignedOut: () => void;
}

const TABS: { key: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: "hero", label: "Hero & Profile", icon: User },
  { key: "about", label: "About Text", icon: FileText },
  { key: "edu-exp", label: "Education & Experience", icon: GraduationCap },
  { key: "projects", label: "Projects", icon: FolderGit2 },
  { key: "skills", label: "Skills", icon: Cpu },
  { key: "achievements", label: "Achievements & Hackathons", icon: Trophy },
  { key: "socials", label: "Social Links", icon: Share2 },
];

export function AdminDashboard({
  initialData,
  userEmail,
  onSignedOut,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<TabKey>("hero");
  const [data, setData] = useState<PortfolioDataBundle>(initialData);
  const [toast, setToast] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  const notify = (type: "success" | "error", msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4000);
  };

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    onSignedOut();
  };

  return (
    <div className="min-h-screen w-full bg-[#03140b] text-[#e5f1e8] flex flex-col">
      {/* Top Header */}
      <header className="border-b border-emerald-500/20 bg-[#051b10]/90 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-lg font-extrabold text-white tracking-tight">
              Aakanksha Studio
            </span>
            <span className="hidden sm:inline-block text-xs font-mono px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/25 text-emerald-300">
              {userEmail}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              target="_blank"
              className="px-3.5 py-1.5 rounded-xl border border-emerald-500/25 text-emerald-200 hover:bg-emerald-500/15 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              View Live Site
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="px-3.5 py-1.5 rounded-xl border border-white/15 text-white/80 hover:text-white hover:bg-white/10 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50">
          <div
            className={`px-4 py-3 rounded-xl shadow-2xl border flex items-center gap-2.5 text-sm font-medium ${
              toast.type === "success"
                ? "bg-[#072917] border-emerald-400/40 text-emerald-200"
                : "bg-[#2b0c0c] border-red-400/40 text-red-200"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            )}
            <span>{toast.msg}</span>
          </div>
        </div>
      )}

      {/* Main Layout */}
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-8 py-8 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3">
          <nav className="flex lg:flex-col gap-1.5 overflow-x-auto pb-2 lg:pb-0">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all shrink-0 text-left cursor-pointer ${
                    active
                      ? "bg-emerald-500 text-[#03140b] font-bold shadow-md"
                      : "text-emerald-100/75 hover:text-white hover:bg-emerald-500/10"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Active Editor Panel */}
        <main className="lg:col-span-9">
          <div className="rounded-2xl border border-emerald-500/20 bg-[#072013] p-6 sm:p-8 shadow-xl">
            {activeTab === "hero" && (
              <div>
                <h2 className="text-xl font-bold text-white mb-1">
                  Hero &amp; Identity
                </h2>
                <p className="text-xs font-mono text-emerald-300/70 mb-6">
                  Controls your landing page name, headline, tagline, profile image, and resume.
                </p>
                <ProfileEditor
                  profile={data.profile}
                  section="hero"
                  onSaved={(updated) => setData((d) => ({ ...d, profile: updated }))}
                  onNotify={notify}
                />
              </div>
            )}

            {activeTab === "about" && (
              <div>
                <h2 className="text-xl font-bold text-white mb-1">
                  About Section Copy
                </h2>
                <p className="text-xs font-mono text-emerald-300/70 mb-6">
                  Edit every heading and bio paragraph shown in both compact and expanded About views.
                </p>
                <ProfileEditor
                  profile={data.profile}
                  section="about"
                  onSaved={(updated) => setData((d) => ({ ...d, profile: updated }))}
                  onNotify={notify}
                />
              </div>
            )}

            {activeTab === "edu-exp" && (
              <div className="space-y-10">
                <SectionCrudEditor<Experience>
                  title="Experience"
                  endpoint="/experience"
                  items={data.experience}
                  defaultValues={{
                    company: "",
                    role: "",
                    location: "",
                    startDate: "",
                    endDate: "",
                    isCurrent: false,
                    description: "",
                    displayOrder: 0,
                  }}
                  fields={[
                    { key: "company", label: "Company", type: "text", required: true },
                    { key: "role", label: "Role", type: "text", required: true },
                    { key: "startDate", label: "Start Date", type: "text", required: true, placeholder: "e.g. 2024" },
                    { key: "endDate", label: "End Date", type: "text", placeholder: "e.g. Present or 2025" },
                    { key: "location", label: "Location", type: "text", placeholder: "e.g. Mangalore, India" },
                    { key: "displayOrder", label: "Display Order", type: "number" },
                    { key: "isCurrent", label: "Currently working here", type: "boolean" },
                    { key: "description", label: "Description", type: "textarea" },
                  ]}
                  getTitle={(item) => `${item.company} — ${item.role}`}
                  getSubtitle={(item) =>
                    `${item.startDate} – ${item.isCurrent ? "Present" : item.endDate || ""}`
                  }
                  onChange={(experience) => setData((d) => ({ ...d, experience }))}
                  onNotify={notify}
                />

                <div className="border-t border-emerald-500/20 pt-8">
                  <SectionCrudEditor<Education>
                    title="Education"
                    endpoint="/education"
                    items={data.education}
                    defaultValues={{
                      institution: "",
                      degree: "",
                      field: "",
                      startDate: "",
                      endDate: "",
                      description: "",
                      displayOrder: 0,
                    }}
                    fields={[
                      { key: "institution", label: "Institution", type: "text", required: true },
                      { key: "degree", label: "Degree", type: "text", required: true },
                      { key: "field", label: "Field / CGPA", type: "text", placeholder: "e.g. CGPA: 8.8 / 10" },
                      { key: "displayOrder", label: "Display Order", type: "number" },
                      { key: "startDate", label: "Start Year", type: "text", required: true, placeholder: "e.g. 2022" },
                      { key: "endDate", label: "End Year", type: "text", placeholder: "e.g. 2026" },
                      { key: "description", label: "Description", type: "textarea" },
                    ]}
                    getTitle={(item) => item.institution}
                    getSubtitle={(item) => `${item.degree} (${item.startDate} – ${item.endDate || ""})`}
                    onChange={(education) => setData((d) => ({ ...d, education }))}
                    onNotify={notify}
                  />
                </div>
              </div>
            )}

            {activeTab === "projects" && (
              <SectionCrudEditor<Project>
                title="Projects"
                endpoint="/projects"
                items={data.projects}
                defaultValues={{
                  title: "",
                  slug: "",
                  shortDescription: "",
                  description: "",
                  imageUrl: "",
                  githubUrl: "",
                  liveUrl: "",
                  scope: "",
                  contributors: "",
                  year: new Date().getFullYear(),
                  featured: true,
                  displayOrder: 0,
                }}
                fields={[
                  { key: "title", label: "Project Title", type: "text", required: true },
                  { key: "slug", label: "URL Slug (auto if blank)", type: "text", placeholder: "e.g. powerxchange" },
                  { key: "year", label: "Year", type: "number" },
                  { key: "displayOrder", label: "Display Order", type: "number" },
                  { key: "scope", label: "Scope / Tags", type: "text", fullWidth: true },
                  { key: "contributors", label: "Contributors / Credits", type: "text", fullWidth: true },
                  { key: "imageUrl", label: "Project Cover Image", type: "image", folder: "projects" },
                  { key: "githubUrl", label: "GitHub URL", type: "text" },
                  { key: "liveUrl", label: "Live URL", type: "text" },
                  { key: "featured", label: "Featured Project", type: "boolean" },
                  { key: "shortDescription", label: "Short Description", type: "textarea" },
                  { key: "description", label: "Full Description", type: "textarea" },
                ]}
                getTitle={(item) => item.title}
                getSubtitle={(item) => `/${item.slug} · ${item.year || ""}`}
                onChange={(projects) => setData((d) => ({ ...d, projects }))}
                onNotify={notify}
              />
            )}

            {activeTab === "skills" && (
              <SectionCrudEditor<Skill>
                title="Skills"
                endpoint="/skills"
                items={data.skills}
                defaultValues={{
                  name: "",
                  category: "Frontend",
                  icon: "",
                  displayOrder: 0,
                }}
                fields={[
                  { key: "name", label: "Skill Name", type: "text", required: true },
                  { key: "category", label: "Category", type: "text", required: true, placeholder: "Frontend, Backend, Languages, Databases, Tools" },
                  { key: "displayOrder", label: "Display Order", type: "number" },
                  { key: "icon", label: "Skill Icon Image", type: "image", folder: "skills" },
                ]}
                getTitle={(item) => item.name}
                getSubtitle={(item) => item.category}
                onChange={(skills) => setData((d) => ({ ...d, skills }))}
                onNotify={notify}
              />
            )}

            {activeTab === "achievements" && (
              <div className="space-y-10">
                <SectionCrudEditor<Achievement>
                  title="Achievements"
                  endpoint="/achievements"
                  items={data.achievements}
                  defaultValues={{
                    title: "",
                    date: "",
                    url: "",
                    description: "",
                    displayOrder: 0,
                  }}
                  fields={[
                    { key: "title", label: "Title", type: "text", required: true },
                    { key: "date", label: "Date / Year", type: "text", placeholder: "e.g. Mar 2026" },
                    { key: "url", label: "Credential / Link URL", type: "text" },
                    { key: "displayOrder", label: "Display Order", type: "number" },
                    { key: "description", label: "Description", type: "textarea" },
                  ]}
                  getTitle={(item) => item.title}
                  getSubtitle={(item) => item.date || "Achievement"}
                  onChange={(achievements) => setData((d) => ({ ...d, achievements }))}
                  onNotify={notify}
                />

                <div className="border-t border-emerald-500/20 pt-8">
                  <SectionCrudEditor<Hackathon>
                    title="Hackathons"
                    endpoint="/hackathons"
                    items={data.hackathons}
                    defaultValues={{
                      name: "",
                      event: "",
                      projectName: "",
                      result: "",
                      date: "",
                      url: "",
                      description: "",
                      displayOrder: 0,
                    }}
                    fields={[
                      { key: "name", label: "Hackathon Name", type: "text", required: true },
                      { key: "event", label: "Organizer / Event", type: "text" },
                      { key: "projectName", label: "Project Built", type: "text" },
                      { key: "result", label: "Result / Award", type: "text", placeholder: "e.g. 1st Place, Finalist" },
                      { key: "date", label: "Date", type: "text" },
                      { key: "displayOrder", label: "Display Order", type: "number" },
                      { key: "url", label: "Project / Event URL", type: "text", fullWidth: true },
                      { key: "description", label: "Description", type: "textarea" },
                    ]}
                    getTitle={(item) => item.name}
                    getSubtitle={(item) =>
                      [item.result, item.projectName, item.date].filter(Boolean).join(" · ")
                    }
                    onChange={(hackathons) => setData((d) => ({ ...d, hackathons }))}
                    onNotify={notify}
                  />
                </div>
              </div>
            )}

            {activeTab === "socials" && (
              <SectionCrudEditor<SocialLink>
                title="Social Links"
                endpoint="/social-links"
                items={data.socialLinks}
                defaultValues={{
                  platform: "",
                  url: "",
                  displayOrder: 0,
                }}
                fields={[
                  { key: "platform", label: "Platform Name", type: "text", required: true, placeholder: "e.g. LinkedIn, GitHub" },
                  { key: "displayOrder", label: "Display Order", type: "number" },
                  { key: "url", label: "Profile URL", type: "text", required: true, fullWidth: true, placeholder: "https://..." },
                ]}
                getTitle={(item) => item.platform}
                getSubtitle={(item) => item.url}
                onChange={(socialLinks) => setData((d) => ({ ...d, socialLinks }))}
                onNotify={notify}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

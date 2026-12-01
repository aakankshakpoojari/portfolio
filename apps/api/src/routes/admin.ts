import { Hono } from "hono";
import { z } from "zod";
import {
  db,
  profile,
  education,
  experience,
  projects,
  skills,
  achievements,
  hackathons,
  socialLinks,
  asc,
  desc,
  eq,
} from "@portfolio/db";
import { requireAdmin } from "../middleware/auth.js";

const admin = new Hono();

// All admin routes require verified Supabase JWT belonging to ADMIN_EMAIL
admin.use("*", requireAdmin);

const cleanOptionalUrl = (val?: string | null) => {
  if (!val) return null;
  const trimmed = val.trim();
  return trimmed.length > 0 ? trimmed : null;
};

const toSlug = (text: string) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || `project-${Date.now()}`;

// ---------------------------------------------------------------------------
// Dashboard bootstrap & identity
// ---------------------------------------------------------------------------
admin.get("/me", (c) => {
  const user = c.get("adminUser" as never) as { id: string; email?: string };
  return c.json({ id: user.id, email: user.email });
});

admin.get("/portfolio", async (c) => {
  const [
    profileRows,
    educationRows,
    experienceRows,
    projectRows,
    skillRows,
    achievementRows,
    hackathonRows,
    socialLinkRows,
  ] = await Promise.all([
    db.select().from(profile).limit(1),
    db
      .select()
      .from(education)
      .orderBy(asc(education.displayOrder), asc(education.startDate)),
    db
      .select()
      .from(experience)
      .orderBy(asc(experience.displayOrder), asc(experience.startDate)),
    db
      .select()
      .from(projects)
      .orderBy(asc(projects.displayOrder), desc(projects.createdAt)),
    db.select().from(skills).orderBy(asc(skills.displayOrder)),
    db.select().from(achievements).orderBy(asc(achievements.displayOrder)),
    db.select().from(hackathons).orderBy(asc(hackathons.displayOrder)),
    db.select().from(socialLinks).orderBy(asc(socialLinks.displayOrder)),
  ]);

  return c.json({
    profile: profileRows[0] || null,
    education: educationRows,
    experience: experienceRows,
    projects: projectRows,
    skills: skillRows,
    achievements: achievementRows,
    hackathons: hackathonRows,
    socialLinks: socialLinkRows,
  });
});

// ---------------------------------------------------------------------------
// Profile (Hero & About)
// ---------------------------------------------------------------------------
const profileSchema = z.object({
  name: z.string().min(1, "Name is required").max(255),
  headline: z.string().min(1, "Headline is required"),
  bio: z.string().nullable().optional(),
  location: z.string().max(255).nullable().optional(),
  profileImageUrl: z.string().nullable().optional(),
  resumeUrl: z.string().nullable().optional(),
  email: z.string().max(255).nullable().optional(),
  aboutHeading: z.string().max(255).nullable().optional(),
  aboutShortBio: z.string().nullable().optional(),
  aboutExpandedHeading: z.string().max(255).nullable().optional(),
  aboutBio1: z.string().nullable().optional(),
  aboutBio2: z.string().nullable().optional(),
  aboutImageUrl: z.string().nullable().optional(),
});

admin.put("/profile", async (c) => {
  const body = await c.req.json();
  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.flatten() }, 400);
  }

  const data = {
    ...parsed.data,
    profileImageUrl: cleanOptionalUrl(parsed.data.profileImageUrl),
    aboutImageUrl: cleanOptionalUrl(parsed.data.aboutImageUrl),
    resumeUrl: cleanOptionalUrl(parsed.data.resumeUrl),
    email: cleanOptionalUrl(parsed.data.email),
    location: cleanOptionalUrl(parsed.data.location),
  };

  const existing = await db.select().from(profile).limit(1);
  if (existing.length > 0) {
    const [updated] = await db
      .update(profile)
      .set(data)
      .where(eq(profile.id, existing[0].id))
      .returning();
    return c.json(updated);
  }

  const [created] = await db.insert(profile).values(data).returning();
  return c.json(created, 201);
});

// ---------------------------------------------------------------------------
// Education
// ---------------------------------------------------------------------------
const educationSchema = z.object({
  institution: z.string().min(1).max(255),
  degree: z.string().min(1).max(255),
  field: z.string().max(255).nullable().optional(),
  description: z.string().nullable().optional(),
  startDate: z.string().min(1).max(50),
  endDate: z.string().max(50).nullable().optional(),
  displayOrder: z.coerce.number().int().default(0),
});

admin.post("/education", async (c) => {
  const parsed = educationSchema.safeParse(await c.req.json());
  if (!parsed.success) return c.json({ error: parsed.error.flatten() }, 400);
  const [created] = await db.insert(education).values(parsed.data).returning();
  return c.json(created, 201);
});

admin.put("/education/:id", async (c) => {
  const id = c.req.param("id");
  const parsed = educationSchema.safeParse(await c.req.json());
  if (!parsed.success) return c.json({ error: parsed.error.flatten() }, 400);
  const [updated] = await db
    .update(education)
    .set(parsed.data)
    .where(eq(education.id, id))
    .returning();
  if (!updated) return c.json({ error: "Not found" }, 404);
  return c.json(updated);
});

admin.delete("/education/:id", async (c) => {
  const id = c.req.param("id");
  const [deleted] = await db
    .delete(education)
    .where(eq(education.id, id))
    .returning();
  if (!deleted) return c.json({ error: "Not found" }, 404);
  return c.json({ deleted: true, id });
});

// ---------------------------------------------------------------------------
// Experience
// ---------------------------------------------------------------------------
const experienceSchema = z.object({
  company: z.string().min(1).max(255),
  role: z.string().min(1).max(255),
  description: z.string().nullable().optional(),
  startDate: z.string().min(1).max(50),
  endDate: z.string().max(50).nullable().optional(),
  isCurrent: z.boolean().default(false),
  location: z.string().max(255).nullable().optional(),
  displayOrder: z.coerce.number().int().default(0),
});

admin.post("/experience", async (c) => {
  const parsed = experienceSchema.safeParse(await c.req.json());
  if (!parsed.success) return c.json({ error: parsed.error.flatten() }, 400);
  const [created] = await db.insert(experience).values(parsed.data).returning();
  return c.json(created, 201);
});

admin.put("/experience/:id", async (c) => {
  const id = c.req.param("id");
  const parsed = experienceSchema.safeParse(await c.req.json());
  if (!parsed.success) return c.json({ error: parsed.error.flatten() }, 400);
  const [updated] = await db
    .update(experience)
    .set(parsed.data)
    .where(eq(experience.id, id))
    .returning();
  if (!updated) return c.json({ error: "Not found" }, 404);
  return c.json(updated);
});

admin.delete("/experience/:id", async (c) => {
  const id = c.req.param("id");
  const [deleted] = await db
    .delete(experience)
    .where(eq(experience.id, id))
    .returning();
  if (!deleted) return c.json({ error: "Not found" }, 404);
  return c.json({ deleted: true, id });
});

// ---------------------------------------------------------------------------
// Projects
// ---------------------------------------------------------------------------
const projectSchema = z.object({
  title: z.string().min(1).max(255),
  slug: z.string().max(255).optional(),
  shortDescription: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  imageUrl: z.string().nullable().optional(),
  githubUrl: z.string().nullable().optional(),
  liveUrl: z.string().nullable().optional(),
  scope: z.string().nullable().optional(),
  contributors: z.string().nullable().optional(),
  year: z.coerce.number().int().nullable().optional(),
  featured: z.boolean().default(false),
  displayOrder: z.coerce.number().int().default(0),
});

admin.post("/projects", async (c) => {
  const parsed = projectSchema.safeParse(await c.req.json());
  if (!parsed.success) return c.json({ error: parsed.error.flatten() }, 400);
  const slug =
    parsed.data.slug && parsed.data.slug.trim().length > 0
      ? toSlug(parsed.data.slug)
      : toSlug(parsed.data.title);

  try {
    const [created] = await db
      .insert(projects)
      .values({
        ...parsed.data,
        slug,
        imageUrl: cleanOptionalUrl(parsed.data.imageUrl),
        githubUrl: cleanOptionalUrl(parsed.data.githubUrl),
        liveUrl: cleanOptionalUrl(parsed.data.liveUrl),
      })
      .returning();
    return c.json(created, 201);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to create project";
    return c.json({ error: msg }, 400);
  }
});

admin.put("/projects/:id", async (c) => {
  const id = c.req.param("id");
  const parsed = projectSchema.safeParse(await c.req.json());
  if (!parsed.success) return c.json({ error: parsed.error.flatten() }, 400);
  const slug =
    parsed.data.slug && parsed.data.slug.trim().length > 0
      ? toSlug(parsed.data.slug)
      : toSlug(parsed.data.title);

  try {
    const [updated] = await db
      .update(projects)
      .set({
        ...parsed.data,
        slug,
        imageUrl: cleanOptionalUrl(parsed.data.imageUrl),
        githubUrl: cleanOptionalUrl(parsed.data.githubUrl),
        liveUrl: cleanOptionalUrl(parsed.data.liveUrl),
      })
      .where(eq(projects.id, id))
      .returning();
    if (!updated) return c.json({ error: "Not found" }, 404);
    return c.json(updated);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to update project";
    return c.json({ error: msg }, 400);
  }
});

admin.delete("/projects/:id", async (c) => {
  const id = c.req.param("id");
  const [deleted] = await db
    .delete(projects)
    .where(eq(projects.id, id))
    .returning();
  if (!deleted) return c.json({ error: "Not found" }, 404);
  return c.json({ deleted: true, id });
});

// ---------------------------------------------------------------------------
// Skills
// ---------------------------------------------------------------------------
const skillSchema = z.object({
  name: z.string().min(1).max(100),
  category: z.string().min(1).max(100),
  icon: z.string().nullable().optional(),
  displayOrder: z.coerce.number().int().default(0),
});

admin.post("/skills", async (c) => {
  const parsed = skillSchema.safeParse(await c.req.json());
  if (!parsed.success) return c.json({ error: parsed.error.flatten() }, 400);
  const [created] = await db
    .insert(skills)
    .values({ ...parsed.data, icon: cleanOptionalUrl(parsed.data.icon) })
    .returning();
  return c.json(created, 201);
});

admin.put("/skills/:id", async (c) => {
  const id = c.req.param("id");
  const parsed = skillSchema.safeParse(await c.req.json());
  if (!parsed.success) return c.json({ error: parsed.error.flatten() }, 400);
  const [updated] = await db
    .update(skills)
    .set({ ...parsed.data, icon: cleanOptionalUrl(parsed.data.icon) })
    .where(eq(skills.id, id))
    .returning();
  if (!updated) return c.json({ error: "Not found" }, 404);
  return c.json(updated);
});

admin.delete("/skills/:id", async (c) => {
  const id = c.req.param("id");
  const [deleted] = await db
    .delete(skills)
    .where(eq(skills.id, id))
    .returning();
  if (!deleted) return c.json({ error: "Not found" }, 404);
  return c.json({ deleted: true, id });
});

// ---------------------------------------------------------------------------
// Achievements
// ---------------------------------------------------------------------------
const achievementSchema = z.object({
  title: z.string().min(1).max(255),
  description: z.string().nullable().optional(),
  date: z.string().max(50).nullable().optional(),
  url: z.string().nullable().optional(),
  displayOrder: z.coerce.number().int().default(0),
});

admin.post("/achievements", async (c) => {
  const parsed = achievementSchema.safeParse(await c.req.json());
  if (!parsed.success) return c.json({ error: parsed.error.flatten() }, 400);
  const [created] = await db
    .insert(achievements)
    .values({ ...parsed.data, url: cleanOptionalUrl(parsed.data.url) })
    .returning();
  return c.json(created, 201);
});

admin.put("/achievements/:id", async (c) => {
  const id = c.req.param("id");
  const parsed = achievementSchema.safeParse(await c.req.json());
  if (!parsed.success) return c.json({ error: parsed.error.flatten() }, 400);
  const [updated] = await db
    .update(achievements)
    .set({ ...parsed.data, url: cleanOptionalUrl(parsed.data.url) })
    .where(eq(achievements.id, id))
    .returning();
  if (!updated) return c.json({ error: "Not found" }, 404);
  return c.json(updated);
});

admin.delete("/achievements/:id", async (c) => {
  const id = c.req.param("id");
  const [deleted] = await db
    .delete(achievements)
    .where(eq(achievements.id, id))
    .returning();
  if (!deleted) return c.json({ error: "Not found" }, 404);
  return c.json({ deleted: true, id });
});

// ---------------------------------------------------------------------------
// Hackathons
// ---------------------------------------------------------------------------
const hackathonSchema = z.object({
  name: z.string().min(1).max(255),
  event: z.string().max(255).nullable().optional(),
  projectName: z.string().max(255).nullable().optional(),
  description: z.string().nullable().optional(),
  result: z.string().max(255).nullable().optional(),
  date: z.string().max(50).nullable().optional(),
  url: z.string().nullable().optional(),
  displayOrder: z.coerce.number().int().default(0),
});

admin.post("/hackathons", async (c) => {
  const parsed = hackathonSchema.safeParse(await c.req.json());
  if (!parsed.success) return c.json({ error: parsed.error.flatten() }, 400);
  const [created] = await db
    .insert(hackathons)
    .values({ ...parsed.data, url: cleanOptionalUrl(parsed.data.url) })
    .returning();
  return c.json(created, 201);
});

admin.put("/hackathons/:id", async (c) => {
  const id = c.req.param("id");
  const parsed = hackathonSchema.safeParse(await c.req.json());
  if (!parsed.success) return c.json({ error: parsed.error.flatten() }, 400);
  const [updated] = await db
    .update(hackathons)
    .set({ ...parsed.data, url: cleanOptionalUrl(parsed.data.url) })
    .where(eq(hackathons.id, id))
    .returning();
  if (!updated) return c.json({ error: "Not found" }, 404);
  return c.json(updated);
});

admin.delete("/hackathons/:id", async (c) => {
  const id = c.req.param("id");
  const [deleted] = await db
    .delete(hackathons)
    .where(eq(hackathons.id, id))
    .returning();
  if (!deleted) return c.json({ error: "Not found" }, 404);
  return c.json({ deleted: true, id });
});

// ---------------------------------------------------------------------------
// Social Links
// ---------------------------------------------------------------------------
const socialLinkSchema = z.object({
  platform: z.string().min(1).max(100),
  url: z.string().min(1),
  displayOrder: z.coerce.number().int().default(0),
});

admin.post("/social-links", async (c) => {
  const parsed = socialLinkSchema.safeParse(await c.req.json());
  if (!parsed.success) return c.json({ error: parsed.error.flatten() }, 400);
  const [created] = await db
    .insert(socialLinks)
    .values({ ...parsed.data, url: parsed.data.url.trim() })
    .returning();
  return c.json(created, 201);
});

admin.put("/social-links/:id", async (c) => {
  const id = c.req.param("id");
  const parsed = socialLinkSchema.safeParse(await c.req.json());
  if (!parsed.success) return c.json({ error: parsed.error.flatten() }, 400);
  const [updated] = await db
    .update(socialLinks)
    .set({ ...parsed.data, url: parsed.data.url.trim() })
    .where(eq(socialLinks.id, id))
    .returning();
  if (!updated) return c.json({ error: "Not found" }, 404);
  return c.json(updated);
});

admin.delete("/social-links/:id", async (c) => {
  const id = c.req.param("id");
  const [deleted] = await db
    .delete(socialLinks)
    .where(eq(socialLinks.id, id))
    .returning();
  if (!deleted) return c.json({ error: "Not found" }, 404);
  return c.json({ deleted: true, id });
});

export default admin;

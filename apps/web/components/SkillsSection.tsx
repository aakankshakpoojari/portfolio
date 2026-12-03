"use client";

import React, { useMemo } from "react";
import type { Skill } from "@portfolio/db";
import FolderFloat, { type FolderFloatItemObject } from "@/components/ui/FolderFloat";

interface SkillsSectionProps {
  skills?: Skill[];
}

function getSkillBrandIcon(name: string): string | undefined {
  const normalized = name.toLowerCase().replace(/[\s\.\-_]/g, "");

  if (normalized.includes("html")) return "/skills/html5.png";
  if (normalized.includes("css")) return "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg";
  if (normalized.includes("javascript") || normalized === "js") return "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg";
  if (normalized.includes("typescript") || normalized === "ts") return "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg";
  if (normalized.includes("react")) return "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg";
  if (normalized.includes("next")) return "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nextjs/nextjs-original.svg";
  if (normalized.includes("node")) return "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg";
  if (normalized.includes("express")) return "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/express/express-original.svg";
  if (normalized.includes("python")) return "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg";
  if (normalized.includes("java") && !normalized.includes("script")) return "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/java/java-original.svg";
  if (normalized.includes("cplusplus") || normalized === "cpp") return "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/cplusplus/cplusplus-original.svg";
  if (normalized === "c") return "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/c/c-original.svg";
  if (normalized.includes("postgres")) return "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg";
  if (normalized.includes("mongo")) return "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mongodb/mongodb-original.svg";
  if (normalized.includes("supabase")) return "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/supabase/supabase-original.svg";
  if (normalized.includes("firebase")) return "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/firebase/firebase-plain.svg";
  if (normalized === "git") return "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original.svg";
  if (normalized.includes("github")) return "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/github/github-original.svg";
  if (normalized.includes("linux")) return "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/linux/linux-original.svg";
  if (normalized.includes("docker")) return "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/docker/docker-original.svg";
  if (normalized.includes("sql")) return "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mysql/mysql-original.svg";

  return undefined;
}

export function SkillsSection({ skills }: SkillsSectionProps) {
  // Filter to only skills that have a logo, and group them into folders by category
  const folderGroups = useMemo(() => {
    if (!skills || skills.length === 0) return [];

    const map = new Map<string, FolderFloatItemObject[]>();

    for (const skill of skills) {
      const iconUrl =
        skill.icon && skill.icon.trim().length > 0
          ? skill.icon.trim()
          : getSkillBrandIcon(skill.name);

      // Skip any skill that does not have a logo
      if (!iconUrl) continue;

      const category = skill.category?.trim() || "Tech Stack";
      const list = map.get(category) || [];
      list.push({
        id: skill.id,
        label: skill.name,
        subtitle: category,
        imageUrl: iconUrl,
      });
      map.set(category, list);
    }

    return Array.from(map.entries()).map(([category, items]) => ({
      category,
      items,
    }));
  }, [skills]);

  return (
    <section
      id="skills"
      className="w-full min-h-[75vh] py-20 sm:py-28 px-6 sm:px-10 bg-striped-pattern-dark text-[#e5f1e8] relative z-20 flex flex-col justify-center overflow-visible"
    >
      <div className="w-full max-w-7xl mx-auto flex flex-col items-center">
        {/* Section Heading */}
        <div className="text-center mb-12 sm:mb-16 select-none">
          <span className="text-xs sm:text-sm font-mono tracking-widest uppercase text-emerald-400/80 mb-2.5 block">
            Technical Stack
          </span>
          <h2 className="hero-name-font text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-white">
            Skills &amp; Technologies
          </h2>
          <p className="mt-3 text-xs sm:text-sm text-emerald-100/60 font-mono tracking-wider">
            Hover over a folder to reveal the tech logos inside
          </p>
        </div>

        {/* FolderFloat Grid */}
        <div className="w-full flex flex-wrap items-end justify-center gap-x-10 gap-y-14 sm:gap-x-14 sm:gap-y-16 pt-4 pb-8">
          {folderGroups.map((group) => (
            <FolderFloat
              key={group.category}
              items={group.items}
              label={group.category}
              sublabel={`${group.items.length} ${group.items.length === 1 ? "skill" : "skills"}`}
              trigger="hover"
              closeOnSelect
              physics
              drift={0.5}
              folderColor="#143d24"
              frontColor="#1d5633"
              paperColor="#f2f8f4"
              itemColor="#ffffff"
              itemTextColor="#032306"
              labelColor="#f5f5f5"
              width={210}
              height={152}
              radius={14}
              spread={185}
              lift={26}
              tilt={8}
              flapAngle={34}
              restAngle={16}
              openDuration={520}
              stagger={45}
              bounce={0.3}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default SkillsSection;

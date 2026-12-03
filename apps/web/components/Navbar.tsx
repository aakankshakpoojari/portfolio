"use client";

import Link from "next/link";
import { useState } from "react";
import PillNav, { type PillNavItem } from "@/components/ui/PillNav";

interface NavbarProps {
  name?: string;
  role?: string;
}

const NAV_ITEMS: PillNavItem[] = [
  { label: "About me", href: "/#about" },
  { label: "Projects", href: "/#projects" },
  { label: "Skills", href: "/#skills" },
  { label: "Achievements", href: "/#achievements" },
  { label: "Socials", href: "/#socials" },
];

export function Navbar({ name = "Aak", role = "Full Stack Developer" }: NavbarProps) {
  const [activeHref, setActiveHref] = useState<string>("/#about");

  return (
    <header className="w-full max-w-7xl mx-auto px-6 sm:px-10 pt-6 pb-4 flex items-center justify-between gap-4 relative z-40">
      {/* Brand & Role */}
      <div className="flex items-center gap-5 lg:gap-10 min-w-0 shrink-0">
        <Link
          href="/"
          className="text-2xl sm:text-3xl font-bold tracking-tight text-[#021a0d] hover:text-[#0b4224] transition-colors shrink-0"
        >
          {name}
        </Link>
        <span className="hidden lg:inline-block text-base text-[#163e27] font-medium tracking-wide whitespace-nowrap truncate">
          {role}
        </span>
      </div>

      {/* PillNav Navigation */}
      <div className="flex-1 flex justify-end min-w-0">
        <PillNav
          items={NAV_ITEMS}
          activeHref={activeHref}
          onItemClick={(item) => {
            if (item.href) setActiveHref(item.href);
          }}
          linkComponent={Link}
          theme="light"
          layout="split"
          size="md"
          surface="glass"
          itemStyle="plain"
          hoverEffect="glide"
          indicator="pill"
          highlightColor="#032306"
          highlightTextColor="#ffffff"
          textColor="#032306"
          barColor="rgba(232, 244, 236, 0.78)"
          bounce={0.3}
          stretch={0.5}
          intro={true}
          collapse="auto"
          ariaLabel="Main Navigation"
        />
      </div>
    </header>
  );
}

"use client";

import type { SocialLink } from "@portfolio/db";

interface SocialsSectionProps {
  socialLinks: SocialLink[];
  email?: string | null;
  location?: string | null;
}

export function SocialsSection({
  socialLinks = [],
  email,
  location,
}: SocialsSectionProps) {
  return (
    <section
      id="socials"
      className="w-full py-16 sm:py-24 px-6 sm:px-10 relative z-10"
    >
      <div className="w-full max-w-7xl mx-auto">
        <div className="w-full border-t border-[#032306]/20 mb-10" />

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div>
            <span className="text-xs sm:text-sm font-mono tracking-widest uppercase text-[#185c34] mb-2 block font-bold">
              / Let&apos;s Connect
            </span>
            <h2 className="hero-name-font text-4xl sm:text-5xl font-extrabold text-[#032306] tracking-tight">
              Get in Touch
            </h2>
            <div className="mt-4 flex flex-wrap items-center gap-4 text-sm font-mono text-[#0c311c]/80">
              {email && (
                <a
                  href={`mailto:${email}`}
                  className="font-semibold text-[#032306] hover:text-[#185c34] underline underline-offset-4"
                >
                  {email}
                </a>
              )}
              {location && <span>· {location}</span>}
            </div>
          </div>

          {socialLinks.length > 0 && (
            <div className="flex flex-wrap gap-3">
              {socialLinks.map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 rounded-full border border-[#032306]/25 bg-white/75 hover:bg-[#032306] text-[#032306] hover:text-white font-mono text-xs sm:text-sm font-bold uppercase tracking-wider transition-all shadow-sm"
                >
                  {link.platform} ↗
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

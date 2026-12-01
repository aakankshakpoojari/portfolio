"use client";

import type { Achievement, Hackathon } from "@portfolio/db";

interface AchievementsSectionProps {
  achievements: Achievement[];
  hackathons: Hackathon[];
}

export function AchievementsSection({
  achievements = [],
  hackathons = [],
}: AchievementsSectionProps) {
  return (
    <section
      id="achievements"
      className="w-full py-20 sm:py-28 px-6 sm:px-10 relative z-10"
    >
      <div className="w-full max-w-7xl mx-auto">
        <div className="w-full border-t border-[#032306]/20 mb-10" />

        <div className="mb-12">
          <span className="text-xs sm:text-sm font-mono tracking-widest uppercase text-[#185c34] mb-2 block font-bold">
            / Milestones &amp; Competitions
          </span>
          <h2 className="hero-name-font text-4xl sm:text-5xl md:text-6xl font-extrabold text-[#032306] tracking-tight">
            Achievements &amp; Hackathons
          </h2>
        </div>

        {achievements.length === 0 && hackathons.length === 0 ? (
          <div className="border border-[#032306]/15 bg-white/60 backdrop-blur-sm rounded-2xl p-8 text-center text-[#0c311c]/70 font-mono text-sm">
            No achievements or hackathons added yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14">
            {/* Achievements Column */}
            <div className="flex flex-col space-y-4">
              <div className="border-b-2 border-[#032306] pb-2">
                <h3 className="text-xs sm:text-sm font-mono uppercase tracking-widest text-[#032306] font-bold">
                  / ACHIEVEMENTS
                </h3>
              </div>
              {achievements.length === 0 ? (
                <p className="text-sm text-[#0c311c]/60 font-mono py-4">
                  No achievements added yet.
                </p>
              ) : (
                <div className="space-y-4">
                  {achievements.map((item) => (
                    <div
                      key={item.id}
                      className="p-5 rounded-2xl bg-white/75 border border-[#032306]/15 shadow-sm hover:shadow-md transition-all"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <h4 className="text-lg sm:text-xl font-bold text-[#032306]">
                          {item.title}
                        </h4>
                        {item.date && (
                          <span className="text-xs font-mono font-semibold text-[#185c34] bg-[#daf0dd] px-2.5 py-1 rounded-full shrink-0">
                            {item.date}
                          </span>
                        )}
                      </div>
                      {item.description && (
                        <p className="mt-2 text-sm sm:text-base text-[#0c311c]/85 leading-relaxed">
                          {item.description}
                        </p>
                      )}
                      {item.url && (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-block mt-3 text-xs font-mono font-bold uppercase tracking-wider text-[#032306] hover:text-[#185c34] hover:underline underline-offset-4"
                        >
                          VIEW CREDENTIAL ↗
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Hackathons Column */}
            <div className="flex flex-col space-y-4">
              <div className="border-b-2 border-[#032306] pb-2">
                <h3 className="text-xs sm:text-sm font-mono uppercase tracking-widest text-[#032306] font-bold">
                  / HACKATHONS
                </h3>
              </div>
              {hackathons.length === 0 ? (
                <p className="text-sm text-[#0c311c]/60 font-mono py-4">
                  No hackathons added yet.
                </p>
              ) : (
                <div className="space-y-4">
                  {hackathons.map((item) => (
                    <div
                      key={item.id}
                      className="p-5 rounded-2xl bg-white/75 border border-[#032306]/15 shadow-sm hover:shadow-md transition-all"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h4 className="text-lg sm:text-xl font-bold text-[#032306]">
                            {item.name}
                          </h4>
                          {item.event && (
                            <p className="text-xs font-mono uppercase tracking-wider text-[#26633f] mt-0.5">
                              {item.event}
                            </p>
                          )}
                        </div>
                        {item.result && (
                          <span className="text-xs font-mono font-bold text-white bg-[#032306] px-3 py-1 rounded-full shrink-0">
                            {item.result}
                          </span>
                        )}
                      </div>
                      {item.projectName && (
                        <p className="mt-2 text-sm font-semibold text-[#154a2a]">
                          Project: {item.projectName}
                        </p>
                      )}
                      {item.description && (
                        <p className="mt-2 text-sm sm:text-base text-[#0c311c]/85 leading-relaxed">
                          {item.description}
                        </p>
                      )}
                      <div className="mt-3 flex items-center justify-between text-xs font-mono text-[#26633f]">
                        {item.date && <span>{item.date}</span>}
                        {item.url && (
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-bold uppercase tracking-wider text-[#032306] hover:text-[#185c34] hover:underline underline-offset-4"
                          >
                            VIEW PROJECT ↗
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

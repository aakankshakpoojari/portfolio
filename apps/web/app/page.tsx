import {
  getProfile,
  getEducation,
  getExperience,
  getProjects,
  getSkills,
  getAchievements,
  getHackathons,
  getSocialLinks,
} from "@/lib/data";
import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { AboutSection } from "@/components/AboutSection";
import { LoadingScreen } from "@/components/LoadingScreen";
import { SideCreepers } from "@/components/SideCreepers";
import { ProjectsSection } from "@/components/ProjectsSection";
import { SkillsSection } from "@/components/SkillsSection";
import { AchievementsSection } from "@/components/AchievementsSection";
import { SocialsSection } from "@/components/SocialsSection";

export const revalidate = 0; // Dynamic rendering for live updates

export default async function HomePage() {
  const [
    profile,
    educationList,
    experienceList,
    projects,
    skillsList,
    achievementsList,
    hackathonsList,
    socialLinksList,
  ] = await Promise.all([
    getProfile(),
    getEducation(),
    getExperience(),
    getProjects(),
    getSkills(),
    getAchievements(),
    getHackathons(),
    getSocialLinks(),
  ]);

  const role =
    profile.headline && profile.headline.trim().length > 0 && profile.headline.trim().length <= 45
      ? profile.headline.trim()
      : "Full Stack Developer";

  return (
    <>
      {/* Interactive Loading Screen */}
      <LoadingScreen />

      {/* Hanging Side Creepers on Left & Right screen edges */}
      <SideCreepers />

      <main className="min-h-screen w-full bg-striped-pattern flex flex-col justify-between relative selection:bg-[#021a0d] selection:text-[#dcfce7] overflow-x-hidden scroll-smooth">
        {/* Top Navbar */}
        <Navbar name="Aak" role={role} />

        {/* Main Hero Section */}
        <Hero profileData={profile} />

        {/* About Section with Expandable Views and Detail Cards */}
        <AboutSection
          name={profile.name || "Aakanksha"}
          aboutImageUrl={profile.aboutImageUrl}
          resumeUrl={profile.resumeUrl}
          aboutHeading={profile.aboutHeading}
          aboutShortBio={profile.aboutShortBio}
          aboutExpandedHeading={profile.aboutExpandedHeading}
          aboutBio1={profile.aboutBio1}
          aboutBio2={profile.aboutBio2}
          educationList={educationList}
          experienceList={experienceList}
          socialLinks={socialLinksList}
        />

        {/* Projects Section */}
        <ProjectsSection projects={projects} />

        {/* Skills Section with Album Rail */}
        <SkillsSection skills={skillsList} />

        {/* Achievements & Hackathons Section */}
        <AchievementsSection
          achievements={achievementsList}
          hackathons={hackathonsList}
        />

        {/* Socials & Contact Section */}
        <SocialsSection
          socialLinks={socialLinksList}
          email={profile.email}
          location={profile.location}
        />

        {/* Footer */}
        <footer className="w-full max-w-7xl mx-auto px-6 py-8 text-center text-xs text-[#2a6842] font-medium z-10 border-t border-[#032306]/10 mt-4">
          © {new Date().getFullYear()} {profile.name || "Aakanksha K Poojari"}
        </footer>
      </main>
    </>
  );
}

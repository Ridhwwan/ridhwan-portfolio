import SectionIntro from "@/components/ui/SectionIntro";
import ButtonLink from "@/components/ui/ButtonLink";
import FilteredProjectGrid from "@/components/FilteredProjectGrid";
import LogoMarquee from "@/components/ui/LogoMarquee";
import { projects } from "@/lib/projects";
import { cadModels } from "@/lib/cad-models";
import type { Project } from "@/lib/projects";

/** Single card that links to the dedicated /cad gallery. */
const cadCard: Project = {
  slug: "cad-collection",
  platform: "Hardware",
  title: "CAD Models",
  short: "CAD Models",
  years: "2026",
  summary: `${cadModels.length} mechanical parts and everyday objects, modelled in Onshape.`,
  external: "/cad",
  cover: "/work/img/cad-collage.png",
  theme: { stage: "#1E1E22", paper: "#E0E0E4" },
};

/** All projects combined — regular + single CAD card. */
const allProjects: Project[] = [...projects, cadCard];

export default function Home() {
  return (
    <div className="wrap" id="work">
      <SectionIntro
        as="h1"
        layout="stacked"
        label="Product designer and front-end developer"
        title="I build scalable products that feel natural to use."
        text="Currently building BentoSMS at Bento Development. Previously designed for SOS Express, Alveum, Cendmate and Monievend."
        action={<ButtonLink href="/contact" variant="outline">Let&rsquo;s talk</ButtonLink>}
      />
      <div className="home-logos"><LogoMarquee /></div>
      <FilteredProjectGrid projects={allProjects} />
    </div>
  );
}

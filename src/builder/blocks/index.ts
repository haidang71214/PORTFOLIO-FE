import { type BlockView } from "./base";
import { Cta, Hero, Intro, Stats } from "./opening";
import { Education, Experience, Services, Skills } from "./career";
import { BeforeAfter, CaseStudy, Gallery, LayeredArt, Projects, Videos } from "./work";
import { Awards, Certificates, Logos, Testimonials } from "./proof";
import { Articles, Code, Metrics, Moodboard, Research, TechStack } from "./field";
import { Contact, Cv, Divider, Faq, Footer, Menu, Quote, Social, Table, Text } from "./words";
import { Character, Games, Process, Showreel, Storyboard } from "./art";
import { Custom } from "./custom";

export const BLOCK_VIEWS: Record<string, BlockView> = {
  hero: Hero, intro: Intro, stats: Stats, cta: Cta,
  skills: Skills, experience: Experience, education: Education, services: Services,
  projects: Projects, gallery: Gallery, casestudy: CaseStudy, video: Videos, beforeafter: BeforeAfter, layers: LayeredArt,
  testimonials: Testimonials, certificates: Certificates, awards: Awards, logos: Logos,
  techstack: TechStack, code: Code, articles: Articles, metrics: Metrics, research: Research, moodboard: Moodboard,
  showreel: Showreel, character: Character, process: Process, games: Games, storyboard: Storyboard,
  text: Text, quote: Quote, faq: Faq, table: Table,
  contact: Contact, social: Social, cv: Cv,
  divider: Divider, menu: Menu, footer: Footer,
  custom: Custom,
};

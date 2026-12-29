import { type BlockView } from "./base";
import { Cta, Hero, Intro, Stats } from "./opening";
import { Education, Experience, Services, Skills } from "./career";
import { BeforeAfter, CaseStudy, Gallery, LayeredArt, Projects, Videos } from "./work";
import { Awards, Certificates, Logos, Testimonials } from "./proof";
import { Articles, Code, Metrics, Moodboard, Research, TechStack } from "./field";
import { Contact, Cv, Divider, Faq, Footer, Menu, Quote, Social, Table, Text } from "./words";
import { Character, Games, Process, Showreel, Storyboard } from "./art";
import { Custom } from "./custom";
import { OPENING } from "./more/opening";
import { CAREER } from "./more/career";
import { PROOF } from "./more/proof";
import { CLOSING } from "./more/closing";
import { TRADE } from "./more/trade";
import { WORK } from "./more/work";
import { STORY } from "./more/story";
import type { Looks } from "./more/kit";

const BLOCK_VIEWS: Record<string, BlockView> = {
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

/** Mẫu có cách dựng riêng, các mẫu còn lại dùng khung chung của loại khối */
const MORE_VIEWS: Record<string, Looks> = { ...OPENING, ...CAREER, ...WORK, ...PROOF, ...TRADE, ...CLOSING, ...STORY };

// Tên có sẵn trong mọi object, như constructor, không phải là khối
const pick = <T,>(from: Record<string, T> | undefined, key: string) => from && Object.hasOwn(from, key) ? from[key] : undefined;
export const viewOf = (type: string, variant: string): BlockView | undefined => pick(pick(MORE_VIEWS, type), variant) ?? pick(BLOCK_VIEWS, type);

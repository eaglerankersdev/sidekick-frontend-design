import Image from "next/image";
import type { IndustrySlug } from "@/content/industries";

const screens = {
  dashboard: ["web-01-dashboard", 2880, 1800, "Star Services dashboard with lead counts, won work and quote acceptance"],
  leads: ["web-02-leads", 2880, 1800, "Pressure Washing lead inbox with stages and team assignments"],
  request: ["web-04-form-progress", 2210, 725, "Star Services request form showing the six steps from contact details to agreement"],
  quote: ["web-05-quote-editor", 2880, 1800, "Driveway cleaning quote with quantities, rates and a $183.60 total"],
  jobs: ["web-07-jobs", 2880, 1800, "Jobs board with scheduled work, work in progress and completed jobs"],
  jobSteps: ["web-08-job-steps", 1364, 468, "Job steps with the driveway and sidewalk cleaning step marked done"],
  schedule: ["web-09-schedule", 2880, 1800, "Weekly crew calendar with the Thursday driveway and sidewalk visit"],
  evidenceBefore: ["web-11-job-evidence-before", 1364, 786, "Before photos of the driveway and walkway attached to the job"],
  evidenceAfter: ["web-11-job-evidence-after", 1364, 786, "After photos of the cleaned driveway and walkway attached to the job"],
  invoice: ["web-12-invoice-issued", 2880, 1800, "Issued $183.60 invoice with amount due and a Stripe payment page link"],
  payments: ["web-13-payments", 2880, 1800, "Stripe card payments ready for Star Services, with payouts to the business bank account"],
  proposal: ["web-16-proposal-designer", 2880, 1800, "Proposal designer showing the branded driveway and walkway cleaning cover"],
  builder: ["web-19-builder", 2880, 1800, "Website builder with the Star Services home page and its finished driveway hero photo"],
  assistant: ["web-21-ai-assistant", 2880, 1800, "SideKick AI ready for a new question, with suggested prompts for leads, visits and quotes"],
  suggestions: ["web-22-ai-suggestions", 2880, 1800, "AI service suggestions waiting for the owner to set each price and add them as drafts"],
  permissions: ["web-28-role-permissions", 2880, 1800, "CRM permissions for the Field crew role"],
  concreteJobs: ["industry-cs-jobs", 2880, 1800, "Concrete Sealing jobs board with patio reseal, driveway sealing and finished jobs"],
  otherJobs: ["industry-gw-jobs", 2880, 1800, "Gutter and window cleaning jobs board with booked and finished jobs"],
  junkJobs: ["industry-junk-jobs", 2880, 1800, "Junk Removal jobs board with booked pickups and finished cleanouts"],
  junkSchedule: ["industry-junk-schedule", 2880, 1800, "Junk Removal week calendar with pickups booked on trucks and trailers"],
  towJobs: ["industry-tow-jobs", 2880, 1800, "Towing jobs board with booked tows and completed recoveries"],
  towSchedule: ["industry-tow-schedule", 2880, 1800, "Towing week calendar with tows booked on Flatbed 1, Wrecker 2 and Tow truck 3"],
  paintJobs: ["industry-paint-jobs", 2880, 1800, "Painting jobs board with booked interior and exterior projects"],
  paintSchedule: ["industry-paint-schedule", 2880, 1800, "Painting week calendar with crews, van and sprayer booked"],
  concrete: ["industry-concrete-sealing-dashboard", 2880, 1800, "Concrete Sealing workspace dashboard with leads, jobs and won work"],
} as const;

export type CrmScreenName = keyof typeof screens;

/** Real screens per industry, each from that industry's own demo workspace.  */
export const industryScreen: Record<IndustrySlug, CrmScreenName | null> = {
  "pressure-washing": "quote",
  "concrete-sealing": "concreteJobs",
  "junk-removal": "junkJobs",
  towing: "towSchedule",
  painting: "paintJobs",
};

export function CrmScreen({ screen, preload = false, className, sizes = "(max-width: 760px) 94vw, 55vw" }: {
  screen: CrmScreenName;
  preload?: boolean;
  /** Replaces the default full-width style, for layouts that crop the screen. */
  className?: string;
  sizes?: string;
}) {
  const [file, width, height, alt] = screens[screen];
  return <Image src={`/images/crm/${file}.webp`} alt={alt} width={width} height={height}
    sizes={sizes} preload={preload} className={className}
    style={className ? undefined : { display: "block", width: "100%", height: "auto", borderRadius: 12 }} />;
}

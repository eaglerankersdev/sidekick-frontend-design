import Image from "next/image";

const screens = {
  dashboard: ["01-dashboard", "Star Services dashboard with lead counts, won work and quote acceptance"],
  leads: ["02-leads", "Pressure Washing lead inbox with stages and team assignments"],
  request: ["04-form-progress", "Star Services request form showing the six steps from contact details to agreement"],
  quote: ["05-quote-editor", "Driveway cleaning quote with quantities, rates and a $183.60 total"],
  jobs: ["07-jobs", "Jobs board with scheduled work, work in progress and completed jobs"],
  schedule: ["09-schedule", "Weekly crew calendar with the Thursday driveway and sidewalk visit"],
  proposal: ["16-proposal-designer", "Proposal designer showing the branded driveway and walkway cleaning cover"],
  builder: ["19-builder", "Website builder with the Star Services home page and its finished driveway hero photo"],
  assistant: ["21-ai-assistant", "SideKick AI summarizing the five newest leads for the Pressure Washing workspace"],
  permissions: ["28-role-permissions", "CRM permissions for the Field crew role"],
} as const;

export function CrmScreen({ screen, preload = false }: { screen: keyof typeof screens; preload?: boolean }) {
  const [file, alt] = screens[screen];
  return <Image src={`/images/crm/web-${file}.webp`} alt={alt}
    width={screen === "request" ? 2210 : 2880} height={screen === "request" ? 725 : 1800}
    sizes="(max-width: 760px) 94vw, 55vw" preload={preload}
    style={{ display: "block", width: "100%", height: "auto", borderRadius: 12 }} />;
}

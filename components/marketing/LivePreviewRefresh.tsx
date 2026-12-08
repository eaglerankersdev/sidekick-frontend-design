"use client";

import { RefreshRouteOnSave } from "@payloadcms/live-preview-react";
import { useRouter } from "next/navigation";

/** In editor preview only: reloads the page data each time SideKick CMS autosaves. */
export function LivePreviewRefresh({ cmsUrl }: { cmsUrl: string }) {
  const router = useRouter();
  return <RefreshRouteOnSave refresh={() => router.refresh()} serverURL={cmsUrl} />;
}

import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import { isSafePath, verify } from "@/lib/signing";

/**
 * Opens an editor preview. SideKick CMS signs `${path}.${exp}` with PREVIEW_SECRET; links expire after
 * at most ten minutes and work for that one path only, so a leaked link is short-lived and narrow.
 */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const path = params.get("path");
  const exp = Number(params.get("exp"));
  const now = Date.now() / 1000;
  if (!isSafePath(path) || !Number.isFinite(exp) || exp < now || exp > now + 600 || !verify(`${path}.${exp}`, params.get("sig"), process.env.PREVIEW_SECRET)) {
    return new Response("This preview link is invalid or has expired. Open the preview again from SideKick CMS.", { status: 401 });
  }
  (await draftMode()).enable();
  redirect(path);
}

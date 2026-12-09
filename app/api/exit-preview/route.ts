import { draftMode } from "next/headers";

export async function POST(request: Request) {
  (await draftMode()).disable();
  return Response.redirect(new URL("/", request.url), 303);
}

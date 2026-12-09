/** Shown only to editors in draft preview. Draft pages are never cached and never served to visitors. */
export function PreviewBar() {
  return (
    <form action="/api/exit-preview" method="post" role="status" className="sticky top-0 z-[60] flex items-center justify-center gap-4 bg-navy px-4 py-2 text-[0.9rem] font-semibold text-white">
      <span>Preview: you are seeing unpublished changes.</span>
      <button type="submit" className="rounded-full bg-white px-3 py-1 font-bold text-navy">Exit preview</button>
    </form>
  );
}

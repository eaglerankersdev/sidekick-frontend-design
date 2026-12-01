"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUp, RotateCcw, X } from "lucide-react";
import { SUGGESTED_PROMPTS } from "@/lib/assistant/knowledge";

export const OPEN_ASSISTANT = "sidekick:open-assistant";
type Msg = { role: "user" | "assistant"; content: string };

/** Bold and relative links only; everything else renders as plain text (no HTML from the model). */
function Inline({ text, onNavigate }: { text: string; onNavigate: () => void }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\((?:\/[^)\s]*)\))/g);
  return parts.map((p, i) => {
    const bold = p.match(/^\*\*([^*]+)\*\*$/);
    if (bold) return <strong key={i} className="font-bold text-navy">{bold[1]}</strong>;
    const link = p.match(/^\[([^\]]+)\]\((\/[^)\s]*)\)$/);
    if (link) return <Link key={i} href={link[2]} onClick={onNavigate} className="font-bold text-cobalt underline decoration-2 underline-offset-4 hover:text-cobalt-hover">{link[1]}</Link>;
    return <Fragment key={i}>{p}</Fragment>;
  });
}

function Answer({ text, onNavigate }: { text: string; onNavigate: () => void }) {
  const blocks: { list: boolean; lines: string[] }[] = [];
  for (const raw of text.split("\n")) {
    const line = raw.trimEnd();
    if (!line.trim()) { blocks.push({ list: false, lines: [] }); continue; }
    const item = line.match(/^\s*(?:[-*•]|\d+\.)\s+(.*)$/);
    const last = blocks[blocks.length - 1];
    if (item) { if (last?.list) last.lines.push(item[1]); else blocks.push({ list: true, lines: [item[1]] }); }
    else if (last && !last.list && last.lines.length) last.lines.push(line);
    else blocks.push({ list: false, lines: [line] });
  }
  return (
    <div className="grid gap-3">
      {blocks.filter((b) => b.lines.length).map((b, i) =>
        b.list ? (
          <ul key={i} className="grid gap-1.5 pl-1">
            {b.lines.map((l, j) => (
              <li key={j} className="flex gap-2.5"><span aria-hidden className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-cobalt" /><span><Inline text={l} onNavigate={onNavigate} /></span></li>
            ))}
          </ul>
        ) : (
          <p key={i}><Inline text={b.lines.join(" ")} onNavigate={onNavigate} /></p>
        ),
      )}
    </div>
  );
}

export function Assistant() {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const abort = useRef<AbortController | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const open = () => { dialog.current?.showModal(); setTimeout(() => input.current?.focus(), 50); };
    window.addEventListener(OPEN_ASSISTANT, open);
    return () => window.removeEventListener(OPEN_ASSISTANT, open);
  }, []);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [messages]);

  const close = () => { abort.current?.abort(); dialog.current?.close(); };

  async function ask(question: string) {
    const q = question.trim().slice(0, 1200);
    if (!q || busy) return;
    const history: Msg[] = [...messages, { role: "user" as const, content: q }].slice(-12);
    setMessages([...history, { role: "assistant", content: "" }]);
    setDraft("");
    setBusy(true);
    abort.current = new AbortController();
    const write = (content: string) => setMessages((m) => [...m.slice(0, -1), { role: "assistant", content }]);
    try {
      const res = await fetch("/api/assistant", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ messages: history }), signal: abort.current.signal });
      if (!res.ok || !res.body) { write((await res.text().catch(() => "")) || "Sorry, I couldn't answer just now. Please try again."); return; }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let text = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        text += decoder.decode(value, { stream: true });
        write(text);
      }
      if (!text.trim()) write("Sorry, I couldn't answer just now. Please try again.");
    } catch (e) {
      if ((e as Error).name !== "AbortError") write("I lost the connection. Please try again.");
    } finally {
      setBusy(false);
      input.current?.focus();
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-label="Ask SideKick"
      onCancel={() => abort.current?.abort()}
      onClick={(e) => { if (e.target === e.currentTarget) close(); }}
      className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-[460px] border-0 bg-canvas p-0 text-navy shadow-[-24px_0_60px_-20px_rgb(0_32_82/.35)] outline-none backdrop:bg-navy/35 backdrop:backdrop-blur-[2px] open:flex open:flex-col open:animate-[sk-offcanvas_.32s_cubic-bezier(.16,1,.3,1)] motion-reduce:open:animate-none"
    >
      <header className="flex items-center justify-between gap-3 border-b border-ice bg-white px-4 py-3">
        <div className="flex items-center gap-3">
          <Image src="/illustrations/sidekick-companion.webp" alt="" width={44} height={44} className="size-11 object-contain" />
          <div>
            <p className="m-0 text-lg font-bold leading-tight">Ask SideKick</p>
            <p className="m-0 text-[0.85rem] text-muted">Your guide to SideKick CRM</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          {messages.length > 0 && (
            <button type="button" onClick={() => { abort.current?.abort(); setMessages([]); input.current?.focus(); }} title="New chat" className="grid size-11 place-items-center rounded-xl text-muted hover:bg-ice hover:text-navy">
              <RotateCcw aria-hidden className="size-4" /> <span className="sr-only">New chat</span>
            </button>
          )}
          <button type="button" onClick={close} aria-label="Close" className="grid size-11 place-items-center rounded-xl text-navy hover:bg-ice">
            <X aria-hidden className="size-5" />
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto">
        <div className="grid w-full gap-5 px-4 py-6">
          {messages.length === 0 ? (
            <div className="grid justify-items-center gap-5 pt-4 text-center">
              <Image src="/illustrations/sidekick-companion.webp" alt="" width={120} height={120} className="size-24 object-contain" priority />
              <div>
                <h2 className="m-0 text-[1.75rem] leading-tight">Hi, I&apos;m SideKick.</h2>
                <p className="mx-auto mt-2 max-w-[34ch] text-base text-muted">Ask me anything about SideKick CRM: features, plans, industries or how to get started.</p>
              </div>
              <ul role="list" className="grid w-full gap-2.5">
                {SUGGESTED_PROMPTS.map((p) => (
                  <li key={p}>
                    <button type="button" onClick={() => void ask(p)} className="flex min-h-12 w-full items-center rounded-2xl border border-ice bg-white px-4 py-3 text-left text-[0.95rem] font-bold text-navy shadow-[0_6px_18px_-14px_rgb(0_32_82/.5)] transition hover:-translate-y-0.5 hover:border-light-blue focus-visible:outline-2 focus-visible:outline-cobalt">
                      {p}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            messages.map((m, i) =>
              m.role === "user" ? (
                <div key={i} className="ml-auto max-w-[88%] rounded-2xl rounded-br-md bg-cobalt px-5 py-3 text-white">{m.content}</div>
              ) : (
                <div key={i} className="flex max-w-full gap-2.5">
                  <Image src="/illustrations/sidekick-companion.webp" alt="" width={36} height={36} className="mt-1 size-8 shrink-0 object-contain" />
                  <div className="min-w-0 rounded-2xl rounded-tl-md bg-white px-4 py-3.5 leading-relaxed shadow-[0_6px_18px_-14px_rgb(0_32_82/.5)]" aria-live={i === messages.length - 1 ? "polite" : undefined}>
                    {m.content ? <Answer text={m.content} onNavigate={close} /> : <span className="inline-flex gap-1.5 py-2" aria-label="SideKick is typing">{[0, 1, 2].map((d) => <span key={d} className="size-2 animate-bounce rounded-full bg-light-blue" style={{ animationDelay: `${d * 120}ms` }} />)}</span>}
                  </div>
                </div>
              ),
            )
          )}
          <div ref={end} />
        </div>
      </div>

      <form
        onSubmit={(e) => { e.preventDefault(); void ask(draft); }}
        className="border-t border-ice bg-white px-4 py-3"
      >
        <div className="flex w-full items-end gap-2 rounded-2xl border border-ice bg-canvas p-2 focus-within:border-cobalt">
          <label htmlFor="assistant-input" className="sr-only">Ask SideKick a question</label>
          <textarea
            id="assistant-input"
            ref={input}
            rows={1}
            value={draft}
            maxLength={1200}
            placeholder="Ask about SideKick…"
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void ask(draft); } }}
            className="max-h-40 min-h-11 flex-1 resize-none border-0 bg-transparent px-3 py-2.5 text-base text-navy shadow-none outline-none placeholder:text-muted focus:shadow-none focus:outline-none focus-visible:outline-none"
          />
          <button type="submit" disabled={busy || !draft.trim()} aria-label="Send" className="grid size-11 shrink-0 place-items-center rounded-xl bg-cobalt text-white transition hover:bg-cobalt-hover disabled:cursor-not-allowed disabled:opacity-40">
            <ArrowUp aria-hidden className="size-5" />
          </button>
        </div>
        <p className="mt-2 text-center text-[0.8rem] text-muted">Answers come from SideKick product information. It can&apos;t see any account.</p>
      </form>
    </dialog>
  );
}

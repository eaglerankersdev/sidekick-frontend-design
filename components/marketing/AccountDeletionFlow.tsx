"use client";

import { useEffect, useId, useRef, useState, useTransition } from "react";
import { AlertCircle, AlertTriangle, Check, CheckCircle2, Loader2, Mail, RotateCcw, Trash2 } from "lucide-react";
import { confirmDeletion, requestDeletionCode, verifyDeletionCode } from "@/app/delete-account/actions";
import { DELETION_CONFIRMATION } from "@/lib/account-deletion";
import { RESEND_AFTER_S } from "@/lib/upgrade";
import { btnPrimary } from "./tw";

type Fail = {
  ok: false;
  error: string;
  expired?: boolean;
  field?: "email" | "code" | "confirmation";
};
type Step =
  | { kind: "email" }
  | { kind: "code"; challengeId: string; expiresAt: string; sentAt: number }
  | { kind: "confirm"; email: string }
  | { kind: "blocked"; businesses: string[] }
  | { kind: "done"; requestId: string; automatic: boolean };

const STAGES = [
  { kinds: ["email"], label: "Your email" },
  { kinds: ["code"], label: "Code" },
  { kinds: ["confirm", "blocked", "done"], label: "Confirm" },
] as const;

const input =
  "block min-h-12 w-full rounded-btn! border-[1.5px] border-line bg-white px-3.5 py-3 font-semibold text-navy transition-[border-color] duration-200 " +
  "hover:border-line-strong focus-visible:border-cobalt aria-invalid:border-danger";
const busy = "w-full disabled:cursor-not-allowed disabled:opacity-75 disabled:hover:translate-y-0";
const btnDanger = btnPrimary.replace("bg-cobalt", "bg-danger").replace("shadow-cobalt", "").replace("hover:bg-cobalt-hover", "hover:bg-danger-ink");
const linkBtn =
  "inline-flex min-h-11 items-center gap-1.5 font-bold text-cobalt underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:text-muted disabled:no-underline [&_svg]:size-4";
const h2 = "text-[1.45rem] leading-tight font-bold text-navy outline-none! text-balance";

export function AccountDeletionFlow() {
  const [step, setStep] = useState<Step>({ kind: "email" });
  const [email, setEmail] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Each new step starts with its heading focused, so keyboard and screen reader users land on the new content.
  const shown = useRef(step.kind);
  useEffect(() => {
    if (shown.current === step.kind) return;
    shown.current = step.kind;
    headingRef.current?.focus();
  }, [step.kind]);

  const restart = (message: string | null) => {
    setNotice(message);
    setStep({ kind: "email" });
  };
  const current = STAGES.findIndex((s) => (s.kinds as readonly string[]).includes(step.kind));

  return (
    <div id="request" className="scroll-mt-[calc(var(--header-h)+24px)] rounded-xl bg-white p-[clamp(20px,3vw,32px)] shadow-md ring-1 ring-line">
      <ol aria-label="Progress" className="m-0 mb-6 grid list-none grid-cols-3 gap-2 p-0">
        {STAGES.map((s, i) => (
          <li key={s.label} aria-current={i === current ? "step" : undefined} className="grid gap-2">
            <span
              className={`h-1.5 rounded-full transition-colors duration-300 ${i <= current ? (step.kind === "done" ? "bg-ok" : "bg-cobalt") : "bg-line"}`}
            />
            <span className={`text-[0.8rem] font-bold ${i === current ? "text-navy" : "text-muted"}`}>{s.label}</span>
          </li>
        ))}
      </ol>

      {step.kind === "email" && (
        <EmailStep
          email={email}
          setEmail={setEmail}
          notice={notice}
          headingRef={headingRef}
          onSent={(c) => {
            setNotice(null);
            setStep({ kind: "code", ...c, sentAt: Date.now() });
          }}
        />
      )}
      {step.kind === "code" && (
        <CodeStep
          key={step.challengeId}
          email={email}
          challenge={step}
          headingRef={headingRef}
          onResent={(c) => setStep({ kind: "code", ...c, sentAt: Date.now() })}
          onBack={() => restart(null)}
          onVerified={(verified) => setStep({ kind: "confirm", email: verified })}
          onExpired={restart}
        />
      )}
      {step.kind === "confirm" && (
        <ConfirmStep
          email={step.email}
          headingRef={headingRef}
          onCancel={() => restart(null)}
          onExpired={restart}
          onBlocked={(businesses) => setStep({ kind: "blocked", businesses })}
          onDone={(r) => setStep({ kind: "done", ...r })}
        />
      )}
      {step.kind === "blocked" && (
        <div className="grid gap-4">
          <AlertTriangle aria-hidden className="size-9 text-danger" />
          <h2 ref={headingRef} tabIndex={-1} className={h2}>
            Your business needs another owner first
          </h2>
          <p className="text-navy">
            You&apos;re the only owner of <strong>{listNames(step.businesses)}</strong>. Deleting your account now would leave
            {step.businesses.length > 1 ? " them" : " it"} with nobody in charge, so nothing was deleted.
          </p>
          <p className="text-navy">
            Sign in, open <strong>Team</strong> and make someone else an owner, or close the business. Then come back here.
          </p>
          <button type="button" onClick={() => restart(null)} className={`${linkBtn} justify-self-start`}>
            <RotateCcw aria-hidden /> Start again
          </button>
        </div>
      )}
      {step.kind === "done" && (
        <div role="status" className="grid gap-4">
          <CheckCircle2 aria-hidden className="size-10 text-ok" />
          <h2 ref={headingRef} tabIndex={-1} className={h2}>
            Your deletion request is confirmed
          </h2>
          <p className="text-navy">
            {step.automatic
              ? "We've started deleting your account. You'll be signed out on every device and won't be able to sign in again."
              : "Your request is recorded and will be processed. You'll be signed out on every device once it's done."}
          </p>
          <p className="text-navy">We&apos;ve also sent a confirmation to your email.</p>
          <p className="text-[0.9rem] text-muted">
            Reference <span className="font-bold text-navy tabular-nums">{step.requestId.slice(0, 8).toUpperCase()}</span>
          </p>
        </div>
      )}
    </div>
  );
}

function listNames(names: string[]) {
  return new Intl.ListFormat("en", {
    style: "long",
    type: "conjunction",
  }).format(names);
}

function Alert({ children }: { children: React.ReactNode }) {
  return (
    <div
      tabIndex={-1}
      role="alert"
      className="flex items-start gap-2.5 rounded-md border border-danger-line bg-danger-bg px-4 py-3.5 font-bold text-danger-ink [&>svg]:mt-0.5 [&>svg]:size-[18px] [&>svg]:shrink-0"
    >
      <AlertCircle aria-hidden />
      <span>{children}</span>
    </div>
  );
}

function FieldError({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <span id={id} className="mt-1.5 flex items-center gap-1.5 text-[0.85rem] font-bold text-danger [&>svg]:size-[15px] [&>svg]:shrink-0">
      <AlertCircle aria-hidden /> {children}
    </span>
  );
}

function EmailStep({
  email,
  setEmail,
  notice,
  headingRef,
  onSent,
}: {
  email: string;
  setEmail: (v: string) => void;
  notice: string | null;
  headingRef: React.Ref<HTMLHeadingElement>;
  onSent: (c: { challengeId: string; expiresAt: string }) => void;
}) {
  const id = useId();
  const [pending, start] = useTransition();
  const [fail, setFail] = useState<Fail | null>(null);
  return (
    <form
      noValidate
      aria-labelledby={`${id}-h`}
      className="grid gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        if (pending) return;
        start(async () => {
          const r = await requestDeletionCode(email);
          if (r.ok) onSent(r);
          else setFail(r);
        });
      }}
    >
      <div className="grid gap-2">
        <h2 id={`${id}-h`} ref={headingRef} tabIndex={-1} className={h2}>
          Can&apos;t sign in? Request it here
        </h2>
        <p className="text-navy">
          Enter the email you use for SideKick. We&apos;ll send a 6-digit code to confirm it&apos;s you. Nothing is deleted until you confirm.
        </p>
      </div>
      {notice && !fail && <Alert>{notice}</Alert>}
      {fail && !fail.field && <Alert>{fail.error}</Alert>}
      <div className="grid gap-1.5">
        <label htmlFor={`${id}-email`} className="text-[0.92rem] font-bold">
          Email
        </label>
        <input
          id={`${id}-email`}
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          spellCheck={false}
          maxLength={254}
          required
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (fail?.field === "email") setFail(null);
          }}
          aria-invalid={fail?.field === "email"}
          aria-describedby={fail?.field === "email" ? `${id}-err` : undefined}
          className={input}
        />
        {fail?.field === "email" && <FieldError id={`${id}-err`}>{fail.error}</FieldError>}
      </div>
      <button type="submit" className={`${btnPrimary} ${busy}`} disabled={pending} aria-busy={pending}>
        {pending ? <Loader2 aria-hidden className="animate-spin motion-reduce:animate-none" /> : <Mail aria-hidden />}
        {pending ? "Sending code" : "Send code"}
      </button>
    </form>
  );
}

function minutesLeft(expiresAt: string) {
  const ms = Date.parse(expiresAt) - Date.now();
  return Number.isFinite(ms) && ms > 60_000 ? Math.round(ms / 60_000) : null;
}

function CodeStep({
  email,
  challenge,
  headingRef,
  onResent,
  onBack,
  onVerified,
  onExpired,
}: {
  email: string;
  challenge: { challengeId: string; expiresAt: string; sentAt: number };
  headingRef: React.Ref<HTMLHeadingElement>;
  onResent: (c: { challengeId: string; expiresAt: string }) => void;
  onBack: () => void;
  onVerified: (email: string) => void;
  onExpired: (message: string) => void;
}) {
  const id = useId();
  const [code, setCode] = useState("");
  const [fail, setFail] = useState<Fail | null>(null);
  const [pending, start] = useTransition();
  const [resending, startResend] = useTransition();
  const [now, setNow] = useState(() => Date.now());
  const inputRef = useRef<HTMLInputElement>(null);
  const wait = Math.max(0, RESEND_AFTER_S - Math.floor((now - challenge.sentAt) / 1000));
  const [minutes] = useState(() => minutesLeft(challenge.expiresAt));

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setNow(Date.now()), 1000);
    return () => clearTimeout(t);
  }, [wait, now]);

  const verify = (value: string) => {
    if (pending) return;
    start(async () => {
      const r = await verifyDeletionCode(challenge.challengeId, value);
      if (r.ok) return onVerified(r.email);
      if (r.expired) return onExpired(r.error);
      setFail(r);
      inputRef.current?.select();
    });
  };

  return (
    <form
      noValidate
      aria-labelledby={`${id}-h`}
      className="grid gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        verify(code);
      }}
    >
      <div className="grid gap-2">
        <h2 id={`${id}-h`} ref={headingRef} tabIndex={-1} className={h2}>
          Check your email
        </h2>
        <p role="status" className="text-navy">
          If <strong className="break-all">{email.trim()}</strong> has a SideKick account, we sent it a 6-digit code.
          {minutes ? ` It works for about ${minutes} minutes.` : ""}
        </p>
      </div>
      {fail && fail.field !== "code" && <Alert>{fail.error}</Alert>}
      <div className="grid gap-1.5">
        <label htmlFor={`${id}-code`} className="text-[0.92rem] font-bold">
          6-digit code
        </label>
        <input
          ref={inputRef}
          id={`${id}-code`}
          name="code"
          autoComplete="one-time-code"
          inputMode="numeric"
          autoFocus
          value={code}
          onChange={(e) => {
            // Accepts pasted codes with spaces or dashes; submits on the sixth digit.
            const digits = e.target.value.replace(/\D/g, "").slice(0, 6);
            setCode(digits);
            if (fail?.field === "code") setFail(null);
            if (digits.length === 6 && digits !== code) verify(digits);
          }}
          aria-invalid={fail?.field === "code"}
          aria-describedby={fail?.field === "code" ? `${id}-err` : undefined}
          className={`${input} max-w-[16rem] text-center text-2xl tracking-[0.4em] tabular-nums`}
        />
        {fail?.field === "code" && <FieldError id={`${id}-err`}>{fail.error}</FieldError>}
      </div>
      <button type="submit" className={`${btnPrimary} ${busy}`} disabled={pending || code.length !== 6} aria-busy={pending}>
        {pending ? <Loader2 aria-hidden className="animate-spin motion-reduce:animate-none" /> : <Check aria-hidden />}
        {pending ? "Checking code" : "Verify code"}
      </button>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[0.92rem]">
        <button
          type="button"
          disabled={wait > 0 || resending}
          onClick={() =>
            startResend(async () => {
              const r = await requestDeletionCode(email);
              if (r.ok) {
                setCode("");
                setFail(null);
                onResent(r);
              } else setFail({ ok: false, error: r.error });
            })
          }
          className={linkBtn}
        >
          {resending ? "Sending a new code" : wait > 0 ? `Send a new code in 0:${String(wait).padStart(2, "0")}` : "Send a new code"}
        </button>
        <button type="button" onClick={onBack} className={linkBtn}>
          Use a different email
        </button>
      </div>
    </form>
  );
}

function ConfirmStep({
  email,
  headingRef,
  onCancel,
  onExpired,
  onBlocked,
  onDone,
}: {
  email: string;
  headingRef: React.Ref<HTMLHeadingElement>;
  onCancel: () => void;
  onExpired: (message: string) => void;
  onBlocked: (businesses: string[]) => void;
  onDone: (r: { requestId: string; automatic: boolean }) => void;
}) {
  const id = useId();
  const [words, setWords] = useState("");
  const [fail, setFail] = useState<Fail | null>(null);
  const [pending, start] = useTransition();
  // One key for this confirmation, so a double click or a retry never files two requests.
  const [key] = useState(() => crypto.randomUUID());
  const ready = words.trim() === DELETION_CONFIRMATION;

  return (
    <form
      noValidate
      aria-labelledby={`${id}-h`}
      className="grid gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        if (pending || !ready) return;
        start(async () => {
          const r = await confirmDeletion(words, key);
          if (r.ok) return onDone(r);
          if ("blocked" in r) return onBlocked(r.blocked);
          if (r.expired) return onExpired(r.error);
          setFail(r);
        });
      }}
    >
      <div className="grid gap-2">
        <h2 id={`${id}-h`} ref={headingRef} tabIndex={-1} className={h2}>
          Delete this account?
        </h2>
        <p className="text-navy">
          <strong className="break-all">{email}</strong>
        </p>
      </div>
      <ul role="list" className="grid gap-2.5 rounded-md bg-danger-bg px-4! py-3.5! text-[0.95rem] text-danger-ink">
        <li className="flex gap-2.5">
          <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-danger" />
          Your sign-in, sessions, devices and profile are deleted
        </li>
        <li className="flex gap-2.5">
          <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-danger" />
          You leave every business and are signed out everywhere
        </li>
        <li className="flex gap-2.5">
          <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-danger" />
          This can&apos;t be undone
        </li>
      </ul>
      {fail && fail.field !== "confirmation" && <Alert>{fail.error}</Alert>}
      <div className="grid gap-1.5">
        <label htmlFor={`${id}-words`} className="text-[0.92rem] font-bold">
          Type <span className="font-extrabold text-danger-ink select-all">{DELETION_CONFIRMATION}</span> to confirm
        </label>
        <input
          id={`${id}-words`}
          name="confirmation"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          value={words}
          onChange={(e) => {
            setWords(e.target.value);
            if (fail) setFail(null);
          }}
          aria-invalid={fail?.field === "confirmation"}
          aria-describedby={fail?.field === "confirmation" ? `${id}-err` : undefined}
          className={input}
        />
        {fail?.field === "confirmation" && <FieldError id={`${id}-err`}>{fail.error}</FieldError>}
      </div>
      <button type="submit" className={`${btnDanger} ${busy}`} disabled={pending || !ready} aria-busy={pending}>
        {pending ? <Loader2 aria-hidden className="animate-spin motion-reduce:animate-none" /> : <Trash2 aria-hidden />}
        {pending ? "Deleting account" : "Delete my account"}
      </button>
      <button type="button" onClick={onCancel} className={`${linkBtn} justify-self-center`}>
        Keep my account
      </button>
    </form>
  );
}

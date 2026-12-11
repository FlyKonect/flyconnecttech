"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  ExternalLink,
  Handshake,
  ImageUp,
  Link2,
  Plus,
  Quote,
} from "lucide-react";

import { refreshWebsite } from "@/app/team/(app)/website-content/actions";
import { FormError } from "@/components/auth/form-message";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { Checkbox, Field, Input, Textarea } from "@/components/ui/field";
import { useFieldProps } from "@/components/ui/field-context";
import { LabelPill } from "@/components/ui/pill";
import { RowMenu, RowMenuItem } from "@/components/ui/row-menu";
import { useToast } from "@/components/ui/toast";
import { env } from "@/env";
import { apiErrorMessage, apiFetch } from "@/lib/api";
import { hostOf } from "@/lib/site-content";
import type {
  TeamPartner,
  TeamTestimonial,
  WebsiteContentView,
} from "@/lib/team/types";
import {
  DESCRIPTION_MAX,
  emptyPartner,
  emptyTestimonial,
  LOGO_ACCEPT,
  partnerErrors,
  partnerFormData,
  type PartnerForm,
  TAGLINE_MAX,
  HOME_TESTIMONIALS,
  isWebAddress,
  LINK_ERROR,
  placesOf,
  QUOTE_MAX,
  testimonialErrors,
  type TestimonialForm,
} from "@/lib/team/website-content";

const card =
  "rounded-[22px] border border-line-2 bg-white p-6 shadow-[0_1px_2px_rgba(2,26,84,0.04)]";

/** A card's heading with its icon and a line under it. */
function CardHeading({
  id,
  icon: Icon,
  title,
  badge,
  children,
}: {
  id: string;
  icon: typeof Link2;
  title: string;
  badge?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-[1_1_320px] items-start gap-3.5">
      <span
        aria-hidden="true"
        className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-tint text-navy-700"
      >
        <Icon className="size-[21px]" strokeWidth={1.9} />
      </span>
      <div className="min-w-0">
        <h2 id={id} className="flex items-center gap-2 text-[17px] font-bold">
          {title}
          {badge}
        </h2>
        <p className="mt-1 max-w-[640px] text-sm leading-[1.55] text-muted-foreground">
          {children}
        </p>
      </div>
    </div>
  );
}

/**
 * After a change: the website drops its old copy first, so when the
 * message shows, visitors already see the change. Then this page updates.
 */
function useAfterChange() {
  const router = useRouter();
  const toast = useToast();
  return async (message: string) => {
    await refreshWebsite();
    toast(message);
    router.refresh();
  };
}

/**
 * Website content (super admins and admins): the live-project link, the
 * client testimonials and the partners the public website shows.
 */
export function WebsiteContent({ view }: { view: WebsiteContentView }) {
  return (
    <div className="flex flex-col gap-5">
      <LiveProjectLinkCard saved={view.liveProjectUrl} />
      <TestimonialsCard testimonials={view.testimonials} />
      <PartnersCard partners={view.partners} />
    </div>
  );
}

// ------------------------------------------------------- live-project link

function LiveProjectLinkCard({ saved }: { saved: string }) {
  const afterChange = useAfterChange();
  const [url, setUrl] = React.useState(saved);
  const [tried, setTried] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");
  const invalid = !isWebAddress(url);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setTried(true);
    setError("");
    if (invalid) return;
    setBusy(true);
    try {
      await apiFetch("/team/website/link", {
        method: "POST",
        body: { liveProjectUrl: url.trim() },
      });
      await afterChange("Live project link saved");
    } catch (failed) {
      setError(apiErrorMessage(failed));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="live-project-link" className={card}>
      <CardHeading
        id="live-project-link"
        icon={Link2}
        title="Live project link"
      >
        Where the website&apos;s &ldquo;View live project&rdquo; buttons go.
        Currently:{" "}
        <a
          href={saved}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-bold break-all text-navy-700 hover:underline"
        >
          {saved}
          <ExternalLink aria-hidden="true" className="size-3.5 shrink-0" />
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </CardHeading>
      <form
        noValidate
        onSubmit={save}
        className="mt-5 flex flex-wrap items-start gap-3 border-t border-line-3 pt-5"
      >
        <Field
          label="Web address"
          hint={`The website's "View live project" buttons open this address.`}
          error={tried && invalid ? LINK_ERROR : ""}
          className="min-w-0 flex-[1_1_320px]"
        >
          <Input
            type="url"
            inputMode="url"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
          />
        </Field>
        <Button type="submit" disabled={busy} className="mt-[26px]">
          {busy ? "Saving…" : "Save link"}
        </Button>
      </form>
      {error ? (
        <div className="mt-3">
          <FormError>{error}</FormError>
        </div>
      ) : null}
    </section>
  );
}

// ------------------------------------------------------------ testimonials

function TestimonialsCard({
  testimonials,
}: {
  testimonials: TeamTestimonial[];
}) {
  const [adding, setAdding] = React.useState(false);
  const [editing, setEditing] = React.useState<TeamTestimonial | null>(null);
  const [removing, setRemoving] = React.useState<TeamTestimonial | null>(null);

  return (
    <section aria-labelledby="testimonials" className={card}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <CardHeading
          id="testimonials"
          icon={Quote}
          title="Testimonials"
          badge={
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-soft px-1.5 text-[11px] font-bold text-navy-700">
              <span className="sr-only">, </span>
              {testimonials.length}
            </span>
          }
        >
          Only add quotes with the client&apos;s permission. Home shows the{" "}
          {HOME_TESTIMONIALS} newest marked for Home; Case Studies shows the
          newest marked for Case Studies.
        </CardHeading>
        <Button onClick={() => setAdding(true)}>
          <Plus aria-hidden="true" className="size-4" />
          Add testimonial
        </Button>
      </div>

      {testimonials.length === 0 ? (
        <div className="mt-5 flex flex-col items-center gap-2 rounded-[18px] border-2 border-dashed border-line-2 bg-[#FAFBFD] px-5 py-9 text-center">
          <Quote
            aria-hidden="true"
            className="size-7 text-gold"
            strokeWidth={1.8}
          />
          <p className="text-sm font-semibold text-navy">No testimonials yet</p>
          <p className="text-sm text-muted-foreground">
            The website hides this section until you add one.
          </p>
        </div>
      ) : (
        <ul
          aria-label="Testimonials"
          className="mt-5 grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-3.5 border-t border-line-3 pt-5"
        >
          {testimonials.map((testimonial) => (
            <TestimonialRow
              key={testimonial.id}
              testimonial={testimonial}
              onEdit={() => setEditing(testimonial)}
              onRemove={() => setRemoving(testimonial)}
            />
          ))}
        </ul>
      )}

      {adding ? <TestimonialDialog onClose={() => setAdding(false)} /> : null}
      {editing ? (
        <TestimonialDialog
          testimonial={editing}
          onClose={() => setEditing(null)}
        />
      ) : null}
      {removing ? (
        <RemoveDialog
          testimonial={removing}
          onClose={() => setRemoving(null)}
        />
      ) : null}
    </section>
  );
}

function TestimonialRow({
  testimonial,
  onEdit,
  onRemove,
}: {
  testimonial: TeamTestimonial;
  onEdit: () => void;
  onRemove: () => void;
}) {
  const places = placesOf(testimonial);
  const byline = [testimonial.role, testimonial.company]
    .filter(Boolean)
    .join(", ");
  return (
    <li className="flex flex-col rounded-[18px] border border-line-2 bg-[#FAFBFD] p-5 transition-colors hover:border-[#CBD5E4]">
      <div className="flex items-start justify-between gap-3">
        <Quote
          aria-hidden="true"
          className="size-6 shrink-0 fill-gold/20 text-gold"
          strokeWidth={1.8}
        />
        <RowMenu label={`Actions for ${testimonial.name}'s testimonial`}>
          <RowMenuItem onSelect={onEdit}>Edit</RowMenuItem>
          <RowMenuItem danger onSelect={onRemove}>
            Remove
          </RowMenuItem>
        </RowMenu>
      </div>
      <p className="mt-2 line-clamp-4 flex-1 text-[15px] leading-[1.6] text-ink-2">
        “{testimonial.quote}”
      </p>
      <div className="mt-4 flex items-center gap-2.5 border-t border-line-3 pt-4">
        <Avatar name={testimonial.name} size="sm" />
        <p className="min-w-0 text-sm leading-tight">
          <span className="block truncate font-bold">{testimonial.name}</span>
          {byline ? (
            <span className="block truncate text-[13px] text-muted-foreground">
              {byline}
            </span>
          ) : null}
        </p>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        {places.length ? (
          places.map((place) => (
            <LabelPill key={place} group="testimonialPlace" value={place} />
          ))
        ) : (
          <span className="rounded-full bg-chip px-2.5 py-1 text-xs font-semibold text-body">
            Not shown on the website
          </span>
        )}
      </div>
    </li>
  );
}

/** Add testimonial, or Edit testimonial when one is given. */
function TestimonialDialog({
  testimonial,
  onClose,
}: {
  testimonial?: TeamTestimonial;
  onClose: () => void;
}) {
  const afterChange = useAfterChange();
  const [form, setForm] = React.useState<TestimonialForm>(() =>
    testimonial
      ? {
          quote: testimonial.quote,
          name: testimonial.name,
          role: testimonial.role ?? "",
          company: testimonial.company ?? "",
          showOnHome: testimonial.showOnHome,
          showOnCaseStudy: testimonial.showOnCaseStudy,
        }
      : emptyTestimonial,
  );
  const [tried, setTried] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");
  const errors = tried ? testimonialErrors(form) : {};

  const set =
    (key: "quote" | "name" | "role" | "company") =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm({ ...form, [key]: event.target.value });

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setTried(true);
    setError("");
    if (Object.keys(testimonialErrors(form)).length) return;
    setBusy(true);
    try {
      await apiFetch(
        testimonial
          ? `/team/website/testimonials/${testimonial.id}`
          : "/team/website/testimonials",
        { method: "POST", body: form },
      );
      await afterChange(
        testimonial ? "Testimonial saved" : "Testimonial added",
      );
      onClose();
    } catch (failed) {
      setError(apiErrorMessage(failed));
      setBusy(false);
    }
  }

  return (
    <Dialog open onOpenChange={(open) => (open ? null : onClose())}>
      <DialogContent>
        <DialogTitle>
          {testimonial ? "Edit testimonial" : "Add testimonial"}
        </DialogTitle>
        <DialogDescription>
          Only add quotes with the client&apos;s permission.
        </DialogDescription>
        <form noValidate onSubmit={save} className="mt-5 flex flex-col gap-4">
          <Field
            label="Quote"
            required
            error={errors.quote}
            hint={`${form.quote.trim().length} of ${QUOTE_MAX} characters`}
          >
            <Textarea rows={4} value={form.quote} onChange={set("quote")} />
          </Field>
          <Field label="Client name" required error={errors.name}>
            <Input
              autoComplete="off"
              value={form.name}
              onChange={set("name")}
            />
          </Field>
          <div className="flex flex-wrap gap-4">
            <Field
              label="Role (optional)"
              error={errors.role}
              className="min-w-0 flex-[1_1_180px]"
            >
              <Input
                autoComplete="off"
                placeholder="Managing director"
                value={form.role}
                onChange={set("role")}
              />
            </Field>
            <Field
              label="Company (optional)"
              error={errors.company}
              className="min-w-0 flex-[1_1_180px]"
            >
              <Input
                autoComplete="off"
                value={form.company}
                onChange={set("company")}
              />
            </Field>
          </div>
          <fieldset className="flex flex-col gap-1">
            <legend className="mb-1.5 text-[13px] font-bold">Show on</legend>
            <Checkbox
              className="min-h-9 gap-3"
              checked={form.showOnHome}
              onChange={(event) =>
                setForm({ ...form, showOnHome: event.target.checked })
              }
            >
              Home
            </Checkbox>
            <Checkbox
              className="min-h-9 gap-3"
              checked={form.showOnCaseStudy}
              onChange={(event) =>
                setForm({ ...form, showOnCaseStudy: event.target.checked })
              }
            >
              Case Studies
            </Checkbox>
          </fieldset>
          {error ? <FormError>{error}</FormError> : null}
          <DialogFooter className="mt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={busy}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={busy}>
              {busy
                ? "Saving…"
                : testimonial
                  ? "Save changes"
                  : "Add testimonial"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function RemoveDialog({
  testimonial,
  onClose,
}: {
  testimonial: TeamTestimonial;
  onClose: () => void;
}) {
  const afterChange = useAfterChange();
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");

  async function remove() {
    setBusy(true);
    setError("");
    try {
      await apiFetch(`/team/website/testimonials/${testimonial.id}/remove`, {
        method: "POST",
      });
      await afterChange("Testimonial removed");
      onClose();
    } catch (failed) {
      setError(apiErrorMessage(failed));
      setBusy(false);
    }
  }

  return (
    <Dialog open onOpenChange={(open) => (open ? null : onClose())}>
      <DialogContent>
        <DialogTitle>Remove this testimonial?</DialogTitle>
        <DialogDescription>
          {testimonial.name}&apos;s quote disappears from the website.
        </DialogDescription>
        {error ? (
          <div className="mt-4">
            <FormError>{error}</FormError>
          </div>
        ) : null}
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button variant="danger" onClick={remove} disabled={busy}>
            {busy ? "Removing…" : "Remove"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ---------------------------------------------------------------- partners

/** A logo's full address: it loads from the backend. */
const logoSrc = (partner: TeamPartner) =>
  `${env.NEXT_PUBLIC_API_URL}${partner.logoUrl}`;

const partnerForm = (partner: TeamPartner): PartnerForm => ({
  name: partner.name,
  websiteUrl: partner.websiteUrl,
  tagline: partner.tagline ?? "",
  description: partner.description ?? "",
  shown: partner.shown,
});

function PartnersCard({ partners }: { partners: TeamPartner[] }) {
  const [adding, setAdding] = React.useState(false);
  const [editing, setEditing] = React.useState<TeamPartner | null>(null);
  const [removing, setRemoving] = React.useState<TeamPartner | null>(null);

  return (
    <section aria-labelledby="partners" className={card}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <CardHeading
          id="partners"
          icon={Handshake}
          title="Partners"
          badge={
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-soft px-1.5 text-[11px] font-bold text-navy-700">
              <span className="sr-only">, </span>
              {partners.length}
            </span>
          }
        >
          Their logos move along Home after the featured project, and About Us
          shows a card for each, in this order. Use a logo on a clear or white
          background.
        </CardHeading>
        <Button onClick={() => setAdding(true)}>
          <Plus aria-hidden="true" className="size-4" />
          Add partner
        </Button>
      </div>

      {partners.length === 0 ? (
        <div className="mt-5 flex flex-col items-center gap-2 rounded-[18px] border-2 border-dashed border-line-2 bg-[#FAFBFD] px-5 py-9 text-center">
          <Handshake
            aria-hidden="true"
            className="size-7 text-gold"
            strokeWidth={1.8}
          />
          <p className="text-sm font-semibold text-navy">No partners yet</p>
          <p className="text-sm text-muted-foreground">
            The website hides these sections until you add one.
          </p>
        </div>
      ) : (
        <ol
          aria-label="Partners, in the website's order"
          className="mt-5 flex flex-col gap-3 border-t border-line-3 pt-5"
        >
          {partners.map((partner, index) => (
            <PartnerRow
              key={partner.id}
              partner={partner}
              number={index + 1}
              first={index === 0}
              last={index === partners.length - 1}
              onEdit={() => setEditing(partner)}
              onRemove={() => setRemoving(partner)}
            />
          ))}
        </ol>
      )}

      {adding ? <PartnerDialog onClose={() => setAdding(false)} /> : null}
      {editing ? (
        <PartnerDialog partner={editing} onClose={() => setEditing(null)} />
      ) : null}
      {removing ? (
        <RemovePartnerDialog
          partner={removing}
          onClose={() => setRemoving(null)}
        />
      ) : null}
    </section>
  );
}

function PartnerRow({
  partner,
  number,
  first,
  last,
  onEdit,
  onRemove,
}: {
  partner: TeamPartner;
  number: number;
  first: boolean;
  last: boolean;
  onEdit: () => void;
  onRemove: () => void;
}) {
  const afterChange = useAfterChange();
  const toast = useToast();
  const path = `/team/website/partners/${partner.id}`;

  async function run(
    call: () => Promise<unknown>,
    message: string,
  ): Promise<void> {
    try {
      await call();
      await afterChange(message);
    } catch (failed) {
      toast(apiErrorMessage(failed), "error");
    }
  }

  const move = (direction: "up" | "down") =>
    run(
      () => apiFetch(`${path}/move`, { method: "POST", body: { direction } }),
      `${partner.name} moved ${direction}`,
    );

  const setShown = (shown: boolean) =>
    run(
      () =>
        apiFetch(path, {
          method: "POST",
          body: partnerFormData({ ...partnerForm(partner), shown }, null),
        }),
      shown
        ? `${partner.name} is on the website`
        : `${partner.name} is hidden from the website`,
    );

  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-[18px] border border-line-2 bg-[#FAFBFD] p-4 transition-colors hover:border-[#CBD5E4]">
      <span
        aria-hidden="true"
        className="inline-flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-soft text-[13px] font-bold text-navy"
      >
        {number}
      </span>
      <span className="flex h-14 w-[168px] shrink-0 items-center justify-center rounded-xl border border-line-2 bg-white px-3">
        {/* eslint-disable-next-line @next/next/no-img-element -- an uploaded logo of any size, from the backend */}
        <img
          src={logoSrc(partner)}
          alt={`${partner.name} logo`}
          className="max-h-9 w-auto max-w-full object-contain"
        />
      </span>
      <div className="min-w-0 flex-[1_1_220px]">
        <p className="truncate text-[15px] font-bold">{partner.name}</p>
        <a
          href={partner.websiteUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex max-w-full items-center gap-1 text-[13px] text-navy-700 hover:underline"
        >
          <span className="truncate">{hostOf(partner.websiteUrl)}</span>
          <ExternalLink aria-hidden="true" className="size-3 shrink-0" />
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
        {partner.tagline ? (
          <p className="truncate text-[13px] text-muted-foreground">
            {partner.tagline}
          </p>
        ) : null}
      </div>
      <LabelPill
        group="partnerVisibility"
        value={partner.shown ? "SHOWN" : "HIDDEN"}
      />
      <RowMenu label={`Actions for ${partner.name}`}>
        <RowMenuItem onSelect={onEdit}>Edit</RowMenuItem>
        <RowMenuItem disabled={first} onSelect={() => move("up")}>
          Move up
        </RowMenuItem>
        <RowMenuItem disabled={last} onSelect={() => move("down")}>
          Move down
        </RowMenuItem>
        <RowMenuItem onSelect={() => setShown(!partner.shown)}>
          {partner.shown ? "Hide from the website" : "Show on the website"}
        </RowMenuItem>
        <RowMenuItem danger onSelect={onRemove}>
          Remove
        </RowMenuItem>
      </RowMenu>
    </li>
  );
}

/**
 * The logo box in the partner dialog: the logo as it is now (or the one
 * just picked) and a button that opens the file picker. The Field's label
 * points at the button.
 */
function LogoPicker({
  current,
  picked,
  onPick,
}: {
  current: string | null;
  picked: { file: File; preview: string } | null;
  onPick: (file: File) => void;
}) {
  const field = useFieldProps({});
  const input = React.useRef<HTMLInputElement>(null);
  const shown = picked?.preview ?? current;
  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="flex h-[72px] w-[200px] items-center justify-center rounded-xl border border-dashed border-line-2 bg-white px-3">
        {shown ? (
          // eslint-disable-next-line @next/next/no-img-element -- the logo being uploaded, or the saved one
          <img
            src={shown}
            alt="The logo"
            className="max-h-12 w-auto max-w-full object-contain"
          />
        ) : (
          <ImageUp
            aria-hidden="true"
            className="size-6 text-muted-foreground"
            strokeWidth={1.8}
          />
        )}
      </span>
      <div className="flex min-w-0 flex-col gap-1">
        <Button
          type="button"
          variant="outline"
          {...field}
          onClick={() => input.current?.click()}
        >
          {shown ? "Replace logo" : "Choose logo"}
        </Button>
        {picked ? (
          <span className="max-w-[220px] truncate text-xs text-muted-foreground">
            {picked.file.name}
          </span>
        ) : null}
      </div>
      <input
        ref={input}
        type="file"
        accept={LOGO_ACCEPT}
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) onPick(file);
        }}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
      />
    </div>
  );
}

/** Add partner, or Edit partner when one is given. */
function PartnerDialog({
  partner,
  onClose,
}: {
  partner?: TeamPartner;
  onClose: () => void;
}) {
  const afterChange = useAfterChange();
  const [form, setForm] = React.useState<PartnerForm>(() =>
    partner ? partnerForm(partner) : emptyPartner,
  );
  const [picked, setPicked] = React.useState<{
    file: File;
    preview: string;
  } | null>(null);
  const [tried, setTried] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");
  const logo = picked?.file ?? null;
  const errors = tried ? partnerErrors(form, logo, Boolean(partner)) : {};

  // The picked logo's preview lives in the browser until the dialog closes.
  React.useEffect(
    () => () => {
      if (picked) URL.revokeObjectURL(picked.preview);
    },
    [picked],
  );

  const set =
    (key: "name" | "websiteUrl" | "tagline" | "description") =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm({ ...form, [key]: event.target.value });

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setTried(true);
    setError("");
    if (Object.keys(partnerErrors(form, logo, Boolean(partner))).length) {
      return;
    }
    setBusy(true);
    try {
      await apiFetch(
        partner
          ? `/team/website/partners/${partner.id}`
          : "/team/website/partners",
        { method: "POST", body: partnerFormData(form, logo) },
      );
      await afterChange(partner ? "Partner saved" : "Partner added");
      onClose();
    } catch (failed) {
      setError(apiErrorMessage(failed));
      setBusy(false);
    }
  }

  return (
    <Dialog open onOpenChange={(open) => (open ? null : onClose())}>
      <DialogContent>
        <DialogTitle>{partner ? "Edit partner" : "Add partner"}</DialogTitle>
        <DialogDescription>
          Shown on Home and About Us, with a link to their website.
        </DialogDescription>
        <form noValidate onSubmit={save} className="mt-5 flex flex-col gap-4">
          <Field label="Partner name" required error={errors.name}>
            <Input
              autoComplete="off"
              placeholder="Climate Consult"
              value={form.name}
              onChange={set("name")}
            />
          </Field>
          <Field
            label="Website"
            required
            error={errors.websiteUrl}
            hint="The logo and the card link here."
          >
            <Input
              type="url"
              inputMode="url"
              autoComplete="off"
              value={form.websiteUrl}
              onChange={set("websiteUrl")}
            />
          </Field>
          <Field
            label="Logo"
            required={!partner}
            error={errors.logo}
            hint="PNG, JPG or WebP, up to 1 MB. A wide logo on a clear or white background looks best."
          >
            <LogoPicker
              current={partner ? logoSrc(partner) : null}
              picked={picked}
              onPick={(file) =>
                setPicked({ file, preview: URL.createObjectURL(file) })
              }
            />
          </Field>
          <Field
            label="Short line (optional)"
            error={errors.tagline}
            hint={`On their card on About Us. Up to ${TAGLINE_MAX} characters.`}
          >
            <Input
              autoComplete="off"
              placeholder="When precision matters"
              value={form.tagline}
              onChange={set("tagline")}
            />
          </Field>
          <Field
            label="What they do (optional)"
            error={errors.description}
            hint={`${form.description.trim().length} of ${DESCRIPTION_MAX} characters`}
          >
            <Textarea
              rows={3}
              value={form.description}
              onChange={set("description")}
            />
          </Field>
          <Checkbox
            className="min-h-9 gap-3"
            checked={form.shown}
            onChange={(event) =>
              setForm({ ...form, shown: event.target.checked })
            }
          >
            Show on the website
          </Checkbox>
          {error ? <FormError>{error}</FormError> : null}
          <DialogFooter className="mt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={busy}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={busy}>
              {busy ? "Saving…" : partner ? "Save changes" : "Add partner"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function RemovePartnerDialog({
  partner,
  onClose,
}: {
  partner: TeamPartner;
  onClose: () => void;
}) {
  const afterChange = useAfterChange();
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");

  async function remove() {
    setBusy(true);
    setError("");
    try {
      await apiFetch(`/team/website/partners/${partner.id}/remove`, {
        method: "POST",
      });
      await afterChange("Partner removed");
      onClose();
    } catch (failed) {
      setError(apiErrorMessage(failed));
      setBusy(false);
    }
  }

  return (
    <Dialog open onOpenChange={(open) => (open ? null : onClose())}>
      <DialogContent>
        <DialogTitle>Remove {partner.name}?</DialogTitle>
        <DialogDescription>
          Their logo and card disappear from the website. To take them off for a
          while, choose Hide from the website instead.
        </DialogDescription>
        {error ? (
          <div className="mt-4">
            <FormError>{error}</FormError>
          </div>
        ) : null}
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button variant="danger" onClick={remove} disabled={busy}>
            {busy ? "Removing…" : "Remove"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

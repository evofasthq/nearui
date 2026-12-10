import { createSignal } from "solid-js";
import { ChevronDown } from "@lucide/solid";
import { Page } from "../../components/docs/Doc";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../../components/ui/collapsible/Collapsible";
import { Link } from "../../components/ui/link/Link";

export function CollapsiblePreview() {
  const [open, setOpen] = createSignal(false);

  return (
    <Page
      title="Collapsible"
      lede="A trigger and its region share one state; the caller can own that state or let the primitive keep it."
    >
      <div class="grid gap-4">
        <div>
          <p class="mb-2 text-sm text-muted">Controlled by this page. The trigger asks for a change instead of storing it.</p>
          <Collapsible
            open={open()}
            onOpenChange={setOpen}
            class="rounded-lg border border-border bg-surface"
          >
            <div class="p-2">
              <CollapsibleTrigger>
                <span class="flex flex-col items-start gap-0.5">
                  <span>Advanced invite rules</span>
                  <span class="text-sm font-normal text-muted">Who can join without an admin.</span>
                </span>
                <ChevronDown
                  size={16}
                  aria-hidden="true"
                  class={`shrink-0 text-muted transition-transform duration-[var(--aui-duration-instant)] ${open() ? "rotate-180" : ""}`}
                />
              </CollapsibleTrigger>
            </div>
            <CollapsibleContent class="border-t border-border px-2.5 pb-3 pt-3">
              <p class="text-sm">
                Links expire after seven days. Admins can review every pending invitation in the workspace log.
              </p>
              <ul class="mt-3 list-disc space-y-1 pl-5 text-sm">
                <li>Guests join with read-only access.</li>
                <li>An invitation can be revoked before it is accepted.</li>
              </ul>
            </CollapsibleContent>
          </Collapsible>
        </div>
        <p class="text-sm text-muted" aria-live="polite">
          Advanced invite rules are {open() ? "expanded" : "collapsed"}.
        </p>

        <div>
          <p class="mb-2 text-sm text-muted">Starts open and keeps its own state, so no signal is needed.</p>
          <Collapsible defaultOpen class="rounded-lg border border-border bg-surface">
            <div class="p-2">
              <CollapsibleTrigger>
                <span>Run log retention</span>
                <ChevronDown size={16} aria-hidden="true" class="shrink-0 text-muted" />
              </CollapsibleTrigger>
            </div>
            <CollapsibleContent class="border-t border-border px-2.5 pb-3 pt-3">
              <p class="text-sm">
                Run logs stay for 30 days. After that they roll into a weekly summary that keeps the counts and drops the
                step detail.
              </p>
            </CollapsibleContent>
          </Collapsible>
        </div>
      </div>
    </Page>
  );
}

export function LinkPreview() {
  return (
    <Page
      title="Link"
      lede="Links keep native anchor behavior while a tone, size and underline make their role clear."
    >
      <div class="grid gap-6">
        <p class="text-base text-muted">
          Read the <Link href="#page-top">release notes</Link> before changing a setting, or check the{" "}
          <Link href="#page-top" variant="muted" underline="always">
            component reference
          </Link>{" "}
          for the full prop list.
        </p>

        <div class="grid gap-4 sm:grid-cols-2">
          <div class="rounded-lg border border-border p-4">
            <h2 class="text-sm font-medium text-ink">Variants</h2>
            <div class="mt-3 flex flex-col items-start gap-2">
              <Link href="#page-top">Default</Link>
              <Link href="#page-top" variant="muted">
                Muted
              </Link>
              <Link href="#page-top" variant="danger">
                Danger
              </Link>
              <span class="text-base text-ink">
                A link that <Link href="#page-top" variant="inherit" underline="always">inherits its color</Link> from the
                sentence around it.
              </span>
            </div>
          </div>

          <div class="rounded-lg border border-border p-4">
            <h2 class="text-sm font-medium text-ink">Sizes and underline</h2>
            <div class="mt-3 flex flex-col items-start gap-2">
              <Link href="#page-top" size="sm">
                Small link
              </Link>
              <Link href="#page-top" size="md">
                Medium link
              </Link>
              <Link href="#page-top" size="lg">
                Large link
              </Link>
              <Link href="#page-top" underline="always">
                Always underlined
              </Link>
              <Link href="#page-top" underline="none">
                Never underlined
              </Link>
            </div>
          </div>
        </div>

        <p class="text-sm text-muted">
          External links open in a new tab and get a hardened rel:{" "}
          <Link href="https://developer.mozilla.org" external>
            MDN Web Docs
          </Link>
          .
        </p>
      </div>
    </Page>
  );
}

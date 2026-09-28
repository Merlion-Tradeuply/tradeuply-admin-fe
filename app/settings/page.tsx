import { GearSix } from "@phosphor-icons/react/dist/ssr";

import { PlatformSettingsManager } from "@/components/settings/platform-settings-manager";

export const metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <main className="px-5 py-8 sm:px-8 lg:px-10 lg:py-10 xl:px-12">
      <div className="flex items-start justify-between gap-5">
        <div>
          <p className="text-xs font-extrabold tracking-[0.18em] text-[var(--color-brand-hover)] uppercase">
            Growth configuration
          </p>
          <h1 className="mt-3 text-[length:var(--text-h1)] font-extrabold tracking-[-0.045em] text-[var(--color-ink)]">
            Settings
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 font-medium text-[var(--color-muted)]">
            Configure automatic signup rewards and control how new clients receive their wallet bonus.
          </p>
        </div>
        <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-[var(--color-brand-soft)] text-[var(--color-brand-hover)]">
          <GearSix aria-hidden="true" size={28} weight="duotone" />
        </span>
      </div>

      <PlatformSettingsManager />
    </main>
  );
}

"use client";

import { CheckCircle, Gift, Info, SpinnerGap, WarningCircle } from "@phosphor-icons/react";
import { useEffect, useMemo, useState, type FormEvent } from "react";

import { CustomSelect } from "@/components/ui/custom-select";
import type { AdminPlatformSettings } from "@/lib/api/types";
import { cn } from "@/lib/utils";
import { getPaymentMethods } from "@/services/payment-method.service";
import { getPlatformSettings, savePlatformSettings } from "@/services/platform-setting.service";
import { useAppSelector } from "@/store/hooks";

export function PlatformSettingsManager() {
  const user = useAppSelector((state) => state.auth.user);
  const canEdit = Boolean(user?.roles.includes("super-admin"));
  const [settings, setSettings] = useState<AdminPlatformSettings | null>(null);
  const [amount, setAmount] = useState("");
  const [assets, setAssets] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      getPlatformSettings(),
      getPaymentMethods({ category: "crypto", limit: 100, status: "active" }),
    ])
      .then(([configuration, methods]) => {
        if (!active) return;
        setSettings(configuration);
        setAmount(configuration.signupBonusAmountUsd);
        setAssets(Array.from(new Set(methods.methods.map((method) => method.asset).filter((asset): asset is string => Boolean(asset)))).sort());
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "Bonus configuration could not be loaded.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => { active = false; };
  }, []);

  const estimatedLabel = useMemo(() => {
    const usd = Number(amount);
    return Number.isFinite(usd) && usd > 0 ? `$${usd.toFixed(2)} USD` : "$0.00 USD";
  }, [amount]);

  const assetOptions = useMemo(
    () => [
      { label: "Select active cryptocurrency", value: "" },
      ...assets.map((asset) => ({ label: `${asset} wallet`, value: asset })),
    ],
    [assets],
  );

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!settings || !canEdit) return;
    const amountUsd = Number(amount);
    if (settings.signupBonusEnabled && (!Number.isFinite(amountUsd) || amountUsd < 0.01)) {
      setError("Enter a signup bonus of at least $0.01.");
      return;
    }
    if (settings.signupBonusEnabled && !settings.signupBonusAsset) {
      setError("Select the cryptocurrency wallet for signup bonuses.");
      return;
    }

    setError("");
    setMessage("");
    setIsSaving(true);
    try {
      const result = await savePlatformSettings({
        signupBonusAmountUsd: Number.isFinite(amountUsd) ? amountUsd : 0,
        signupBonusAsset: settings.signupBonusAsset,
        signupBonusEnabled: settings.signupBonusEnabled,
      });
      setSettings(result.data.settings);
      setAmount(result.data.settings.signupBonusAmountUsd);
      setMessage(result.message ?? "Bonus configuration saved successfully.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Bonus configuration could not be saved.");
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return <div className="mt-8 grid min-h-64 place-items-center rounded-[1.7rem] border border-[var(--color-border)] bg-white"><SpinnerGap className="animate-spin text-[var(--color-brand)]" size={30} /></div>;
  }
  if (!settings) {
    return <div className="mt-8 rounded-2xl border border-[#e8b9af] bg-[#fff4f1] p-5 text-sm font-bold text-[var(--color-danger)]">{error || "Bonus configuration could not be loaded."}</div>;
  }

  return (
    <form className="mt-8" onSubmit={save}>
      {error ? <div className="mb-4 flex items-center gap-3 rounded-2xl border border-[#e8b9af] bg-[#fff4f1] p-4 text-sm font-bold text-[var(--color-danger)]"><WarningCircle size={20} weight="fill" />{error}</div> : null}
      {message ? <div className="mb-4 flex items-center gap-3 rounded-2xl border border-[#a9dfc4] bg-[var(--color-brand-soft)] p-4 text-sm font-bold text-[var(--color-brand-hover)]"><CheckCircle size={20} weight="fill" />{message}</div> : null}

      <section className="overflow-hidden rounded-[1.7rem] border border-[var(--color-border)] bg-white shadow-[var(--shadow-card)]">
        <div className="flex flex-col gap-5 border-b border-[var(--color-border)] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div className="flex items-center gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[var(--color-brand-soft)] text-[var(--color-brand-hover)]"><Gift size={26} weight="duotone" /></span>
            <div>
              <h2 className="text-lg font-extrabold text-[var(--color-ink)]">New client signup bonus</h2>
              <p className="mt-1 text-xs leading-5 font-medium text-[var(--color-muted)]">Automatically credit a welcome bonus after email verification.</p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-3 self-end sm:self-auto">
            <span className={cn("min-w-9 text-right text-xs font-extrabold tracking-[0.12em]", settings.signupBonusEnabled ? "text-[var(--color-brand-hover)]" : "text-[var(--color-muted)]")}>
              {settings.signupBonusEnabled ? "ON" : "OFF"}
            </span>
            <button
              aria-checked={settings.signupBonusEnabled}
              aria-label="Toggle new client signup bonus"
              className={cn(
                "relative h-9 w-[4.25rem] shrink-0 rounded-full border p-1 shadow-inner transition-all duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--color-brand-soft)] disabled:cursor-not-allowed disabled:opacity-50",
                settings.signupBonusEnabled
                  ? "border-[var(--color-brand-hover)] bg-[var(--color-brand)]"
                  : "border-[#b9c8c2] bg-[#d9e2de]",
              )}
              disabled={!canEdit}
              onClick={() => { setSettings((current) => current ? { ...current, signupBonusEnabled: !current.signupBonusEnabled } : current); setError(""); setMessage(""); }}
              role="switch"
              type="button"
            >
              <span
                aria-hidden="true"
                className={cn(
                  "absolute left-1 top-1 size-7 rounded-full bg-white shadow-[0_2px_7px_rgba(3,26,59,0.22)] transition-transform duration-200",
                  settings.signupBonusEnabled ? "translate-x-8" : "translate-x-0",
                )}
              />
            </button>
          </div>
        </div>

        <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-7">
          <label className="text-sm font-extrabold text-[var(--color-ink)]">
            Bonus amount in USD
            <div className="relative mt-2">
              <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center font-extrabold text-[var(--color-muted)]">$</span>
              <input className="w-full rounded-xl border border-[var(--color-border)] bg-[#f8fbfa] py-3.5 pr-4 pl-8 font-semibold outline-none transition focus:border-[var(--color-brand)] focus:bg-white" disabled={!canEdit} inputMode="decimal" min="0" onChange={(event) => { setAmount(event.target.value); setError(""); setMessage(""); }} placeholder="25.00" step="0.01" type="number" value={amount} />
            </div>
          </label>
          <div className="text-sm font-extrabold text-[var(--color-ink)]">
            <p>Credit to cryptocurrency wallet</p>
            <CustomSelect
              ariaLabel="Credit to cryptocurrency wallet"
              className="mt-2"
              disabled={!canEdit || assets.length === 0}
              onChange={(value) => {
                setSettings((current) => current ? { ...current, signupBonusAsset: value || null } : current);
                setError("");
                setMessage("");
              }}
              options={assetOptions}
              value={settings.signupBonusAsset ?? ""}
            />
          </div>
        </div>

        <div className="mx-5 mb-5 flex items-start gap-3 rounded-2xl bg-[#f4f8f6] p-4 sm:mx-7 sm:mb-7">
          <Info className="mt-0.5 shrink-0 text-[var(--color-brand-hover)]" size={20} weight="duotone" />
          <p className="text-xs leading-6 font-medium text-[var(--color-muted)]">When enabled, each new registration captures a one-time {estimatedLabel} offer. After email verification, it is converted at the live rate into the selected crypto wallet. Existing clients are not credited automatically.</p>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-[var(--color-border)] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <p className="text-xs font-medium text-[var(--color-muted)]">Last updated {new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(new Date(settings.updatedAt))}</p>
          {canEdit ? <button className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--color-brand)] px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-[var(--color-brand-hover)] disabled:opacity-60" disabled={isSaving || (settings.signupBonusEnabled && assets.length === 0)} type="submit">{isSaving ? <SpinnerGap className="animate-spin" size={19} /> : <Gift size={19} weight="duotone" />}{isSaving ? "Saving bonus…" : "Save bonus configuration"}</button> : <p className="text-xs font-bold text-[var(--color-muted)]">Only a super administrator can change this configuration.</p>}
        </div>
      </section>
    </form>
  );
}

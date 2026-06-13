"use client";
import type { ProfileDTO } from "@/lib/types";
import { api } from "@/lib/client";
import { THEMES, FONTS, getTheme, type ButtonStyle } from "@/lib/themes";
import { ImageUpload } from "./ImageUpload";
import { useDebouncedSave, SaveStatus } from "./useDebouncedSave";

const BUTTON_STYLES: { key: ButtonStyle; label: string }[] = [
  { key: "rounded", label: "Rounded" },
  { key: "pill", label: "Pill" },
  { key: "square", label: "Square" },
  { key: "outline", label: "Outline" },
  { key: "shadow", label: "Shadow" },
];

/** Theme: preset grid + full custom overrides (background, buttons, colors, font). */
export function ThemePanel({
  profile,
  onPatch,
}: {
  profile: ProfileDTO;
  onPatch: (patch: Partial<ProfileDTO>) => void;
}) {
  const { state, schedule, flush } = useDebouncedSave();
  const base = getTheme(profile.themePreset);
  const effectiveButton = profile.buttonStyle ?? base.buttonStyle;
  const effectiveFont = profile.fontKey ?? base.fontKey;

  function save(patch: Partial<ProfileDTO>, immediate = false) {
    onPatch(patch);
    schedule(async () => {
      await api.updateProfile(profile.id, patch as Record<string, unknown>);
    });
    if (immediate) flush();
  }

  return (
    <div className="space-y-5">
      {/* presets */}
      <section className="card p-5">
        <div className="flex items-center justify-between mb-1">
          <h2 className="font-display font-bold text-ink">Theme</h2>
          <SaveStatus state={state} />
        </div>
        <p className="text-xs text-muted mb-4">
          Start from a preset, then tweak anything below. Every option is free.
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {THEMES.map((t) => {
            const active = profile.themePreset === t.key;
            return (
              <button
                key={t.key}
                onClick={() =>
                  save(
                    {
                      themePreset: t.key,
                      // reset overrides so the preset shows as designed
                      bgType: "preset",
                      bgColor: null,
                      bgGradient: null,
                      bgImage: null,
                      buttonStyle: null,
                      buttonColor: null,
                      buttonTextColor: null,
                      textColor: null,
                      fontKey: null,
                    },
                    true
                  )
                }
                className="text-left rounded-xl overflow-hidden border-2 transition-transform hover:scale-[1.02]"
                style={{
                  borderColor: active ? "var(--accent)" : "var(--line)",
                  boxShadow: active ? "0 0 0 2px var(--accent-soft)" : "none",
                }}
                aria-pressed={active}
              >
                <div className="h-16 flex items-center justify-center" style={{ background: t.background }}>
                  <span
                    className="text-xs font-semibold px-3 py-1.5"
                    style={{
                      background: t.buttonColor === "transparent" ? "rgba(255,255,255,0.12)" : t.buttonColor,
                      color: t.buttonTextColor,
                      border: `1px solid ${t.buttonBorder}`,
                      borderRadius:
                        t.buttonStyle === "pill" ? "999px" : t.buttonStyle === "square" ? "0" : "8px",
                    }}
                  >
                    Aa
                  </span>
                </div>
                <div className="px-2.5 py-1.5 bg-surface">
                  <div className="text-xs font-semibold text-ink">{t.name}</div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* background */}
      <section className="card p-5 space-y-4">
        <h3 className="font-semibold text-ink text-sm">Background</h3>
        <div className="flex flex-wrap gap-1.5">
          {(["preset", "color", "gradient", "image"] as const).map((bt) => (
            <button
              key={bt}
              className={`btn btn-sm capitalize ${profile.bgType === bt ? "btn-accent" : "btn-ghost"}`}
              onClick={() => save({ bgType: bt }, true)}
            >
              {bt}
            </button>
          ))}
        </div>
        {profile.bgType === "color" ? (
          <ColorField
            label="Background color"
            value={profile.bgColor ?? "#0f172a"}
            onChange={(v) => save({ bgColor: v })}
            onCommit={flush}
          />
        ) : null}
        {profile.bgType === "gradient" ? (
          <div>
            <label className="label">Gradient (CSS)</label>
            <input
              className="field field-mono"
              placeholder="linear-gradient(160deg, #ff7e5f, #7b2ff7)"
              value={profile.bgGradient ?? ""}
              onChange={(e) => save({ bgGradient: e.target.value })}
              onBlur={flush}
              spellCheck={false}
            />
            <div className="flex flex-wrap gap-1.5 mt-2">
              {GRADIENT_PRESETS.map((g) => (
                <button
                  key={g}
                  className="w-9 h-9 rounded-md border border-line"
                  style={{ background: g }}
                  onClick={() => save({ bgGradient: g }, true)}
                  aria-label="Use gradient"
                />
              ))}
            </div>
          </div>
        ) : null}
        {profile.bgType === "image" ? (
          <div>
            <label className="label">Background image</label>
            <ImageUpload
              value={profile.bgImage}
              onChange={(url) => save({ bgImage: url }, true)}
              shape="rect"
              label="image"
            />
            <p className="text-xs text-muted mt-2">A dark scrim is added automatically for legibility.</p>
          </div>
        ) : null}
      </section>

      {/* buttons */}
      <section className="card p-5 space-y-4">
        <h3 className="font-semibold text-ink text-sm">Buttons</h3>
        <div>
          <label className="label">Shape</label>
          <div className="flex flex-wrap gap-1.5">
            {BUTTON_STYLES.map((b) => (
              <button
                key={b.key}
                className={`btn btn-sm ${effectiveButton === b.key ? "btn-accent" : "btn-ghost"}`}
                onClick={() => save({ buttonStyle: b.key }, true)}
              >
                {b.label}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <ColorField
            label="Button color"
            value={profile.buttonColor ?? (base.buttonColor === "transparent" ? "#ffffff" : base.buttonColor)}
            onChange={(v) => save({ buttonColor: v })}
            onCommit={flush}
            allowReset={profile.buttonColor !== null}
            onReset={() => save({ buttonColor: null }, true)}
          />
          <ColorField
            label="Button text"
            value={profile.buttonTextColor ?? base.buttonTextColor}
            onChange={(v) => save({ buttonTextColor: v })}
            onCommit={flush}
            allowReset={profile.buttonTextColor !== null}
            onReset={() => save({ buttonTextColor: null }, true)}
          />
        </div>
      </section>

      {/* typography + text color */}
      <section className="card p-5 space-y-4">
        <h3 className="font-semibold text-ink text-sm">Typography</h3>
        <div>
          <label className="label">Font</label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {Object.entries(FONTS).map(([key, f]) => (
              <button
                key={key}
                className={`px-3 py-2 rounded-lg border text-sm transition-colors ${
                  effectiveFont === key ? "border-accent bg-accent-soft text-ink" : "border-line text-ink-soft hover:border-line-strong"
                }`}
                style={{ fontFamily: f.stack }}
                onClick={() => save({ fontKey: key }, true)}
              >
                {f.name}
              </button>
            ))}
          </div>
        </div>
        <ColorField
          label="Text color"
          value={profile.textColor ?? base.text}
          onChange={(v) => save({ textColor: v })}
          onCommit={flush}
          allowReset={profile.textColor !== null}
          onReset={() => save({ textColor: null }, true)}
        />
      </section>
    </div>
  );
}

const GRADIENT_PRESETS = [
  "linear-gradient(160deg, #ff7e5f, #feb47b)",
  "linear-gradient(165deg, #2af0ea, #5b2af0)",
  "linear-gradient(160deg, #7b2ff7, #f107a3)",
  "linear-gradient(180deg, #14392b, #0c241b)",
  "linear-gradient(160deg, #11998e, #38ef7d)",
  "linear-gradient(160deg, #0f0c29, #302b63, #24243e)",
];

function ColorField({
  label,
  value,
  onChange,
  onCommit,
  allowReset,
  onReset,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  onCommit: () => void;
  allowReset?: boolean;
  onReset?: () => void;
}) {
  // normalize to a hex the color input accepts; keep text input for any CSS color
  const hex = /^#[0-9a-fA-F]{6}$/.test(value) ? value : "#000000";
  return (
    <div>
      <label className="label flex items-center justify-between">
        <span>{label}</span>
        {allowReset && onReset ? (
          <button className="text-[0.65rem] text-accent hover:underline normal-case font-normal tracking-normal" onClick={onReset}>
            reset
          </button>
        ) : null}
      </label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={hex}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onCommit}
          className="w-9 h-9 rounded-md border border-line-strong cursor-pointer bg-transparent shrink-0"
          aria-label={label}
        />
        <input
          className="field field-mono !py-1.5"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onCommit}
          spellCheck={false}
        />
      </div>
    </div>
  );
}

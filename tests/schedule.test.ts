import { describe, it, expect } from "vitest";
import { isLive, scheduleState } from "@/lib/schedule";

const base = { enabled: true, archived: false, startsAt: null, endsAt: null };
const now = new Date("2026-06-13T12:00:00Z");
const hourAgo = new Date(now.getTime() - 3600_000);
const hourAhead = new Date(now.getTime() + 3600_000);
const dayAgo = new Date(now.getTime() - 86_400_000);
const dayAhead = new Date(now.getTime() + 86_400_000);

describe("isLive — the public-page visibility predicate", () => {
  it("an always-on enabled link is live", () => {
    expect(isLive(base, now)).toBe(true);
  });

  it("a disabled link is never live", () => {
    expect(isLive({ ...base, enabled: false }, now)).toBe(false);
  });

  it("an archived link is never live (even if enabled)", () => {
    expect(isLive({ ...base, archived: true }, now)).toBe(false);
  });

  it("a future-scheduled link is not live yet", () => {
    expect(isLive({ ...base, startsAt: hourAhead }, now)).toBe(false);
  });

  it("a link whose start has passed is live", () => {
    expect(isLive({ ...base, startsAt: hourAgo }, now)).toBe(true);
  });

  it("a link starting exactly now is live (inclusive lower bound)", () => {
    expect(isLive({ ...base, startsAt: now }, now)).toBe(true);
  });

  it("an ended link is not live", () => {
    expect(isLive({ ...base, endsAt: hourAgo }, now)).toBe(false);
  });

  it("a link ending exactly now is NOT live (exclusive upper bound)", () => {
    expect(isLive({ ...base, endsAt: now }, now)).toBe(false);
  });

  it("a link inside its window is live", () => {
    expect(isLive({ ...base, startsAt: dayAgo, endsAt: dayAhead }, now)).toBe(true);
  });

  it("a link before its window is not live", () => {
    expect(isLive({ ...base, startsAt: hourAhead, endsAt: dayAhead }, now)).toBe(false);
  });

  it("a link after its window is not live", () => {
    expect(isLive({ ...base, startsAt: dayAgo, endsAt: hourAgo }, now)).toBe(false);
  });
});

describe("scheduleState — the dashboard status label", () => {
  it("live for an enabled in-window link", () => {
    expect(scheduleState(base, now)).toBe("live");
  });
  it("disabled takes precedence over schedule", () => {
    expect(scheduleState({ ...base, enabled: false, startsAt: hourAhead }, now)).toBe("disabled");
  });
  it("archived takes precedence over everything", () => {
    expect(scheduleState({ ...base, archived: true, enabled: false }, now)).toBe("archived");
  });
  it("scheduled when start is in the future", () => {
    expect(scheduleState({ ...base, startsAt: hourAhead }, now)).toBe("scheduled");
  });
  it("ended when end is in the past", () => {
    expect(scheduleState({ ...base, endsAt: hourAgo }, now)).toBe("ended");
  });
});

/**
 * Link scheduling + visibility window logic.
 *
 * A link is *live on the public page* when ALL of these hold:
 *   - enabled
 *   - not archived
 *   - now >= startsAt (or no startsAt)
 *   - now <  endsAt   (or no endsAt)
 *
 * Layout blocks (header / text / embed) follow the same enable/schedule rules
 * so you can time-box a whole section. This is the single predicate used by the
 * public page, the redirect guard, and the tests — there is no second copy.
 */
export type Schedulable = {
  enabled: boolean;
  archived: boolean;
  startsAt: Date | null;
  endsAt: Date | null;
};

export function isLive(item: Schedulable, now: Date = new Date()): boolean {
  if (!item.enabled || item.archived) return false;
  const t = now.getTime();
  if (item.startsAt && item.startsAt.getTime() > t) return false; // not started yet
  if (item.endsAt && item.endsAt.getTime() <= t) return false; // already ended
  return true;
}

/** Human label for why a link is/isn't currently shown (dashboard hint). */
export function scheduleState(
  item: Schedulable,
  now: Date = new Date()
): "live" | "scheduled" | "ended" | "disabled" | "archived" {
  if (item.archived) return "archived";
  if (!item.enabled) return "disabled";
  const t = now.getTime();
  if (item.startsAt && item.startsAt.getTime() > t) return "scheduled";
  if (item.endsAt && item.endsAt.getTime() <= t) return "ended";
  return "live";
}

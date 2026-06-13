"use client";
import type { ProfileDTO } from "@/lib/types";
import { api } from "@/lib/client";
import { ImageUpload } from "./ImageUpload";
import { useDebouncedSave, SaveStatus } from "./useDebouncedSave";

/** Profile basics: avatar, display name, bio. */
export function ProfilePanel({
  profile,
  onPatch,
}: {
  profile: ProfileDTO;
  onPatch: (patch: Partial<ProfileDTO>) => void;
}) {
  const { state, schedule, flush } = useDebouncedSave();

  function update(patch: Partial<ProfileDTO>) {
    onPatch(patch);
    schedule(async () => {
      await api.updateProfile(profile.id, patch);
    });
  }

  function updateNow(patch: Partial<ProfileDTO>) {
    onPatch(patch);
    schedule(async () => {
      await api.updateProfile(profile.id, patch);
    });
    flush();
  }

  return (
    <section className="card p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display font-bold text-ink">Profile</h2>
        <SaveStatus state={state} />
      </div>

      <div className="space-y-4">
        <div>
          <label className="label">Avatar</label>
          <ImageUpload
            value={profile.avatar}
            onChange={(url) => updateNow({ avatar: url })}
            shape="circle"
            label="avatar"
          />
        </div>

        <div>
          <label className="label" htmlFor="displayName">
            Display name
          </label>
          <input
            id="displayName"
            className="field"
            value={profile.displayName}
            placeholder="Your name or brand"
            maxLength={120}
            onChange={(e) => update({ displayName: e.target.value })}
            onBlur={flush}
          />
        </div>

        <div>
          <label className="label" htmlFor="bio">
            Bio
          </label>
          <textarea
            id="bio"
            className="field"
            rows={3}
            value={profile.bio}
            placeholder="A line or two about you. Emoji welcome ✨"
            maxLength={600}
            onChange={(e) => update({ bio: e.target.value })}
            onBlur={flush}
          />
          <p className="text-xs text-muted mt-1 text-right">{profile.bio.length}/600</p>
        </div>
      </div>
    </section>
  );
}

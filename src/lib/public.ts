import { Prisma } from "@prisma/client";

/** A profile with its links + socials, as fetched for the public page. */
export type ProfileWithRelations = Prisma.ProfileGetPayload<{
  include: { links: true; socials: true };
}>;

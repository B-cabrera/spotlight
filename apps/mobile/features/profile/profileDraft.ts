import {
  editProfileSchema,
  type EditProfileRequest,
  type GenrePreferencesResponse,
  type UserProfileResponse,
} from '@spotlight/contracts';

export type ProfileDraft = {
  username: string;
  bio: string;
  genres: string[];
  /** A newly picked local image, or null to keep the current picture */
  pfpUri: string | null;
};

export type ProfileFieldErrors = Partial<Record<keyof EditProfileRequest, string>>;

export const preferredGenres = (preferences: GenrePreferencesResponse) =>
  preferences.filter((p) => p.isPreferred).map((p) => p.genre);

export const draftFromProfile = (
  profile: UserProfileResponse,
  preferences: GenrePreferencesResponse,
): ProfileDraft => ({
  username: profile.username ?? '',
  bio: profile.userBio ?? '',
  genres: preferredGenres(preferences),
  pfpUri: null,
});

/** The edit request for the fields where the draft differs from the saved profile. */
export function getProfileChanges(
  profile: UserProfileResponse,
  preferences: GenrePreferencesResponse,
  draft: ProfileDraft,
): EditProfileRequest {
  const saved = draftFromProfile(profile, preferences);
  const changes: EditProfileRequest = {};

  if (draft.username !== saved.username) changes.username = draft.username;

  const bio = draft.bio.trim();
  if (bio !== saved.bio.trim()) changes.bio = bio;

  const sameGenres =
    draft.genres.length === saved.genres.length &&
    draft.genres.every((genre) => saved.genres.includes(genre));
  if (!sameGenres) changes.genrePreferences = draft.genres;

  return changes;
}

/** The first contract error for each changed field, or null when the changes are valid. */
export function validateProfileChanges(changes: EditProfileRequest): ProfileFieldErrors | null {
  if (Object.keys(changes).length === 0) return null;

  const result = editProfileSchema.safeParse(changes);
  if (result.success) return null;

  const errors: ProfileFieldErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as keyof EditProfileRequest | undefined;
    if (field && !errors[field]) errors[field] = issue.message;
  }
  return errors;
}

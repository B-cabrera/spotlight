import type { GenrePreferencesResponse, UserProfileResponse } from '@spotlight/contracts';

export const mockProfile: UserProfileResponse = {
  userId: 'user-1',
  username: 'brenden',
  userBio: 'I like music',
  userCity: 'Austin',
  supporterCount: 12,
  supportingCount: 34,
  initPosts: [],
  pfpLink: null,
  totalPostCount: 5,
};

export const mockGenrePreferences: GenrePreferencesResponse = [
  { genre: 'Rock', isPreferred: true },
  { genre: 'Jazz', isPreferred: false },
];

/** Error bodies: a message, or the validator's list of messages on 400. */
export type ErrorResponse = string | { validationErrors: string[] };

/** `POST /auth/verify`, `POST /auth/refresh` */
export type SessionResponse = {
  userId: string;
  accessToken: string;
  refreshToken: string;
};

/** `GET /genres` */
export type GenresResponse = { genres: string[] };

/** `GET /me/profile` */
export type UserProfileResponse = {
  userId: string;
  /** null until the profile is completed */
  username: string | null;
  userBio: string | null;
  userCity: string | null;
  supporterCount: number;
  supportingCount: number;
  initPosts: {
    id: number;
    songId: number | null;
    artistId: string | null;
    caption: string | null;
    submittedTimestamp: string | null;
    spotlightedTimestamp: string | null;
  }[];
  pfpLink: string | null;
  totalPostCount: number;
};

/** `GET /me/preferences` */
export type GenrePreferencesResponse = { genre: string; isPreferred: boolean }[];

/** `GET /me/pfp/upload`, `PUT /me/profile` */
export type PfpUploadUrlResponse = { signedUrl: string; token: string; path: string };

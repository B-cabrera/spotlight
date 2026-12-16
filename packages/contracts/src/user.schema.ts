import { z } from 'zod';

export const bioSchema = z
  .string({
    invalid_type_error: 'Bio must be a string.',
  })
  .max(100, 'Bio must be no longer than 100 characters.')
  .optional();

export const completeProfileSchema = z.object({
  username: z
    .string({
      invalid_type_error: 'Username must be a string.',
      required_error: 'Username is required.',
    })
    .min(3, 'Username must be longer than 3 characters and shorter than 30')
    .max(30, 'Username must be longer than 3 characters and shorter than 30')
    .regex(/^[a-zA-Z0-9]+$/, 'Username must not contain spaces or special characters'),
  genrePreferences: z
    .array(
      z
        .string({
          invalid_type_error: 'Genre preferences must be an array of strings.',
        })
        .min(1)
        .max(20),
      {
        invalid_type_error: 'Genre preferences must be an array of strings.',
        required_error: 'Genre preferences are required.',
      },
    )
    .nonempty('Genre preferences should not be empty'), // not validating values here, will happen using db lookup table
  bio: bioSchema,
  city: z
    .string({
      invalid_type_error: 'City must be a string.',
      required_error: 'City is required.',
    })
    .regex(/^[a-zA-Z\u0080-\u024F]+(?:([ \-']|(\. ))[a-zA-Z\u0080-\u024F]+)*$/, 'Invalid city.'), // regex just validating city name
});

export const editProfileSchema = z
  .object({
    username: z
      .string({
        invalid_type_error: 'Username must be a string.',
      })
      .min(3, 'Username must be longer than 3 characters and shorter than 30')
      .max(30, 'Username must be longer than 3 characters and shorter than 30')
      .regex(/^[a-zA-Z0-9]+$/, 'Username must not contain spaces or special characters')
      .optional(),
    genrePreferences: z
      .array(
        z
          .string({
            invalid_type_error: 'Genre preferences must be an array of strings.',
          })
          .min(1)
          .max(20),
        {
          invalid_type_error: 'Genre preferences must be an array of strings.',
        },
      )
      .nonempty('Genre preferences should not be empty') // not validating values here, will happen using db lookup table
      .optional(),
    bio: bioSchema,
  })
  .refine(
    (req) => {
      for (const val of Object.values(req)) {
        if (val !== undefined) return true;
      }
      return false;
    },
    { message: 'One field has to present to edit profile' },
  );

export type CompleteProfileRequest = z.infer<typeof completeProfileSchema>;
export type EditProfileRequest = z.infer<typeof editProfileSchema>;

export type UserProfileResponse = {
  userID: string;
  username: string;
  userBio: string | null;
  userCity: string;
  supporterCount: number;
  supportingCount: number;
  initPosts: {
    id: number;
    artistId: string | null;
    genre: number | null;
    songId: number | null;
    submittedForSpotlight: boolean | null;
    submittedTimestamp: string | null;
    spotlightedTimestamp: string | null;
  }[];
  pfpLink: string | null;
  totalPostCount: number;
};

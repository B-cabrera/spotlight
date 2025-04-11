export enum AuthRoutes {
  SIGNUP = '/signup',
  VERIFY = '/verify',
  LOGIN = '/login',
}

export enum UserRoutes {
  COMPLETE_PROFILE = '/:id',
  GET_PROFILE = '/:id/profile',
  GET_GENRE_PREFERENCES = '/:id/preferences',
}

export enum BaseRoutes {
  GENRES = '/genres',
}

type RouteDefinition = {
  route: string;
  httpMethod: 'get' | 'post' | 'put' | 'delete' | 'patch';
};
type RouteDefinitions<T extends string> = Record<T, RouteDefinition>;

export const UserRoutesDefinitions: RouteDefinitions<
  | 'COMPLETE_PROFILE'
  | 'GET_PROFILE'
  | 'GET_GENRE_PREFERENCES'
  | 'EDIT_PROFILE'
  | 'GET_PFP_SIGNED_URL'
> = {
  GET_PROFILE: { route: '/:id/profile', httpMethod: 'get' },
  COMPLETE_PROFILE: { route: '/:id/profile', httpMethod: 'put' },
  EDIT_PROFILE: { route: '/:id/profile', httpMethod: 'patch' },
  GET_GENRE_PREFERENCES: { route: '/:id/preferences', httpMethod: 'get' },
  GET_PFP_SIGNED_URL: { route: '/:id/pfp/upload', httpMethod: 'get' },
};

export const AuthRoutesDefinitions: RouteDefinitions<'SIGNUP' | 'VERIFY' | 'LOGIN'> = {
  SIGNUP: { route: '/signup', httpMethod: 'post' },
  VERIFY: { route: '/verify', httpMethod: 'post' },
  LOGIN: { route: '/login', httpMethod: 'post' },
};

export const BaseRoutesDefinitions: RouteDefinitions<'GENRES'> = {
  GENRES: { route: '/genres', httpMethod: 'get' },
};

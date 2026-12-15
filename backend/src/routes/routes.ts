type RouteDefinition = {
  route: string;
  httpMethod: 'get' | 'post' | 'put' | 'delete' | 'patch';
};
type RouteDefinitions<T extends string> = Record<T, RouteDefinition>;

/**
 * Mounted at `/me`: routes that act on the signed-in caller. The caller comes from the verified
 * access token, so these routes take no user id.
 */
export const MeRoutesDefinitions: RouteDefinitions<
  | 'COMPLETE_PROFILE'
  | 'GET_PROFILE'
  | 'GET_GENRE_PREFERENCES'
  | 'EDIT_PROFILE'
  | 'GET_PFP_SIGNED_URL'
  | 'DELETE_ACCOUNT'
> = {
  GET_PROFILE: { route: '/profile', httpMethod: 'get' },
  COMPLETE_PROFILE: { route: '/profile', httpMethod: 'put' },
  EDIT_PROFILE: { route: '/profile', httpMethod: 'patch' },
  GET_GENRE_PREFERENCES: { route: '/preferences', httpMethod: 'get' },
  GET_PFP_SIGNED_URL: { route: '/pfp/upload', httpMethod: 'get' },
  DELETE_ACCOUNT: { route: '/', httpMethod: 'delete' },
};

export const AuthRoutesDefinitions: RouteDefinitions<
  'SIGNUP' | 'VERIFY' | 'LOGIN' | 'REFRESH' | 'LOGOUT'
> = {
  SIGNUP: { route: '/signup', httpMethod: 'post' },
  VERIFY: { route: '/verify', httpMethod: 'post' },
  LOGIN: { route: '/login', httpMethod: 'post' },
  REFRESH: { route: '/refresh', httpMethod: 'post' },
  LOGOUT: { route: '/logout', httpMethod: 'post' },
};

export const BaseRoutesDefinitions: RouteDefinitions<'GENRES'> = {
  GENRES: { route: '/genres', httpMethod: 'get' },
};

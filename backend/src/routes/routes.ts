type RouteDefinition = {
  route: string;
  httpMethod: 'get' | 'post' | 'put' | 'delete' | 'patch';
};
type RouteDefinitions<T extends string> = Record<T, RouteDefinition>;

export const UserRoutesDefinitions: RouteDefinitions<
  'COMPLETE_PROFILE' | 'GET_PROFILE' | 'GET_GENRE_PREFERENCES'
> = {
  GET_PROFILE: { route: '/:id/profile', httpMethod: 'get' },
  GET_GENRE_PREFERENCES: { route: '/:id/preferences', httpMethod: 'get' },
  COMPLETE_PROFILE: { route: '/:id/profile', httpMethod: 'put' },
};

export const AuthRoutesDefinitions: RouteDefinitions<'SIGNUP' | 'VERIFY' | 'LOGIN'> = {
  SIGNUP: { route: '/signup', httpMethod: 'post' },
  VERIFY: { route: '/verify', httpMethod: 'post' },
  LOGIN: { route: '/login', httpMethod: 'post' },
};

export const BaseRoutesDefinitions: RouteDefinitions<'GENRES'> = {
  GENRES: { route: '/genres', httpMethod: 'get' },
};

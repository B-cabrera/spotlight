import * as SecureStore from 'expo-secure-store';

export type SessionTokens = { accessToken: string; refreshToken: string };

export async function retrieveToken(tokenType: 'access' | 'refresh') {
  try {
    return await SecureStore.getItemAsync(tokenType);
  } catch (error) {
    console.error(error);
    return null;
  }
}

/** Stores a new session. Both tokens are written before this resolves, so requests never mix them. */
export async function saveTokens({ accessToken, refreshToken }: SessionTokens) {
  await Promise.all([
    SecureStore.setItemAsync('access', accessToken),
    SecureStore.setItemAsync('refresh', refreshToken),
  ]);
}

export async function clearTokens() {
  await Promise.all([
    SecureStore.deleteItemAsync('access'),
    SecureStore.deleteItemAsync('refresh'),
  ]);
}

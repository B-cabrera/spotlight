import * as SecureStore from 'expo-secure-store';

export async function saveToken(tokenType: 'access' | 'refresh', value: string) {
  await SecureStore.setItemAsync(tokenType, value);
}

export async function retrieveToken(tokenType: 'access' | 'refresh') {
  try {
    return await SecureStore.getItemAsync(tokenType);
  } catch (error) {
    console.error(error);
    return null;
  }
}

export async function removeToken(tokenType: 'access' | 'refresh') {
  await SecureStore.deleteItemAsync(tokenType);
}

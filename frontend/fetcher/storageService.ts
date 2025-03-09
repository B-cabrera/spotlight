import AsyncStorage from '@react-native-async-storage/async-storage';

type Keys = 'userId';

export async function storeInfo(key: Keys, value: string) {
  await AsyncStorage.setItem(key, value);
}

export async function retrieveInfo(key: Keys) {
  try {
    return await AsyncStorage.getItem(key);
  } catch (error) {
    console.error(error);
    return null;
  }
}

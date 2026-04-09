import AsyncStorage from "@react-native-async-storage/async-storage";

const DEFAULT_URL = "http://localhost:3002";

let _apiUrl: string | null = null;

export async function getApiUrl(): Promise<string> {
  if (_apiUrl) return _apiUrl;
  const stored = await AsyncStorage.getItem("server_url");
  _apiUrl = stored || DEFAULT_URL;
  return _apiUrl;
}

export async function setApiUrl(url: string): Promise<void> {
  _apiUrl = url;
  await AsyncStorage.setItem("server_url", url);
}

export function getApiUrlSync(): string {
  return _apiUrl || DEFAULT_URL;
}

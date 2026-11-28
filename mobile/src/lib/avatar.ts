import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';

const chave = (id: string) => 'avatar:' + id;

// A foto fica guardada neste aparelho (não vai para o servidor)
export async function lerAvatar(id: string): Promise<string | null> {
  try { return await AsyncStorage.getItem(chave(id)); } catch { return null; }
}
export async function escolherAvatar(id: string): Promise<string | null> {
  const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.4, base64: true });
  if (r.canceled || !r.assets || !r.assets[0] || !r.assets[0].base64) return null;
  const uri = 'data:image/jpeg;base64,' + r.assets[0].base64;
  await AsyncStorage.setItem(chave(id), uri);
  return uri;
}
export async function removerAvatar(id: string) { try { await AsyncStorage.removeItem(chave(id)); } catch {} }

import { Alert, Linking } from 'react-native';

/**
 * Opens a link in the browser / the app that handles it (Maps, Meet, PDF viewer).
 * Uses React Native's built-in Linking, so no extra library is needed.
 */
export async function openUrl(url: string) {
  try {
    await Linking.openURL(url);
  } catch {
    Alert.alert('Couldn’t open link', 'No app on this phone can open it.');
  }
}

/** Google Maps search for an address (opens the Maps app when installed). */
export const mapsUrl = (address: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;

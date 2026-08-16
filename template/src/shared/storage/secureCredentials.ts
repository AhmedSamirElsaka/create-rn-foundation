import { appIdentity } from '../config/appIdentity';
import * as Keychain from 'react-native-keychain';

const servicePrefix = `${appIdentity.iosBundleId}.secure`;

function serviceName(key: string): string {
  return `${servicePrefix}.${key}`;
}

export async function setSecureSecret(
  key: string,
  value: string,
): Promise<void> {
  if (!key.trim() || !value) {
    throw new Error('Secure secrets require a non-empty key and value.');
  }
  await Keychain.setGenericPassword(key, value, {
    service: serviceName(key),
    accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
}

export async function getSecureSecret(key: string): Promise<string | null> {
  const credentials = await Keychain.getGenericPassword({
    service: serviceName(key),
  });
  return credentials ? credentials.password : null;
}

export async function deleteSecureSecret(key: string): Promise<void> {
  await Keychain.resetGenericPassword({
    service: serviceName(key),
  });
}

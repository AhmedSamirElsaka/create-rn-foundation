import {
  deleteSecureSecret,
  getSecureSecret,
  setSecureSecret,
} from '../src/shared/storage/secureCredentials';

describe('secureCredentials', () => {
  it('stores and removes secrets outside Redux', async () => {
    await setSecureSecret('access-token', 'secret-value');

    await expect(getSecureSecret('access-token')).resolves.toBe('secret-value');

    await deleteSecureSecret('access-token');

    await expect(getSecureSecret('access-token')).resolves.toBeNull();
  });

  it('rejects empty keys', async () => {
    await expect(setSecureSecret('  ', 'value')).rejects.toThrow(/non-empty/);
  });
});

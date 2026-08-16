import { createHttpClient } from '../src/shared/api/httpClient';

describe('createHttpClient', () => {
  it('requires a real base URL', () => {
    expect(() => createHttpClient({ baseURL: '  ' })).toThrow(/baseURL/);
  });

  it('attaches a bearer token when a getter is provided', async () => {
    const client = createHttpClient({
      baseURL: 'https://api.example.test',
      getAccessToken: async () => 'token-123',
    });
    client.defaults.adapter = async config => ({
      data: {},
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    });

    const response = await client.get('/health');

    expect(response.config.headers.get('Authorization')).toBe(
      'Bearer token-123',
    );
  });
});

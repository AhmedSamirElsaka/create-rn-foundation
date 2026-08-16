import { getJson, mmkv, setJson } from '../src/shared/storage/mmkv';

describe('mmkv json helpers', () => {
  it('round-trips structured values', () => {
    setJson('prefs.filters', { open: true });

    expect(getJson('prefs.filters')).toEqual({ open: true });
  });

  it('returns undefined for missing or invalid JSON', () => {
    expect(getJson('missing')).toBeUndefined();
    mmkv.set('broken', '{');
    expect(getJson('broken')).toBeUndefined();
  });
});

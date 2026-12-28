import { describe, expect, it } from 'vitest';
import { indexNowBody, locsFromSitemap } from '../src/lib/indexnow';

describe('locsFromSitemap', () => {
  it('returns every <loc> in order', () => {
    const xml = '<urlset><url><loc>https://a.test/</loc></url><url><loc> https://a.test/b/ </loc></url></urlset>';
    expect(locsFromSitemap(xml)).toEqual(['https://a.test/', 'https://a.test/b/']);
  });

  it('decodes escaped ampersands', () => {
    expect(locsFromSitemap('<loc>https://a.test/?x=1&amp;y=2</loc>')).toEqual(['https://a.test/?x=1&y=2']);
  });

  it('is empty when there are no locations', () => {
    expect(locsFromSitemap('<urlset></urlset>')).toEqual([]);
  });
});

describe('indexNowBody', () => {
  it('names the host, the key and where the key file is', () => {
    expect(indexNowBody(['https://a.test/'], 'https://a.test', 'abc')).toEqual({
      host: 'a.test',
      key: 'abc',
      keyLocation: 'https://a.test/abc.txt',
      urlList: ['https://a.test/'],
    });
  });

  it('leaves out URLs on other hosts', () => {
    const body = indexNowBody(['https://a.test/', 'https://b.test/'], 'https://a.test', 'abc');
    expect(body?.urlList).toEqual(['https://a.test/']);
  });

  it('is undefined when there is nothing to send', () => {
    expect(indexNowBody(['https://b.test/'], 'https://a.test', 'abc')).toBeUndefined();
  });
});

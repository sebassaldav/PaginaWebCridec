
import {
  describe,
  expect,
  it
} from 'vitest';

import {
  extractYoutubeVideoId,
  getYoutubeVideoUrls
} from './youtube-url.util';

describe('YouTube URL utilities', () => {

  const videoId = '-V_aWyCJDnI';

  describe('extractYoutubeVideoId', () => {

    it.each([

      [
        'standard YouTube URL',
        `https://www.youtube.com/watch?v=${videoId}`
      ],

      [
        'YouTube URL without www',
        `https://youtube.com/watch?v=${videoId}`
      ],

      [
        'mobile YouTube URL',
        `https://m.youtube.com/watch?v=${videoId}`
      ],

      [
        'shortened URL',
        `https://youtu.be/${videoId}`
      ],

      [
        'embedded URL',
        `https://www.youtube.com/embed/${videoId}`
      ],

      [
        'Shorts URL',
        `https://www.youtube.com/shorts/${videoId}`
      ],

      [
        'live video URL',
        `https://www.youtube.com/live/${videoId}`
      ],

      [
        'privacy-enhanced URL',
        `https://www.youtube-nocookie.com/embed/${videoId}`
      ],

      [
        'URL with additional parameters',
        `https://youtu.be/${videoId}?si=example&t=10`
      ],

      [
        'URL with surrounding whitespace',
        `  https://youtu.be/${videoId}  `
      ]

    ])('should accept %s', (_, url) => {

      expect(extractYoutubeVideoId(url))
        .toBe(videoId);

    });

    it.each([

      ['null', null],

      ['undefined', undefined],

      ['empty string', ''],

      ['whitespace', '   '],

      ['invalid URL', 'not-a-url'],

      ['raw video ID', videoId],

      [
        'Facebook',
        'https://www.facebook.com/video/123'
      ],

      [
        'TikTok',
        'https://www.tiktok.com/video/123'
      ],

      [
        'Vimeo',
        'https://vimeo.com/123456'
      ],

      [
        'unknown domain',
        `https://example.com/watch?v=${videoId}`
      ],

      [
        'deceptive subdomain',
        `https://youtube.com.example.com/watch?v=${videoId}`
      ],

      [
        'deceptive domain',
        `https://fake-youtube.com/watch?v=${videoId}`
      ],

      [
        'HTTP protocol',
        `http://www.youtube.com/watch?v=${videoId}`
      ],

      [
        'JavaScript protocol',
        'javascript:alert(1)'
      ],

      [
        'URL credentials',
        `https://user:password@youtube.com/watch?v=${videoId}`
      ],

      [
        'custom port',
        `https://youtube.com:8080/watch?v=${videoId}`
      ],

      [
        'missing video ID',
        'https://www.youtube.com/watch'
      ],

      [
        'short video ID',
        'https://youtu.be/abc'
      ],

      [
        'long video ID',
        'https://youtu.be/abcdefghijkl'
      ],

      [
        'invalid video ID characters',
        'https://youtu.be/abc.defghij'
      ],

      [
        'channel URL',
        'https://www.youtube.com/@cridec'
      ],

      [
        'playlist URL',
        'https://www.youtube.com/playlist?list=123'
      ],

      [
        'unexpected shortened URL path',
        `https://youtu.be/${videoId}/extra`
      ],

      [
        'unexpected embedded URL path',
        `https://youtube.com/embed/${videoId}/extra`
      ],

      [
        'invalid privacy-enhanced URL',
        `https://youtube-nocookie.com/watch?v=${videoId}`
      ]

    ])('should reject %s', (_, url) => {

      expect(extractYoutubeVideoId(url))
        .toBeNull();

    });

  });

  describe('getYoutubeVideoUrls', () => {

    it('should generate canonical YouTube URLs', () => {

      const result = getYoutubeVideoUrls(
        `https://youtu.be/${videoId}`
      );

      expect(result).toEqual({

        videoId,

        watchUrl:
          `https://www.youtube.com/watch?v=${videoId}`,

        embedUrl:
          `https://www.youtube-nocookie.com/embed/${videoId}`,

        thumbnailUrl:
          `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`

      });

    });

    it('should remove unrelated URL parameters', () => {

      const result = getYoutubeVideoUrls(
        `https://youtube.com/watch?v=${videoId}&autoplay=1&si=test`
      );

      expect(result?.embedUrl).toBe(
        `https://www.youtube-nocookie.com/embed/${videoId}`
      );

    });

    it('should return null for invalid URLs', () => {

      expect(
        getYoutubeVideoUrls(
          'https://example.com/video'
        )
      ).toBeNull();

    });

    it('should return null for missing URLs', () => {

      expect(getYoutubeVideoUrls(null))
        .toBeNull();

    });

  });

});

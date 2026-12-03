export const withProtocol = (url: string) => (/^https?:\/\//i.test(url) ? url : `https://${url}`);

export const shortUrl = (url: string) =>
  url.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');

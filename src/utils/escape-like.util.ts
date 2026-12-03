// Maakt % en _ letterlijk in een (i)like-patroon.
export const escapeLike = (value: string): string => value.replace(/[\\%_]/g, '\\$&');

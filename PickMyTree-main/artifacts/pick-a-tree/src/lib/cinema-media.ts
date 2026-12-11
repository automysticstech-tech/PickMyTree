import release from './cinema-release.json';

export function mediaUrl(name: string, extension = 'webp') {
  return `${import.meta.env.BASE_URL}cinema/${release.revision}/${name}.${extension}`;
}

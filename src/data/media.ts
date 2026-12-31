import data from "./media.json";
import { artworks, films, type Manifest } from "./catalog";
export const media: Manifest = data;
export const creatives = artworks.flatMap((item) =>
  media.art[item.id] ? [{ ...item, ...media.art[item.id] }] : [],
);
export const clips = films.flatMap((item) =>
  media.clips[item.id] ? [{ ...item, ...media.clips[item.id] }] : [],
);

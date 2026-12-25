/** Every picture the scene needs: for phones and other small devices, and for the rest. */
const files = {
  sky: { small: "sky.webp", large: "sky.webp" },
  road: { small: "road-small.avif", large: "road.avif" },
  plants: { small: "plants-small.avif", large: "plants.avif" },
  people: { small: "people-small.avif", large: "people.avif" },
} as const;
export type ScenePicture = keyof typeof files;

export const scenePictures = Object.keys(files) as ScenePicture[];
export const pictureUrl = (name: ScenePicture, small: boolean) => `/images/scene/${files[name][small ? "small" : "large"]}`;

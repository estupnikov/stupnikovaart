import records from "../content/paintings.json";
export const paintings = records.map((art) => ({ ...art, url: art.slug + ".html" }));
export const artFor = (url) => paintings.find((art) => art.url === url);
export const currentArt = artFor(location.pathname.split("/").pop());

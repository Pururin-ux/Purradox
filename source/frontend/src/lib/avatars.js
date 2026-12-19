import { artImg, artThumbnail } from "./artifacts";

const classicArt = "/art/full-site-20261107";
const workshopArt = "/art/cast-reactions/20261127-profile";
const companionArt = "/art/cast-reactions/companion";

function responsivePortrait(src, widths, urlAtWidth) {
  const variants = widths.map(width => ({ url: urlAtWidth(width), width }));
  return {
    src,
    srcSet: variants.map(({ url, width }) => `${url} ${width}w`).join(", "),
    sources: [...new Set([...variants.map(({ url }) => url), src])],
  };
}

function portraitArt(base, fallbackSize = "") {
  const src = `${base}${fallbackSize ? `-${fallbackSize}` : ""}.webp`;
  return responsivePortrait(src, [96, 192, 320], width => `${base}-${width}.webp`);
}

export const AVATARS = [
  { id:"cat", label:"Любопытство", ...portraitArt(`${classicArt}/avatar-cat-notebook-v1`) },
  { id:"girl", label:"Своя идея", ...portraitArt(`${classicArt}/avatar-girl-spark-v1`) },
  { id:"prism", label:"Спектр", ...responsivePortrait(artImg("prism"), [180, 360], width => artThumbnail("prism", width)) },
  { id:"moon", label:"Пуррадокс", src:null },
  { id:"observer", label:"Звездочёт", src:`${workshopArt}/avatar-observer-320.webp` },
  { id:"static", label:"Электростатика", ...portraitArt(`${companionArt}/balloon`, 320) },
  { id:"listener", label:"На слух", ...portraitArt(`${companionArt}/fork`, 320) },
  { id:"compass", label:"Компас", ...portraitArt(`${workshopArt}/avatar-compass`, 320) },
];

export const isAvatarId = id => AVATARS.some(avatar => avatar.id === id);

import {continueRender, delayRender, staticFile} from "remotion";
import {useEffect, useState} from "react";

const fontFaces: {family: string; file: string; weight?: string; style?: string; stretch?: string}[] = [
  {family: "VB Archivo", file: "fonts/v1/archivo-normal-100-900.woff2", weight: "100 900", stretch: "62% 125%"},
  {family: "VB Instrument Serif", file: "fonts/v1/instrument-serif-latin-400-italic.woff2", style: "italic"},
  {family: "VB DM Mono", file: "fonts/v1/dmmono-normal-500.woff2", weight: "500"},
];

/** Loads the website fonts before the first frame renders. */
export const useWebsiteFonts = () => {
  const [handle] = useState(() => delayRender("Loading website fonts"));
  useEffect(() => {
    Promise.all(
      fontFaces.map((f) => {
        const face = new FontFace(f.family, `url(${staticFile(f.file)}) format("woff2")`, {
          weight: f.weight,
          style: f.style,
          stretch: f.stretch,
        });
        return face.load().then((loaded) => document.fonts.add(loaded));
      }),
    )
      .then(() => continueRender(handle))
      .catch((err) => {
        console.error(err);
        continueRender(handle);
      });
  }, [handle]);
};


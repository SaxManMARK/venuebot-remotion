/**
 * YouTube thumbnail for the AI assistant clip (Mark, 16 December 2026).
 * 1280 by 720, readable at phone size: three big words, one citron highlight,
 * one chat bubble as proof, the logo. Website look (see WebsiteClip.tsx).
 */
import {AbsoluteFill, Img, staticFile} from "remotion";
import {web} from "./WebsiteClip";
import {useWebsiteFonts} from "./fonts";

const bubble = (text: string, mine: boolean) => (
  <div
    style={{
      alignSelf: mine ? "flex-end" : "flex-start",
      maxWidth: 400,
      padding: "20px 24px",
      borderRadius: 26,
      borderBottomRightRadius: mine ? 8 : 26,
      borderBottomLeftRadius: mine ? 26 : 8,
      background: mine ? web.ink : web.white,
      color: mine ? web.white : web.ink,
      fontFamily: web.heading,
      fontWeight: 650,
      fontSize: 30,
      lineHeight: 1.25,
      boxShadow: "0 24px 40px -24px rgba(205, 50, 140, 0.55)",
    }}
  >
    {text}
  </div>
);

export const AssistantThumbnail = () => {
  useWebsiteFonts();
  return (
    <AbsoluteFill style={{background: web.pinkTint}}>
      <div style={{position: "absolute", left: 64, top: 70, width: 640}}>
        <div
          style={{
            fontFamily: web.mono,
            fontWeight: 500,
            fontSize: 26,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            color: web.body,
          }}
        >
          Your AI assistant
        </div>
        <div
          style={{
            marginTop: 18,
            fontFamily: web.heading,
            fontWeight: 900,
            fontStretch: "112%",
            letterSpacing: "-0.04em",
            lineHeight: 0.92,
            fontSize: 196,
            color: web.ink,
          }}
        >
          Just
          <br />
          <span style={{background: web.citron, padding: "0 0.1em", margin: "0 -0.04em"}}>ask.</span>
        </div>
        <div
          style={{
            marginTop: 34,
            fontFamily: web.heading,
            fontWeight: 700,
            fontSize: 40,
            lineHeight: 1.15,
            color: web.ink,
          }}
        >
          It does the work.
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          right: 56,
          top: 92,
          width: 470,
          display: "flex",
          flexDirection: "column",
          gap: 22,
        }}
      >
        {bubble("Show me every enquiry from the last 30 days", true)}
        {bubble("Here they are, by source and stage.", false)}
        {bubble("Invite Sarah and James to a viewing", true)}
      </div>
      <Img
        src={staticFile("brand/v1/logo-black.png")}
        style={{position: "absolute", right: 60, bottom: 46, width: 210}}
      />
    </AbsoluteFill>
  );
};

/**
 * YouTube thumbnails for the repurposed website clips (Mark, 16 December 2026).
 * Same layout as AssistantThumbnail: label, two big lines with one citron
 * highlight, a subline, one piece of proof on the right, the logo.
 */
import {AbsoluteFill, Img, staticFile} from "remotion";
import {web} from "./WebsiteClip";
import {useWebsiteFonts} from "./fonts";

type Proof =
  | {kind: "phone"; src: string}
  | {kind: "screen"; src: string; position?: string}
  | {kind: "chips"; items: string[]};

export type ThumbConfig = {
  background: string;
  label: string;
  line1: string;
  mark: string;
  sub: string;
  size: number;
  proof: Proof;
};

const shadow = "0 30px 50px -28px rgba(23, 19, 31, 0.45)";

const ProofBlock = ({proof}: {proof: Proof}) => {
  if (proof.kind === "phone") {
    return (
      <div
        style={{
          position: "absolute",
          right: 60,
          top: 48,
          width: 320,
          height: 560,
          borderRadius: 44,
          background: "#000",
          padding: 10,
          boxShadow: shadow,
          overflow: "hidden",
        }}
      >
        <Img
          src={staticFile(proof.src)}
          style={{width: "100%", height: "100%", objectFit: "cover", objectPosition: "top", borderRadius: 34}}
        />
      </div>
    );
  }
  if (proof.kind === "screen") {
    return (
      <div
        style={{
          position: "absolute",
          right: -90,
          top: 70,
          width: 600,
          height: 470,
          borderRadius: 24,
          background: web.white,
          boxShadow: shadow,
          overflow: "hidden",
        }}
      >
        <Img
          src={staticFile(proof.src)}
          style={{width: "100%", height: "100%", objectFit: "cover", objectPosition: proof.position ?? "left top"}}
        />
      </div>
    );
  }
  return (
    <div
      style={{
        position: "absolute",
        right: 56,
        top: 80,
        width: 440,
        display: "flex",
        flexDirection: "column",
        gap: 18,
      }}
    >
      {proof.items.map((t) => (
        <div
          key={t}
          style={{
            padding: "20px 28px",
            borderRadius: 999,
            background: web.white,
            color: web.ink,
            fontFamily: web.heading,
            fontWeight: 700,
            fontSize: 34,
            boxShadow: shadow,
            display: "flex",
            alignItems: "center",
            gap: 18,
          }}
        >
          <span style={{width: 18, height: 18, borderRadius: 999, background: web.hot, flex: "none"}} />
          {t}
        </div>
      ))}
    </div>
  );
};

export const WebsiteThumbnail = ({config}: {config: ThumbConfig}) => {
  useWebsiteFonts();
  const c = config;
  return (
    <AbsoluteFill style={{background: c.background}}>
      <div style={{position: "absolute", left: 64, top: 70, width: 700}}>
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
          {c.label}
        </div>
        <div
          style={{
            marginTop: 18,
            fontFamily: web.heading,
            fontWeight: 900,
            fontStretch: "112%",
            letterSpacing: "-0.04em",
            lineHeight: 0.95,
            fontSize: c.size,
            color: web.ink,
          }}
        >
          {c.line1}
          <br />
          <span style={{background: web.citron, padding: "0 0.1em", margin: "0 -0.04em"}}>{c.mark}</span>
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
          {c.sub}
        </div>
      </div>
      <ProofBlock proof={c.proof} />
      <Img
        src={staticFile("brand/v1/logo-black.png")}
        style={{position: "absolute", left: 64, bottom: 50, width: 190}}
      />
    </AbsoluteFill>
  );
};

export const thumbnails: Record<string, ThumbConfig> = {
  "Thumb-Answered": {
    background: web.sky,
    label: "Every wedding enquiry",
    line1: "Answered",
    mark: "in seconds.",
    sub: "Day or night.",
    size: 100,
    proof: {kind: "phone", src: "thumbs/phone-ask.png"},
  },
  "Thumb-Viewings": {
    background: web.apricot,
    label: "Venue viewings",
    line1: "Couples",
    mark: "book it.",
    sub: "Straight into your diary.",
    size: 150,
    proof: {kind: "phone", src: "thumbs/phone-confirmed.png"},
  },
  "Thumb-Team": {
    background: web.grey,
    label: "For the whole team",
    line1: "One source",
    mark: "of truth.",
    sub: "Everyone sees the same thing.",
    size: 120,
    proof: {kind: "chips", items: ["Every enquiry", "Every viewing", "Every note", "Every task"]},
  },
  "Thumb-Pipeline": {
    background: web.pinkTint,
    label: "Pipeline and automations",
    line1: "Your stages.",
    mark: "Automated.",
    sub: "Built around how you sell.",
    size: 92,
    proof: {kind: "screen", src: "thumbs/pipeline.png", position: "40% top"},
  },
  "Thumb-BuiltWithYou": {
    background: web.apricot,
    label: "Software with a service",
    line1: "We build it",
    mark: "with you.",
    sub: "You don't learn software.",
    size: 112,
    proof: {kind: "chips", items: ["We set it up", "We build the automations", "We stay involved"]},
  },
  "Thumb-Marketing": {
    background: "#EEE8FF",
    label: "Marketing add-on",
    line1: "Marketing,",
    mark: "one login.",
    sub: "From the same system.",
    size: 100,
    proof: {kind: "chips", items: ["Email", "Social posts", "Landing pages", "Blogs", "Review requests"]},
  },
  "Thumb-Channels": {
    background: web.sky,
    label: "Multi-Channel Engagement",
    line1: "Every",
    mark: "channel.",
    sub: "One AI, in your venue's voice.",
    size: 128,
    proof: {kind: "chips", items: ["Text", "WhatsApp", "Website chat", "Facebook", "Instagram"]},
  },
};

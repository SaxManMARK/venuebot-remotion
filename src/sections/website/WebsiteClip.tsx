/**
 * Short feature clips in the venuebot.io 2027 look (Mark, 16 December 2026:
 * "update the style guide for the video to be closer to the website look").
 *
 * The look follows venuebot-website/CLAUDE.md, "Design": white ground, tint
 * panels, ink type, Archivo headings (heavy, wide, tight), Instrument Serif
 * italic for the opener line, DM Mono uppercase labels, citron #D8F34A as a
 * highlighter behind one phrase at most, hot pink #FF62BC only on the button,
 * soft shadows tinted to the panel, 20 to 28px radii, no black outlines.
 * Motion is restrained: fades and short rises, nothing flashy.
 */
import {
  AbsoluteFill,
  Audio,
  Easing,
  Freeze,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import {Fragment} from "react";
import type {CSSProperties, ReactNode} from "react";
import {seconds} from "../../data/video";
import {useWebsiteFonts} from "./fonts";

export const web = {
  ink: "#17131F",
  body: "#3B3745",
  small: "#6E6979",
  citron: "#D8F34A",
  hot: "#FF62BC",
  white: "#FFFFFF",
  apricot: "#FFF0D9",
  pinkTint: "#FFE6F4",
  sky: "#E4F5FF",
  citronTint: "#F3FAD0",
  grey: "#F4F4F7",
  heading: "'VB Archivo', 'Helvetica Neue', Arial, sans-serif",
  lead: "'VB Instrument Serif', Georgia, serif",
  mono: "'VB DM Mono', 'Courier New', monospace",
};

export type Tint = "apricot" | "pinkTint" | "sky" | "citronTint" | "grey" | "white";

/** A heading with an optional highlighted phrase: before, [mark], after. */
export type MarkedText = {before?: string; mark?: string; after?: string};

export type ClipBeat =
  | {
      kind: "opener";
      from: number;
      until: number;
      label: string;
      lead?: string;
      heading: MarkedText;
    }
  | {
      kind: "screen";
      from: number;
      until: number;
      tint: Tint;
      /** Recording in public/, with the second it starts from. */
      video: {src: string; startFrom?: number};
      label: string;
      heading: MarkedText;
      /** Chat bubbles that land beside the recording, timed to the voiceover. */
      asks?: {text: string; at: number; note?: string}[];
      asksLabel?: string;
      /** Scale the recording from an origin, to crop something out of frame. */
      zoom?: {scale: number; origin: string};
    }
  | {
      kind: "phone";
      from: number;
      until: number;
      tint: Tint;
      label: string;
      heading: MarkedText;
      /** Phone recordings played one after another, at clip-timeline seconds. */
      clips: {src: string; at: number; startFrom?: number; length?: number}[];
      points?: {text: string; at: number; note?: string}[];
    }
  | {
      kind: "chips";
      from: number;
      until: number;
      tint: Tint;
      label?: string;
      heading: MarkedText;
      chips: {text: string; at: number; colour?: string; note?: string}[];
      columns?: number;
    }
  | {
      kind: "stat";
      from: number;
      until: number;
      tint: Tint;
      fig: string;
      caption: string;
      source: string;
      at?: number;
    }
  | {
      kind: "statement";
      from: number;
      until: number;
      tint: Tint;
      lead?: string;
      heading: MarkedText;
      headingAt?: number;
    }
  | {
      kind: "list";
      from: number;
      until: number;
      tint: Tint;
      lines: {text: string; at: number}[];
    }
  | {
      kind: "endcard";
      from: number;
      until: number;
      tint: Tint;
      heading: MarkedText;
      body: string;
      button: string;
      url: string;
    };

/** A slice of a voiceover file (from/to, in that file's seconds) placed at `at` in the clip. */
export type AudioSegment = {src: string; from: number; to: number; at: number};

export type WebsiteClipConfig = {
  id: string;
  audio: string | AudioSegment[];
  duration: number;
  beats: ClipBeat[];
};

const clamp = {extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const};
const ease = Easing.bezier(0.16, 1, 0.3, 1);

/** 0 to 1 over `len` seconds from `at`, eased out. */
const rise = (frame: number, at: number, len = 0.6) =>
  interpolate(frame, [seconds(at), seconds(at + len)], [0, 1], {...clamp, easing: ease});

/** Fades a beat in and out at its edges. */
const beatOpacity = (frame: number, from: number, until: number, end: number, edge = 0.45) =>
  interpolate(
    frame,
    [seconds(from), seconds(from + edge), seconds(until - edge), seconds(until)],
    [from === 0 ? 1 : 0, 1, 1, until >= end ? 1 : 0],
    clamp,
  );

const headingStyle: CSSProperties = {
  fontFamily: web.heading,
  fontWeight: 850,
  fontStretch: "110%",
  letterSpacing: "-0.035em",
  lineHeight: 1.02,
  color: web.ink,
  margin: 0,
};

const labelStyle: CSSProperties = {
  fontFamily: web.mono,
  fontWeight: 500,
  fontSize: 24,
  letterSpacing: "0.12em",
  textTransform: "uppercase",
  color: web.small,
};

const leadStyle: CSSProperties = {
  fontFamily: web.lead,
  fontStyle: "italic",
  fontWeight: 400,
  color: web.body,
  letterSpacing: "-0.01em",
};

/** The citron highlighter sweeps in behind the marked phrase. */
const Marked = ({text, frame, at, size}: {text: MarkedText; frame: number; at: number; size: number}) => {
  const sweep = interpolate(frame, [seconds(at + 0.25), seconds(at + 0.85)], [0, 100], {...clamp, easing: ease});
  return (
    <span style={{...headingStyle, fontSize: size}}>
      {text.before}
      {text.mark ? (
        <span
          style={{
            backgroundImage: `linear-gradient(${web.citron}, ${web.citron})`,
            backgroundRepeat: "no-repeat",
            backgroundSize: `${sweep}% 100%`,
            padding: "0 0.12em",
            margin: "0 -0.04em",
            boxDecorationBreak: "clone",
            WebkitBoxDecorationBreak: "clone",
          }}
        >
          {text.mark}
        </span>
      ) : null}
      {text.after}
    </span>
  );
};

const Rise = ({frame, at, children, distance = 28, style}: {frame: number; at: number; children: ReactNode; distance?: number; style?: CSSProperties}) => {
  const p = rise(frame, at);
  return <div style={{...style, opacity: p, transform: `translateY(${(1 - p) * distance}px)`}}>{children}</div>;
};

const Panel = ({tint, children}: {tint: Tint; children: ReactNode}) => (
  <AbsoluteFill style={{padding: 48}}>
    <div
      style={{
        position: "relative",
        flex: 1,
        borderRadius: 28,
        background: web[tint],
        overflow: "hidden",
      }}
    >
      {children}
    </div>
  </AbsoluteFill>
);

const Opener = ({beat, frame}: {beat: Extract<ClipBeat, {kind: "opener"}>; frame: number}) => (
  <AbsoluteFill style={{alignItems: "center", justifyContent: "center", textAlign: "center", padding: "0 200px"}}>
    <Rise frame={frame} at={beat.from + 0.1} distance={14}>
      <span style={labelStyle}>{beat.label}</span>
    </Rise>
    {beat.lead ? (
      <Rise frame={frame} at={beat.from + 0.3} style={{marginTop: 28}}>
        <span style={{...leadStyle, fontSize: 60}}>{beat.lead}</span>
      </Rise>
    ) : null}
    <Rise frame={frame} at={beat.from + 0.45} style={{marginTop: 12}}>
      <Marked text={beat.heading} frame={frame} at={beat.from + 0.45} size={116} />
    </Rise>
  </AbsoluteFill>
);

const Screen = ({beat, frame}: {beat: Extract<ClipBeat, {kind: "screen"}>; frame: number}) => {
  const card = rise(frame, beat.from + 0.15, 0.8);
  return (
    <Panel tint={beat.tint}>
      <div style={{position: "absolute", left: 72, top: 84, width: 560}}>
        <Rise frame={frame} at={beat.from + 0.1} distance={14}>
          <span style={labelStyle}>{beat.label}</span>
        </Rise>
        <Rise frame={frame} at={beat.from + 0.3} style={{marginTop: 22}}>
          <Marked text={beat.heading} frame={frame} at={beat.from + 0.3} size={68} />
        </Rise>
        {beat.asks?.length ? (
          <div style={{marginTop: 54, display: "flex", flexDirection: "column", gap: 20}}>
            {beat.asksLabel ? (
              <Rise frame={frame} at={beat.asks[0].at - 0.3} distance={10}>
                <span style={{...labelStyle, fontSize: 20}}>{beat.asksLabel}</span>
              </Rise>
            ) : null}
            {beat.asks.map((ask) => (
              <Rise frame={frame} at={ask.at} key={ask.text} distance={22}>
                <div
                  style={{
                    background: web.white,
                    borderRadius: 24,
                    borderBottomLeftRadius: 8,
                    padding: "20px 26px",
                    boxShadow: "0 22px 40px -26px rgba(205, 50, 140, 0.45)",
                  }}
                >
                  <span style={{fontFamily: web.heading, fontWeight: 600, fontSize: 30, lineHeight: 1.3, color: web.ink}}>
                    {ask.text}
                  </span>
                  {ask.note ? (
                    <span style={{...labelStyle, display: "block", marginTop: 10, fontSize: 18, color: web.small}}>
                      {ask.note}
                    </span>
                  ) : null}
                </div>
              </Rise>
            ))}
          </div>
        ) : null}
      </div>
      <div
        style={{
          position: "absolute",
          right: 64,
          top: "50%",
          width: 1040,
          height: 654,
          borderRadius: 24,
          overflow: "hidden",
          background: web.white,
          opacity: card,
          transform: `translateY(calc(-50% + ${(1 - card) * 40}px))`,
          boxShadow: "0 40px 80px -40px rgba(205, 50, 140, 0.5), 0 10px 24px -14px rgba(23, 19, 31, 0.18)",
        }}
      >
        <Sequence from={seconds(beat.from)} durationInFrames={seconds(beat.until - beat.from)} layout="none">
          <OffthreadVideo
            muted
            src={staticFile(beat.video.src)}
            startFrom={seconds(beat.video.startFrom ?? 0)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "50% 0%",
              transform: beat.zoom ? `scale(${beat.zoom.scale})` : undefined,
              transformOrigin: beat.zoom?.origin,
            }}
          />
        </Sequence>
      </div>
    </Panel>
  );
};

const Statement = ({beat, frame}: {beat: Extract<ClipBeat, {kind: "statement"}>; frame: number}) => {
  const at = beat.headingAt ?? beat.from + 0.4;
  return (
    <Panel tint={beat.tint}>
      <AbsoluteFill style={{alignItems: "center", justifyContent: "center", textAlign: "center", padding: "0 220px"}}>
        {beat.lead ? (
          <Rise frame={frame} at={beat.from + 0.2}>
            <span style={{...leadStyle, fontSize: 64}}>{beat.lead}</span>
          </Rise>
        ) : null}
        <Rise frame={frame} at={at} style={{marginTop: 22}}>
          <Marked text={beat.heading} frame={frame} at={at} size={104} />
        </Rise>
      </AbsoluteFill>
    </Panel>
  );
};

const List = ({beat, frame}: {beat: Extract<ClipBeat, {kind: "list"}>; frame: number}) => (
  <Panel tint={beat.tint}>
    <AbsoluteFill style={{justifyContent: "center", paddingLeft: 260, gap: 26}}>
      {beat.lines.map((line) => (
        <Rise frame={frame} at={line.at} key={line.text} distance={22}>
          <div style={{display: "flex", alignItems: "center", gap: 34}}>
            <span
              style={{
                width: 62,
                height: 62,
                borderRadius: "50%",
                background: web.citron,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                flex: "none",
              }}
            >
              <span style={{width: 26, height: 3, background: web.ink, borderRadius: 2}} />
            </span>
            <span style={{...headingStyle, fontSize: 96}}>{line.text}</span>
          </div>
        </Rise>
      ))}
    </AbsoluteFill>
  </Panel>
);

const EndCard = ({beat, frame}: {beat: Extract<ClipBeat, {kind: "endcard"}>; frame: number}) => (
  <Panel tint={beat.tint}>
    <AbsoluteFill style={{alignItems: "center", justifyContent: "center", textAlign: "center", padding: "0 160px"}}>
      <Rise frame={frame} at={beat.from + 0.1} distance={14}>
        <Img src={staticFile("brand/v1/logo-black.png")} style={{width: 300}} />
      </Rise>
      <Rise frame={frame} at={beat.from + 0.35} style={{marginTop: 46}}>
        <Marked text={beat.heading} frame={frame} at={beat.from + 0.35} size={84} />
      </Rise>
      <Rise frame={frame} at={beat.from + 0.6} style={{marginTop: 26}}>
        <span style={{fontFamily: web.heading, fontWeight: 400, fontSize: 36, lineHeight: 1.4, color: web.body}}>{beat.body}</span>
      </Rise>
      <Rise frame={frame} at={beat.from + 0.85} style={{marginTop: 50, display: "flex", alignItems: "center", gap: 34}}>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            height: 92,
            padding: "0 52px",
            borderRadius: 999,
            background: web.hot,
            color: web.ink,
            fontFamily: web.heading,
            fontWeight: 800,
            fontSize: 38,
            boxShadow: "0 22px 44px -18px rgba(255, 98, 188, 0.75)",
          }}
        >
          {beat.button}
        </span>
        <span style={{...labelStyle, fontSize: 28, color: web.ink}}>{beat.url}</span>
      </Rise>
    </AbsoluteFill>
  </Panel>
);

const Card = ({text, note}: {text: string; note?: string}) => (
  <div
    style={{
      background: web.white,
      borderRadius: 24,
      borderBottomLeftRadius: 8,
      padding: "20px 26px",
      boxShadow: "0 22px 40px -26px rgba(205, 50, 140, 0.45)",
    }}
  >
    <span style={{fontFamily: web.heading, fontWeight: 600, fontSize: 30, lineHeight: 1.3, color: web.ink}}>{text}</span>
    {note ? <span style={{...labelStyle, display: "block", marginTop: 10, fontSize: 18}}>{note}</span> : null}
  </div>
);

const Phone = ({beat, frame}: {beat: Extract<ClipBeat, {kind: "phone"}>; frame: number}) => {
  const card = rise(frame, beat.from + 0.15, 0.8);
  const screenW = 430;
  const screenH = 808;
  return (
    <Panel tint={beat.tint}>
      <div style={{position: "absolute", left: 96, top: 110, width: 820}}>
        <Rise frame={frame} at={beat.from + 0.1} distance={14}>
          <span style={labelStyle}>{beat.label}</span>
        </Rise>
        <Rise frame={frame} at={beat.from + 0.3} style={{marginTop: 22}}>
          <Marked text={beat.heading} frame={frame} at={beat.from + 0.3} size={84} />
        </Rise>
        {beat.points?.length ? (
          <div style={{marginTop: 54, display: "flex", flexDirection: "column", gap: 20, width: 660}}>
            {beat.points.map((point) => (
              <Rise frame={frame} at={point.at} key={point.text} distance={22}>
                <Card text={point.text} note={point.note} />
              </Rise>
            ))}
          </div>
        ) : null}
      </div>
      <div
        style={{
          position: "absolute",
          right: 210,
          top: "50%",
          width: screenW + 24,
          height: screenH + 24,
          padding: 12,
          borderRadius: 64,
          background: web.white,
          opacity: card,
          transform: `translateY(calc(-50% + ${(1 - card) * 40}px))`,
          boxShadow: "0 40px 80px -40px rgba(205, 50, 140, 0.5), 0 10px 24px -14px rgba(23, 19, 31, 0.18)",
        }}
      >
        <div style={{position: "relative", width: screenW, height: screenH, borderRadius: 52, overflow: "hidden", background: "#000"}}>
          {beat.clips.map((clip, i) => {
            const next = beat.clips[i + 1]?.at ?? beat.until;
            const span = next - clip.at;
            const plays = clip.length ? Math.min(span, clip.length - (clip.startFrom ?? 0)) : span;
            const videoStyle: CSSProperties = {position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover"};
            return (
              <Fragment key={clip.src + clip.at}>
                <Sequence from={seconds(clip.at)} durationInFrames={Math.max(1, seconds(plays))} layout="none">
                  <OffthreadVideo muted src={staticFile(clip.src)} startFrom={seconds(clip.startFrom ?? 0)} style={videoStyle} />
                </Sequence>
                {span > plays ? (
                  /* The recording has ended: hold its last frame until the next clip. */
                  <Sequence from={seconds(clip.at + plays)} durationInFrames={Math.max(1, seconds(span - plays))} layout="none">
                    <Freeze frame={seconds((clip.startFrom ?? 0) + plays) - 2}>
                      <OffthreadVideo muted src={staticFile(clip.src)} style={videoStyle} />
                    </Freeze>
                  </Sequence>
                ) : null}
              </Fragment>
            );
          })}
        </div>
      </div>
    </Panel>
  );
};

const Chips = ({beat, frame}: {beat: Extract<ClipBeat, {kind: "chips"}>; frame: number}) => {
  const columns = beat.columns ?? 3;
  return (
    <Panel tint={beat.tint}>
      <AbsoluteFill style={{justifyContent: "center", padding: "0 110px"}}>
        {beat.label ? (
          <Rise frame={frame} at={beat.from + 0.1} distance={14}>
            <span style={labelStyle}>{beat.label}</span>
          </Rise>
        ) : null}
        <Rise frame={frame} at={beat.from + 0.3} style={{marginTop: 22}}>
          <Marked text={beat.heading} frame={frame} at={beat.from + 0.3} size={84} />
        </Rise>
        <div style={{marginTop: 70, display: "grid", gridTemplateColumns: `repeat(${columns}, 1fr)`, gap: 26}}>
          {beat.chips.map((chip) => (
            <Rise frame={frame} at={chip.at} key={chip.text} distance={22}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 22,
                  minHeight: 112,
                  background: web.white,
                  borderRadius: 24,
                  padding: "18px 28px",
                  boxShadow: "0 22px 40px -28px rgba(23, 19, 31, 0.3)",
                }}
              >
                <span style={{width: 34, height: 34, borderRadius: "50%", flex: "none", background: chip.colour ?? web.citron}} />
                <span style={{display: "flex", flexDirection: "column"}}>
                  <span style={{fontFamily: web.heading, fontWeight: 700, fontStretch: "105%", fontSize: 38, lineHeight: 1.15, color: web.ink}}>
                    {chip.text}
                  </span>
                  {chip.note ? <span style={{...labelStyle, fontSize: 18, marginTop: 8}}>{chip.note}</span> : null}
                </span>
              </div>
            </Rise>
          ))}
        </div>
      </AbsoluteFill>
    </Panel>
  );
};

const Stat = ({beat, frame}: {beat: Extract<ClipBeat, {kind: "stat"}>; frame: number}) => {
  const at = beat.at ?? beat.from + 0.3;
  return (
    <Panel tint={beat.tint}>
      <AbsoluteFill style={{alignItems: "center", justifyContent: "center", textAlign: "center", padding: "0 220px"}}>
        <Rise frame={frame} at={at}>
          <Marked text={{mark: beat.fig}} frame={frame} at={at} size={250} />
        </Rise>
        <Rise frame={frame} at={at + 0.35} style={{marginTop: 34}}>
          <span style={{fontFamily: web.heading, fontWeight: 600, fontSize: 52, lineHeight: 1.25, color: web.ink}}>{beat.caption}</span>
        </Rise>
        <Rise frame={frame} at={at + 0.6} style={{marginTop: 30}}>
          <span style={{...labelStyle, fontSize: 20}}>{beat.source}</span>
        </Rise>
      </AbsoluteFill>
    </Panel>
  );
};

const VoiceOver = ({audio}: {audio: WebsiteClipConfig["audio"]}) => {
  if (typeof audio === "string") return <Audio src={staticFile(audio)} />;
  return (
    <>
      {audio.map((seg) => {
        const len = seconds(seg.to - seg.from);
        const fade = 2;
        return (
          <Sequence key={seg.src + seg.from} from={seconds(seg.at)} durationInFrames={len} layout="none">
            <Audio
              src={staticFile(seg.src)}
              startFrom={seconds(seg.from)}
              endAt={seconds(seg.to)}
              volume={(f) => interpolate(f, [0, fade, len - fade, len], [0, 1, 1, 0], clamp)}
            />
          </Sequence>
        );
      })}
    </>
  );
};

export const WebsiteClip = ({config}: {config: WebsiteClipConfig}) => {
  useWebsiteFonts();
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{backgroundColor: web.white}}>
      <VoiceOver audio={config.audio} />
      {config.beats.map((beat, index) => {
        if (frame < seconds(beat.from) - 1 || frame > seconds(beat.until) + 1) return null;
        const opacity = beatOpacity(frame, beat.from, beat.until, config.duration);
        return (
          <AbsoluteFill key={index} style={{opacity}}>
            {beat.kind === "opener" ? <Opener beat={beat} frame={frame} /> : null}
            {beat.kind === "screen" ? <Screen beat={beat} frame={frame} /> : null}
            {beat.kind === "statement" ? <Statement beat={beat} frame={frame} /> : null}
            {beat.kind === "list" ? <List beat={beat} frame={frame} /> : null}
            {beat.kind === "endcard" ? <EndCard beat={beat} frame={frame} /> : null}
            {beat.kind === "phone" ? <Phone beat={beat} frame={frame} /> : null}
            {beat.kind === "chips" ? <Chips beat={beat} frame={frame} /> : null}
            {beat.kind === "stat" ? <Stat beat={beat} frame={frame} /> : null}
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};

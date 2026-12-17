import {
  AbsoluteFill,
  Audio,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import type {CSSProperties} from "react";
import {seconds} from "../data/video";
import {font, ground} from "../theme";
import {useWebsiteFonts} from "./website/fonts";
import {HeadlineReveal, LightMotes, drift, reveal} from "./StudioAI";
import {beatRenderers} from "./ConvertBeats";
import {careBeatRenderers} from "./CareBeats";

const allBeatRenderers = {...beatRenderers, ...careBeatRenderers};

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

export type ModuleClip = {
  src: string;
  at: number;
  until: number;
  /** Crops the macOS desktop out of wide shots. 1 = modal/zoomed source. */
  zoom: number;
  /** Where the zoom aims, e.g. "50% 36%" to focus an upper-page banner. Default "50% 46%". */
  origin?: string;
  /** "contain" letterboxes the full frame inside the card (for full-width statements). Default "cover". */
  fit?: "cover" | "contain";
  /** "phone" renders in the right-side phone bezel instead of the wide screen card. */
  mode?: "screen" | "phone";
};

export type ChipGroup = {
  from: number;
  until: number;
  chips: {label: string; at: number}[];
};

export type StampLine = {
  text: string;
  at: number;
  /** Typographic voice for editorial variety. */
  variant?: "serif" | "serif-italic" | "caps" | "thin-caps" | "display" | "button" | "chip" | "mono";
  /** Render this line as an image (staticFile path) instead of text, e.g. a wordmark. */
  image?: string;
  imageWidth?: number;
  /** Extra space above this line, in px (e.g. to separate a call to action). */
  space?: number;
};

export type Stamp = {
  from: number;
  until: number;
  lines: StampLine[];
  /** "dim" floats lines over a porcelain wash on the recording; "full" hides the recording. */
  mode?: "dim" | "full";
  /** Brand image (staticFile path) shown above the lines, e.g. an end-card logo lockup. */
  logo?: string;
};

export type BeatEvent = {
  id: string;
  at: number;
  /** Display copy for callout-style beats. */
  label?: string;
  /** Typographic treatment for callout-style beats. */
  variant?: string;
};

/** A bespoke animated beat (clock, timeline, ...) rendered by the registry in ConvertBeats. */
export type SectionBeat = {
  type:
    | "after-hours-clock"
    | "nurture-timeline"
    | "side-callouts"
    | "tour-diary"
    | "channel-grid"
    | "care-scatter-collapse"
    | "three-product-lockup"
    | "evolving-cadence"
    | "white-glove"
    | "no-limits";
  from: number;
  until: number;
  /** Word-timed anchors the beat component reads by id. */
  events?: BeatEvent[];
};

export type Spotlight = {
  from: number;
  until: number;
  /** Region in 1920x1080 stage coordinates. */
  left: number;
  top: number;
  width: number;
  height: number;
};

export type ModuleSectionConfig = {
  id: string;
  moduleNumber: string;
  title: string;
  tagline: string;
  /** Product name for the kicker/header, e.g. "Convert". Default "Studio AI". */
  product?: string;
  /** Accent theme class suffix, e.g. "convert" applies .theme-convert overrides. */
  theme?: string;
  /** Background plate (staticFile path). Default is the Studio AI planning-table plate. */
  plate?: string;
  /** Bespoke animated beats for editorial sections without recordings. */
  beats?: SectionBeat[];
  audio: string;
  /** Additional VO files for sections recorded in multiple parts. `at` in seconds. */
  audioMore?: {src: string; at: number}[];
  /** Total section length in seconds (VO + clean tail). */
  duration: number;
  /** Visual look: "2027" applies the venuebot.io style (styles-2027*.css). Default is the June 2026 look. */
  look?: "2027";
  /** When the chapter overlay finishes fading and the recording owns the frame. */
  chapterUntil: number;
  clips: ModuleClip[];
  /** Holding slate for recording-led sections awaiting captures: renders a
   *  "screen capture to be added" card over the full VO so timing/pacing can be
   *  reviewed before the footage exists. Ignored once `clips` are present. */
  placeholder?: boolean;
  chipGroups?: ChipGroup[];
  stamps?: Stamp[];
  /** Dim the frame around a region of the recording and ring it with a warm glow. */
  spotlights?: Spotlight[];
  closing?: {text: string; at: number};
};

const crossfade = 0.45;

const lineStyle: Record<NonNullable<StampLine["variant"]>, CSSProperties> = {
  serif: {fontFamily: font.title, fontWeight: 800},
  "serif-italic": {fontFamily: font.lead, fontWeight: 700, fontStyle: "italic"},
  caps: {fontFamily: font.body, fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.14em", fontSize: "54px"},
  "thin-caps": {fontFamily: font.body, fontWeight: 300, textTransform: "uppercase", letterSpacing: "0.3em", fontSize: "50px"},
  // Oversized stat punch, e.g. "30-50%"
  display: {fontFamily: font.title, fontWeight: 900, fontSize: "190px", letterSpacing: "-0.045em"},
  // 2027 look: the site's primary button (hot pink pill, ink text).
  button: {
    fontFamily: font.body,
    fontWeight: 800,
    fontSize: "48px",
    letterSpacing: "-0.01em",
    color: "#17131F",
    background: "#FF62BC",
    padding: "26px 64px",
    borderRadius: "999px",
    boxShadow: "0 18px 48px rgba(255, 98, 188, 0.38)",
  },
  // 2027 look: the site's citron "Free with CRM Unlimited" chip.
  chip: {
    fontFamily: font.mono,
    fontWeight: 500,
    fontSize: "26px",
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    color: "#17131F",
    background: "#D8F34A",
    padding: "12px 26px",
    borderRadius: "999px",
  },
  mono: {fontFamily: font.mono, fontWeight: 500, fontSize: "30px", letterSpacing: "0.06em", color: "#3B3745"},
};

const SpotlightOverlay = ({spot}: {spot: Spotlight}) => {
  const frame = useCurrentFrame();
  const on = interpolate(
    frame,
    [seconds(spot.from), seconds(spot.from + 0.55), seconds(spot.until - 0.55), seconds(spot.until)],
    [0, 1, 1, 0],
    clamp,
  );
  const breathe = 0.5 + Math.sin(frame / 16) * 0.5;

  return (
    <div
      className="studio-spotlight"
      style={{
        left: spot.left,
        top: spot.top,
        width: spot.width,
        height: spot.height,
        opacity: on,
        boxShadow: `0 0 0 9999px rgba(47, 31, 41, ${0.34 * on}), 0 0 0 2px rgba(255, 230, 180, ${0.55 + breathe * 0.3}), 0 0 ${38 + breathe * 18}px ${8 + breathe * 5}px rgba(255, 230, 180, ${0.3 + breathe * 0.16})`,
      }}
    />
  );
};

const ChipRow = ({group}: {group: ChipGroup}) => {
  const frame = useCurrentFrame();
  const rowOpacity = interpolate(
    frame,
    [seconds(group.from), seconds(group.from + 0.3), seconds(group.until - 0.4), seconds(group.until)],
    [0, 1, 1, 0],
    clamp,
  );

  return (
    <div className="studio-sd-chips" style={{opacity: rowOpacity}}>
      {group.chips.map((chip, index) => {
        const pop = reveal(frame, seconds(chip.at), seconds(0.42));
        // One warm peach sheen sweeps through as the pill lands, then settles.
        // The glow keeps a gentle breathe. Frame-driven (no CSS animation).
        const sweep = interpolate(
          frame,
          [seconds(chip.at + 0.18), seconds(chip.at + 1.15)],
          [-35, 135],
          clamp,
        );
        const breathe = 0.5 + Math.sin((frame + index * 19) / 17) * 0.5;

        return (
          <span
            key={chip.label}
            style={{
              opacity: pop,
              transform: `translateY(${(1 - pop) * 26}px) scale(${0.92 + pop * 0.08 + breathe * 0.008})`,
              backgroundImage: `linear-gradient(105deg, transparent ${sweep - 10}%, rgba(255, 230, 180, 0.26) ${sweep}%, transparent ${sweep + 10}%)`,
              boxShadow: `0 18px ${40 + breathe * 10}px rgba(47, 31, 41, ${0.32 + breathe * 0.1}), inset 0 1px 0 rgba(255, 255, 255, 0.14)`,
            }}
          >
            {chip.label}
          </span>
        );
      })}
    </div>
  );
};

const StampOverlay = ({stamp}: {stamp: Stamp}) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(
    frame,
    [seconds(stamp.from), seconds(stamp.from + 0.5), seconds(stamp.until - 0.6), seconds(stamp.until)],
    [0, 1, 1, 0],
    clamp,
  );

  const logoPop = reveal(frame, seconds(stamp.from + 0.35), seconds(0.7));

  return (
    <div className="studio-sd-stamp" style={{opacity}}>
      {stamp.logo ? (
        <Img
          alt="VenueBot"
          src={staticFile(stamp.logo)}
          style={{
            width: 640,
            marginBottom: 34,
            opacity: logoPop,
            transform: `translateY(${(1 - logoPop) * 26}px) scale(${0.96 + logoPop * 0.04})`,
          }}
        />
      ) : null}
      {stamp.lines.map((line) => {
        const pop = reveal(frame, seconds(line.at), seconds(0.5));

        if (line.image) {
          return (
            <Img
              alt={line.text}
              key={line.text}
              src={staticFile(line.image)}
              style={{
                width: line.imageWidth ?? 620,
                margin: "16px 0",
                opacity: pop,
                transform: `translateY(${(1 - pop) * 30}px) scale(${0.96 + pop * 0.04})`,
              }}
            />
          );
        }

        return (
          <strong
            key={line.text}
            style={{
              ...lineStyle[line.variant ?? "serif"],
              ...(line.space ? {marginTop: line.space} : {}),
              opacity: pop,
              transform: `translateY(${(1 - pop) * 30}px)`,
            }}
          >
            {line.text}
          </strong>
        );
      })}
    </div>
  );
};

const ModuleChapter = ({config}: {config: ModuleSectionConfig}) => {
  const frame = useCurrentFrame();
  const fadeStart = config.chapterUntil - 0.9;
  const opacity = interpolate(frame, [seconds(fadeStart), seconds(config.chapterUntil)], [1, 0], clamp);
  const rule = reveal(frame, seconds(0.4), seconds(0.9));

  return (
    <AbsoluteFill className="studio-sd-chapter" style={{opacity}}>
      <span className="studio-sd-chapter-kicker" style={{opacity: reveal(frame, seconds(0.2))}}>
        {config.product ?? "Studio AI"} · Module {config.moduleNumber}
      </span>
      <h1 style={{fontFamily: font.title}}>
        <HeadlineReveal from={seconds(0.55)}>{config.title}</HeadlineReveal>
      </h1>
      <div className="studio-sd-chapter-rule" style={{transform: `scaleX(${rule})`}} />
      <p style={{opacity: reveal(frame, seconds(1.3))}}>{config.tagline}</p>
    </AbsoluteFill>
  );
};

const coverageOpacity = (frame: number, clips: ModuleClip[], duration: number) => {
  // The container bows out during editorial typographic beats (gaps in clip coverage).
  // Merge contiguous clips into coverage intervals, then fade at each interval's edges.
  const intervals: {start: number; end: number}[] = [];
  for (const clip of [...clips].sort((a, b) => a.at - b.at)) {
    const last = intervals[intervals.length - 1];
    if (last && clip.at - last.end < 0.02) {
      last.end = Math.max(last.end, clip.until);
    } else {
      intervals.push({start: clip.at, end: clip.until});
    }
  }
  return Math.max(
    0,
    ...intervals.map((iv) =>
      interpolate(
        frame,
        [seconds(iv.start), seconds(iv.start + 0.45), seconds(iv.end - 0.45), seconds(iv.end)],
        [iv.start === 0 ? 1 : 0, 1, 1, iv.end >= duration - 0.05 ? 1 : 0],
        clamp,
      ),
    ),
  );
};

const ClipLayer = ({clip, clips, frame}: {clip: ModuleClip; clips: ModuleClip[]; frame: number}) => {
  const index = clips.indexOf(clip);
  const fadeIn =
    clip.at === 0 ? 1 : interpolate(frame, [seconds(clip.at), seconds(clip.at + crossfade)], [0, 1], clamp);
  const next = clips[index + 1];
  const holdTail = next && Math.abs(next.at - clip.until) < 0.01 ? crossfade : 0;

  return (
    <Sequence from={seconds(clip.at)} durationInFrames={seconds(clip.until - clip.at + holdTail)}>
      <OffthreadVideo
        muted
        src={staticFile(clip.src)}
        style={
          clip.mode === "phone"
            ? {width: "100%", opacity: fadeIn}
            : {
                width: "100%",
                height: "100%",
                objectFit: clip.fit ?? "cover",
                opacity: fadeIn,
                transform: `scale(${clip.zoom})`,
                transformOrigin: clip.origin ?? "50% 46%",
              }
        }
      />
    </Sequence>
  );
};

export const StudioModuleSection = ({config}: {config: ModuleSectionConfig}) => {
  const frame = useCurrentFrame();
  useWebsiteFonts();

  const screenClips = config.clips.filter((clip) => clip.mode !== "phone");
  const phoneClips = config.clips.filter((clip) => clip.mode === "phone");
  const screenOpacity = coverageOpacity(frame, screenClips, config.duration);
  const phoneOpacity = coverageOpacity(frame, phoneClips, config.duration);

  const closingOpacity = config.closing
    ? interpolate(frame, [seconds(config.closing.at), seconds(config.closing.at + 0.5)], [0, 1], clamp)
    : 0;

  return (
    <AbsoluteFill className={config.look ? `look-${config.look}` : undefined} style={{backgroundColor: ground}}>
      <Audio src={staticFile(config.audio)} />
      {(config.audioMore ?? []).map((extra) => (
        <Sequence from={seconds(extra.at)} key={extra.src}>
          <Audio src={staticFile(extra.src)} />
        </Sequence>
      ))}

      <AbsoluteFill className={`studio-sd-stage${config.theme ? ` theme-${config.theme}` : ""}`}>
        <Img
          alt="Premium wedding venue atmosphere"
          className="studio-sd-plate"
          src={staticFile(config.plate ?? "plates/studio-ai/couple-planning-table.png")}
          style={{
            transform: `translate3d(${drift(frame, 12, 6)}px, ${drift(frame, 40, 4)}px, 0) scale(1.07)`,
          }}
        />
        <div className="studio-sd-grade" />
        <LightMotes />

        <div className="studio-sd-header" style={{opacity: reveal(frame, seconds(config.chapterUntil))}}>
          <span>{config.product ?? "Studio AI"}</span>
          <strong>
            {config.moduleNumber} · {config.title}
          </strong>
        </div>

        {screenClips.length > 0 ? (
          <div className="studio-sd-screen" style={{opacity: screenOpacity}}>
            {screenClips.map((clip) => (
              <ClipLayer clip={clip} clips={screenClips} frame={frame} key={`${clip.src}-${clip.at}`} />
            ))}
            <div className="studio-sd-screen-ring" />
          </div>
        ) : null}

        {phoneClips.length > 0 ? (
          <div
            className="convert-phone"
            style={{
              opacity: phoneOpacity,
              transform: `translateY(${(1 - Math.min(1, phoneOpacity)) * 60}px)`,
            }}
          >
            {phoneClips.map((clip) => (
              <ClipLayer clip={clip} clips={phoneClips} frame={frame} key={`${clip.src}-${clip.at}`} />
            ))}
            <div className="convert-phone-ring" />
          </div>
        ) : null}

        {config.placeholder && config.clips.length === 0 ? (
          <div className="studio-sd-holding" style={{opacity: reveal(frame, seconds(config.chapterUntil))}}>
            <span className="studio-sd-holding-label">Screen capture</span>
            <strong>{config.title}</strong>
            <em>Recording to be dropped in</em>
          </div>
        ) : null}

        {(config.spotlights ?? []).map((spot, index) => (
          <SpotlightOverlay key={index} spot={spot} />
        ))}

        {(config.beats ?? []).map((beat, index) => {
          const Beat = allBeatRenderers[beat.type];
          return <Beat beat={beat} key={index} />;
        })}

        {(config.chipGroups ?? []).map((group, index) => (
          <ChipRow group={group} key={index} />
        ))}

        {(config.stamps ?? []).map((stamp, index) => (
          <StampOverlay key={index} stamp={stamp} />
        ))}

        {config.closing ? (
          <div className="studio-sd-closing" style={{opacity: closingOpacity}}>
            <HeadlineReveal from={seconds(config.closing.at + 0.15)}>{config.closing.text}</HeadlineReveal>
          </div>
        ) : null}

        <ModuleChapter config={config} />

        <div className="studio-ai-scene-code" style={{opacity: 0.8}}>
          {config.id}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

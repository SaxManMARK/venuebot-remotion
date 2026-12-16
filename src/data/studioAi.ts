import {introSplashDurationFrames, seconds} from "./video";

export const studioAiScenes = {
  m1Sc: {
    id: "M1-SC",
    title: "Studio AI overview",
    // 2027 cut: "Salesforce, HubSpot," (16.33-18.44) and "six AI-powered tools"
    // (43.40-45.70) spliced out of the original m1-sc-transcript-tail.m4a.
    audio: "audio/studio-ai/m1-sc-2027.m4a",
    proof: "proof/studio-ai/m1-sc-dashboard-venue-intelligence.mp4",
    proofClip: "proof/studio-ai/m1-sc-dashboard-venue-intelligence-proof-10s-3s.mp4",
    sourceStart: seconds(10),
    contentDuration: seconds(49.0),
    duration: introSplashDurationFrames + seconds(49.0),
  },
  m1Sd: {
    id: "M1-SD",
    title: "Venue Intelligence",
    audio: "audio/studio-ai/m1-sd-transcript-tail.m4a",
    // 42s = 40.28s transcript + clean silent tail (apad), matching the M1-SC approach.
    contentDuration: seconds(42),
    duration: seconds(42),
  },
} as const;

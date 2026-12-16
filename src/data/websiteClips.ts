import type {WebsiteClipConfig} from "../sections/website/WebsiteClip";

/**
 * Clip 2 of the reuse plan (goengage-work-ai, Marketing/Explainer Video Docs/
 * 2026-12-16-video-reuse-plan.md): the AI assistant, re-cut from Care M3-SAA
 * in the website look. Mark, 16 December 2026: "Start with the AI assistant clip".
 *
 * The voiceover is the original m3-saa take, unchanged (41.8s; it never says
 * Care). Word timings from transcripts/m3-saa.cue.md:
 *   00.0-02.5  The most powerful feature isn't another dashboard.
 *   04.1-09.8  It's the fact you no longer need to learn the software. You simply tell it what you want, such as
 *   10.7-13.7  Show me every enquiry from the last 30 days.
 *   14.6-17.6  Create a landing page for our next wedding showcase.
 *   18.2-22.1  Send John and Sarah the autumn wedding brochure and invite them to book a tour.
 *   22.4-30.0  It can even answer the questions you'd normally need a report for. Which marketing source generated the most bookings this month?
 *   30.5-36.8  No reports to build, no menus to navigate, no hunting through screens trying to find the right button.
 *   38.5-41.4  You ask. The system does the work.
 * Then a silent end card (42.2-47.5).
 *
 * Offer rules (venuebot-website CLAUDE.md, packages.ts `assistant`): the assistant
 * is in every plan and works with the tools the plan includes. Landing pages come
 * with the Digital Marketing Suite, so that ask carries a note. On-screen words
 * say "viewing", never "tour" or "meeting" (the voiceover is kept as recorded).
 */
export const assistantClip: WebsiteClipConfig = {
  id: "Web-Assistant",
  audio: "audio/care/m3-saa-tail.m4a",
  duration: 47.5,
  beats: [
    {
      kind: "opener",
      from: 0,
      until: 3.4,
      label: "Your AI assistant · In every plan",
      heading: {before: "Not another ", mark: "dashboard"},
    },
    {
      kind: "screen",
      from: 3.0,
      until: 22.2,
      tint: "pinkTint",
      // The recording runs 20.5s; its later report tables are covered by the next beat.
      video: {src: "proof/care/care-saa.mp4", startFrom: 0},
      label: "No software to learn",
      heading: {before: "Just tell it ", mark: "what you want"},
      asksLabel: "You ask",
      asks: [
        {text: "“Show me every enquiry from the last 30 days.”", at: 10.6},
        {text: "“Create a landing page for our wedding showcase.”", at: 14.5, note: "With the Digital Marketing Suite"},
        {text: "“Send John and Sarah the autumn brochure and invite them to a viewing.”", at: 18.1},
      ],
    },
    {
      kind: "statement",
      from: 21.8,
      until: 30.5,
      tint: "apricot",
      lead: "Even the questions you'd need a report for",
      heading: {before: "“Which source brought the ", mark: "most bookings", after: " this month?”"},
      headingAt: 25.6,
    },
    {
      kind: "list",
      from: 30.1,
      until: 38.2,
      tint: "sky",
      lines: [
        {text: "No reports to build.", at: 30.6},
        {text: "No menus to navigate.", at: 32.5},
        {text: "No hunting through screens.", at: 34.3},
      ],
    },
    {
      kind: "statement",
      from: 37.8,
      until: 42.6,
      tint: "white",
      heading: {before: "You ask. ", mark: "The system does the work."},
      headingAt: 38.4,
    },
    {
      kind: "endcard",
      from: 42.2,
      until: 47.5,
      tint: "citronTint",
      heading: {before: "Your AI assistant is in ", mark: "every plan"},
      body: "It works with the tools your plan includes, on the web and in the mobile app.",
      button: "Book an Enquiry Review",
      url: "venuebot.io/book-a-demo",
    },
  ],
};

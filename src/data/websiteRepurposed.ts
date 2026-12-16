import type {AudioSegment, ClipBeat, MarkedText, WebsiteClipConfig} from "../sections/website/WebsiteClip";

/**
 * Seven website clips re-cut from the original Convert (M2) and Care (M3) films,
 * in the venuebot.io look. Mark, 16 December 2026: "wherever we've got recyclable
 * content that we can repurpose to match the sections on our new site, please do so".
 * Plan: goengage-work-ai, Marketing/Explainer Video Docs/2026-12-16-video-reuse-plan.md.
 *
 * The voiceover is the original recording, spliced. Lines that name Convert or Care,
 * and claims we can't stand behind (81%, "30 to 50%", "more than 50 days", "£10,000
 * to £20,000", "99% of tools", HubSpot, "White Glove", automatic review requests, "new
 * AI capabilities every week"), are cut rather than re-voiced. Cut points sit inside
 * measured silences (ffmpeg silencedetect at -40dB); word times are from
 * transcripts/*.words.csv. The voiceover says "tour"; on-screen words say "viewing".
 *
 * Offer rules come from venuebot-website/src/data/packages.ts: what every plan
 * includes, what is CRM Unlimited, and which add-on a channel or tool needs. Add-on
 * colours are the website's.
 */

const addOn = {
  multiChannel: "#BDE8FF",
  marketing: "#CDBDFF",
  dms: "#9FE8C4",
  studio: "#D8F34A",
};
const neutral = "#E2DFE8";

type Part = {src: string; from: number; to: number};

/**
 * Lays voiceover parts end to end and returns the audio plus `t(part, second)`,
 * which turns a second in a part's source file into a second on the clip's timeline.
 */
const splice = (parts: Part[], start = 0.5, gap = 0.2) => {
  let at = start;
  const audio: AudioSegment[] = parts.map((part) => {
    const seg = {...part, at};
    at += part.to - part.from + gap;
    return seg;
  });
  const t = (part: number, second: number) => +(audio[part].at + (second - audio[part].from)).toFixed(2);
  const end = +(at - gap).toFixed(2);
  return {audio, t, end};
};

const endCard = (from: number, heading: MarkedText, body: string) => ({
  config: {
    kind: "endcard" as const,
    from,
    until: from + 5.6,
    tint: "citronTint" as const,
    heading,
    body,
    button: "Book an Enquiry Review",
    url: "venuebot.io/book-a-demo",
  },
  duration: +(from + 5.6).toFixed(2),
});

const sk = "audio/convert/m2-sk-sm-tail.m4a";
const sn = "audio/convert/m2-sn-tail.m4a";
const sosp = "audio/convert/m2-so-sp-tail.m4a";
const cal = "audio/care/m3-calendars-tail.m4a"; // m3-sw-sx 0 to 21.5
const cold = "audio/care/m3-sr-cold-tail.m4a"; // m3-sr-sv 0 to 37
const sssv = "audio/care/m3-ss-sv-tail.m4a"; // m3-sr-sv from 37.0
const pipe = "audio/care/m3-sw-sx-pipe-tail.m4a"; // m3-sw-sx from 22.0
const sab = "audio/care/m3-sab-scc-tail.m4a";
const sysz = "audio/care/m3-sy-sz-tail.m4a";

const phone = (name: string) => `proof/convert/m2sn-${name}-v2.mp4`;

// ---------------------------------------------------------------------------
// 1. Every enquiry answered, day or night. Homepage row 1, Multi-Channel Engagement.
// ---------------------------------------------------------------------------
const answered = (() => {
  const {audio, t, end} = splice([
    {src: sk, from: 0, to: 2.45}, // Every wedding venue wants more bookings.
    {src: sk, from: 3.85, to: 9.5}, // But couples don't always choose the best venue. They often choose the venue that responds first.
    {src: sk, from: 26.95, to: 42.0}, // Enquiries arrive during evenings ... speaks to somebody else.
    {src: sn, from: 0, to: 34.3}, // Every message gives couples ... The conversation keeps moving.
  ]);
  const card = endCard(end + 0.3, {before: "Every enquiry, ", mark: "answered first"}, "Every plan replies instantly by email and website chat. AI replies by text and WhatsApp come with Multi-Channel Engagement, free with CRM Unlimited.");
  const beats: ClipBeat[] = [
    {
      kind: "opener",
      from: 0,
      until: t(2, 27.0),
      label: "Every enquiry answered",
      lead: "Every venue wants more bookings",
      heading: {before: "Couples often pick the venue that ", mark: "replies first"},
    },
    {
      kind: "stat",
      from: t(2, 26.95) - 0.2,
      until: t(2, 36.8),
      tint: "apricot",
      fig: "7 in 10",
      caption: "enquiries arrive out of hours, when the office is shut (70.7%)",
      source: "VenueBot Wedding Enquiry Report 2026 · 3,311 enquiries, January to September",
      at: t(2, 27.4),
    },
    {
      kind: "statement",
      from: t(2, 36.6),
      until: t(3, 0.1),
      tint: "pinkTint",
      lead: "Every hour that passes",
      heading: {before: "the couple may ", mark: "speak to someone else"},
      headingAt: t(2, 38.4),
    },
    {
      kind: "phone",
      from: t(3, 0) - 0.3,
      until: card.config.from + 0.4,
      tint: "sky",
      label: "Text and WhatsApp, answered by AI",
      heading: {before: "Answered ", mark: "in seconds", after: ", day or night"},
      clips: [
        {src: phone("ask"), at: t(3, 0) - 0.3, length: 9},
        {src: phone("instant"), at: t(3, 10.6), length: 9},
        {src: phone("rooms"), at: t(3, 19.0), length: 7.1},
        {src: phone("price"), at: t(3, 25.4), length: 4.7},
        {src: phone("dog"), at: t(3, 28.4), length: 5.9},
      ],
      points: [
        {text: "No waiting for office hours", at: t(3, 9.4)},
        {text: "Guest numbers and accommodation", at: t(3, 20.6)},
        {text: "Availability and pricing", at: t(3, 23.9)},
        {text: "Even the family dog", at: t(3, 28.3)},
      ],
    },
    card.config,
  ];
  return {id: "Web-Answered", audio, duration: card.duration, beats} satisfies WebsiteClipConfig;
})();

// ---------------------------------------------------------------------------
// 2. Couples book their own viewing. Homepage row 3 ("visit").
// ---------------------------------------------------------------------------
const viewings = (() => {
  const {audio, t, end} = splice([
    {src: sn, from: 35.7, to: 44.5}, // And when a couple is ready ... It books one.
    {src: sn, from: 54.6, to: 62.6}, // So the moment a couple chooses a time ... Your team gets a notification.
    {src: cal, from: 0, to: 4.8}, // Calendars sync directly with Google and Microsoft. Two-way, in real-time.
    {src: sn, from: 63.8, to: 70.5}, // No back and forth. No double bookings. No couples slipping through ...
  ]);
  const card = endCard(end + 0.3, {before: "Couples book ", mark: "their own viewing"}, "On every plan, from your calendar. Booking inside the conversation by text and WhatsApp comes with Multi-Channel Engagement, free with CRM Unlimited.");
  const beats: ClipBeat[] = [
    {
      kind: "phone",
      from: 0,
      until: t(2, 0.1),
      tint: "sky",
      label: "Viewings",
      heading: {before: "Ready to visit? ", mark: "It books the viewing"},
      clips: [
        {src: phone("tour"), at: 0, startFrom: 0.4, length: 5.1},
        {src: phone("booked"), at: t(0, 39.4), length: 4.3},
        {src: phone("confirmed"), at: t(0, 42.6), length: 5.3},
      ],
      points: [
        {text: "Booked inside the conversation", at: t(0, 42.9)},
        {text: "In your diary straight away", at: t(1, 55.6)},
        {text: "A confirmation for the couple, a notification for your team", at: t(1, 58.6)},
      ],
    },
    {
      kind: "chips",
      from: t(2, 0) - 0.2,
      until: t(3, 63.8),
      tint: "white",
      label: "Two-way calendar sync",
      heading: {before: "Straight into ", mark: "the diary you use"},
      chips: [
        {text: "Google Calendar", at: t(2, 1.4), colour: neutral},
        {text: "Outlook", at: t(2, 1.9), colour: neutral},
        {text: "Microsoft 365", at: t(2, 2.3), colour: neutral},
      ],
    },
    {
      kind: "stat",
      from: t(3, 63.8) - 0.2,
      until: card.config.from + 0.4,
      tint: "apricot",
      fig: "9 in 10",
      caption: "viewings booked with no one from the venue involved (90.5%)",
      source: "VenueBot Wedding Enquiry Report 2026 · venuebot.io/research",
      at: t(3, 64.1),
    },
    card.config,
  ];
  return {id: "Web-Viewings", audio, duration: card.duration, beats} satisfies WebsiteClipConfig;
})();

// ---------------------------------------------------------------------------
// 3. Every channel. Multi-Channel Engagement add-on.
// ---------------------------------------------------------------------------
const channels = (() => {
  const {audio, t, end} = splice([
    {src: sosp, from: 0, to: 26.3}, // And it isn't only SMS ... around the clock.
  ]);
  const card = endCard(end + 0.3, {before: "Answer couples on ", mark: "the channel they chose"}, "Multi-Channel Engagement is free with CRM Unlimited, and a CRM Core venue can add it.");
  const beats: ClipBeat[] = [
    {
      kind: "opener",
      from: 0,
      until: t(0, 3.0),
      label: "Multi-Channel Engagement",
      heading: {before: "Not only ", mark: "text messages"},
    },
    {
      kind: "chips",
      from: t(0, 2.8),
      until: t(0, 13.6),
      tint: "sky",
      label: "One AI, trained on your venue",
      heading: {before: "Wherever couples ", mark: "start the conversation"},
      columns: 3,
      chips: [
        {text: "Text", at: t(0, 3.4), colour: addOn.multiChannel, note: "Multi-Channel Engagement"},
        {text: "Website chat", at: t(0, 6.6), colour: addOn.studio, note: "Every plan"},
        {text: "Facebook", at: t(0, 7.5), colour: addOn.marketing, note: "With the Marketing add-on"},
        {text: "Instagram", at: t(0, 8.6), colour: addOn.marketing, note: "With the Marketing add-on"},
        {text: "WhatsApp", at: t(0, 9.6), colour: addOn.multiChannel, note: "Multi-Channel Engagement"},
      ],
    },
    {
      kind: "statement",
      from: t(0, 13.5),
      until: card.config.from + 0.4,
      tint: "white",
      lead: "In your venue's voice",
      heading: {before: "Helpful, accurate answers, ", mark: "around the clock"},
      headingAt: t(0, 19.2),
    },
    card.config,
  ];
  return {id: "Web-Channels", audio, duration: card.duration, beats} satisfies WebsiteClipConfig;
})();

// ---------------------------------------------------------------------------
// 4. One source of truth for the team. /crm, CRM Unlimited.
// ---------------------------------------------------------------------------
const team = (() => {
  const {audio, t, end} = splice([
    {src: cold, from: 0, to: 23.8}, // Every wedding venue starts the same way ... nobody knows where everything lives.
    {src: cold, from: 27.1, to: 36.4}, // One system, one team, one source of truth. For the first time ...
    {src: sssv, from: 18.2, to: 24.5}, // Then there's communication ... in one timeline.
    {src: sssv, from: 35.2, to: 43.4}, // Everything stored against the couple's record. No more hunting ...
    {src: sssv, from: 45.9, to: 63.1}, // Every member of your team ... the same history.
    {src: sssv, from: 64.3, to: 72.0}, // No private inboxes. No duplicated records. No losing years of knowledge ...
  ]);
  const ss = (orig: number) => orig - 37; // m3-sr-sv seconds to m3-ss-sv-tail seconds
  const card = endCard(end + 0.3, {before: "One source of truth for ", mark: "the whole team"}, "CRM Unlimited gives every member of your team a login, and one shared record for every couple.");
  const beats: ClipBeat[] = [
    {
      kind: "opener",
      from: 0,
      until: t(0, 7.7),
      label: "One source of truth",
      lead: "Every venue starts the same way",
      heading: {before: "A few spreadsheets, ", mark: "a shared inbox"},
    },
    {
      kind: "chips",
      from: t(0, 7.5),
      until: t(1, 27.2),
      tint: "grey",
      label: "Then the business grows",
      heading: {before: "Before long, nobody knows ", mark: "where everything lives"},
      columns: 3,
      chips: [
        {text: "Email here", at: t(0, 10.0), colour: neutral},
        {text: "WhatsApp there", at: t(0, 11.0), colour: neutral},
        {text: "Facebook on one phone", at: t(0, 12.4), colour: neutral},
        {text: "Instagram on another", at: t(0, 14.6), colour: neutral},
        {text: "Notes in a spreadsheet", at: t(0, 16.6), colour: neutral},
        {text: "Bookings in a diary", at: t(0, 18.3), colour: neutral},
      ],
    },
    {
      kind: "statement",
      from: t(1, 27.1),
      until: t(2, ss(54.9)),
      tint: "citronTint",
      lead: "One system, one team",
      heading: {before: "One ", mark: "source of truth"},
      headingAt: t(1, 29.4),
    },
    {
      kind: "statement",
      from: t(2, ss(54.9)) - 0.2,
      until: t(4, ss(82.7)),
      tint: "pinkTint",
      lead: "Every conversation, every enquiry, every message",
      heading: {before: "Kept on ", mark: "the couple's record"},
      headingAt: t(3, ss(72.16)),
    },
    {
      kind: "chips",
      from: t(4, ss(82.7)) - 0.2,
      until: t(5, ss(101.0)),
      tint: "sky",
      label: "Everyone sees the same history",
      heading: {before: "Your whole team, ", mark: "the same information"},
      columns: 2,
      chips: [
        {text: "Wedding coordinators", at: t(4, ss(87.8)), colour: neutral},
        {text: "Sales team", at: t(4, ss(89.4)), colour: neutral},
        {text: "Owners", at: t(4, ss(90.7)), colour: neutral},
        {text: "Event managers", at: t(4, ss(91.6)), colour: neutral},
      ],
    },
    {
      kind: "list",
      from: t(5, ss(101.0)) - 0.2,
      until: card.config.from + 0.4,
      tint: "white",
      lines: [
        {text: "No private inboxes", at: t(5, ss(101.0))},
        {text: "No duplicated records", at: t(5, ss(103.4))},
        {text: "Nothing lost when someone leaves", at: t(5, ss(105.5))},
      ],
    },
    card.config,
  ];
  return {id: "Web-Team", audio, duration: card.duration, beats} satisfies WebsiteClipConfig;
})();

// ---------------------------------------------------------------------------
// 5. Pipeline and automations. /crm.
// ---------------------------------------------------------------------------
const pipeline = (() => {
  const {audio, t, end} = splice([
    {src: pipe, from: 0.7, to: 26.35}, // Every venue has its own sales process ... all adjusted automatically.
    {src: pipe, from: 28.2, to: 43.4}, // Automations handle the repetitive work ... database reactivation campaigns.
    {src: pipe, from: 51.3, to: 55.5}, // Built once, running every day, without anyone touching them.
  ]);
  const p = (orig: number) => orig - 22; // m3-sw-sx seconds to pipe-tail seconds
  const card = endCard(end + 0.3, {before: "Full automations come with ", mark: "CRM Unlimited"}, "Every plan includes your enquiry pipeline and tasks. CRM Unlimited adds full automations, with the AI builder.");
  const beats: ClipBeat[] = [
    {
      kind: "screen",
      from: 0,
      until: t(1, p(50.12)),
      tint: "apricot",
      video: {src: "proof/care/care-sw.mp4"},
      label: "Your pipeline",
      heading: {before: "Your sales process, ", mark: "your stages"},
      asksLabel: "Move a couple on",
      asks: [
        {text: "From first enquiry to booking confirmed", at: t(0, p(28.1))},
        {text: "Tasks, messages and follow-up move with them", at: t(0, p(42.3))},
      ],
    },
    {
      kind: "screen",
      from: t(1, p(50.12)) - 0.2,
      until: t(2, p(73.0)),
      tint: "pinkTint",
      video: {src: "proof/care/care-sx.mp4"},
      // Crops out a third-party logo in the recording's bottom-left corner.
      zoom: {scale: 1.16, origin: "100% 0%"},
      label: "Automations",
      heading: {before: "The repetitive work, ", mark: "handled automatically"},
      asks: [
        {text: "Enquiry replies and brochures", at: t(1, p(54.8))},
        {text: "Viewing confirmations and reminders", at: t(1, p(58.3))},
        {text: "Thank-yous, and winning back old enquiries", at: t(1, p(61.6)), note: "Win-back campaigns: Marketing add-on"},
      ],
    },
    {
      kind: "statement",
      from: t(2, p(73.0)) - 0.2,
      until: card.config.from + 0.4,
      tint: "white",
      heading: {before: "Built once, ", mark: "running every day"},
      headingAt: t(2, p(73.1)),
    },
    card.config,
  ];
  return {id: "Web-Pipeline", audio, duration: card.duration, beats} satisfies WebsiteClipConfig;
})();

// ---------------------------------------------------------------------------
// 6. We build it with you. /platform ("How it works").
// ---------------------------------------------------------------------------
const builtWithYou = (() => {
  const {audio, t, end} = splice([
    {src: sab, from: 25.0, to: 36.9}, // And unlike most software ... we continually improve it.
    {src: sab, from: 42.5, to: 47.0}, // You focus on creating unforgettable weddings, we'll handle the technology.
  ]);
  const card = endCard(end + 0.3, {before: "We set it up with you, and ", mark: "stay involved"}, "Software with a service. Every account is built for you, and CRM Unlimited adds bespoke design, build and staff training.");
  const beats: ClipBeat[] = [
    {
      kind: "statement",
      from: 0,
      until: t(0, 29.4),
      tint: "white",
      lead: "Unlike most software",
      heading: {before: "You don't build ", mark: "any of this yourself"},
      headingAt: t(0, 26.9),
    },
    {
      kind: "list",
      from: t(0, 29.3),
      until: t(1, 42.4),
      tint: "apricot",
      lines: [
        {text: "We build it", at: t(0, 29.6)},
        {text: "We customise it", at: t(0, 30.7)},
        {text: "We install it", at: t(0, 32.2)},
        {text: "We maintain it", at: t(0, 33.5)},
        {text: "We keep improving it", at: t(0, 35.1)},
      ],
    },
    {
      kind: "statement",
      from: t(1, 42.3),
      until: card.config.from + 0.4,
      tint: "pinkTint",
      lead: "You focus on unforgettable weddings",
      heading: {before: "We handle ", mark: "the technology"},
      headingAt: t(1, 45.4),
    },
    card.config,
  ];
  return {id: "Web-BuiltWithYou", audio, duration: card.duration, beats} satisfies WebsiteClipConfig;
})();

// ---------------------------------------------------------------------------
// 7. Marketing in one place. Marketing and Digital Marketing Suite add-ons.
// ---------------------------------------------------------------------------
const marketing = (() => {
  const {audio, t, end} = splice([
    {src: sysz, from: 0, to: 28.1}, // And because everything lives inside one platform ... the same conversations.
  ]);
  const card = endCard(end + 0.3, {before: "Marketing that runs from ", mark: "your CRM"}, "Email, social and reviews with the Marketing add-on. Websites, landing pages, forms and blogs with the Digital Marketing Suite.");
  const beats: ClipBeat[] = [
    {
      kind: "statement",
      from: 0,
      until: t(0, 6.6),
      tint: "white",
      lead: "Everything in one platform",
      heading: {before: "Marketing, ", mark: "made simpler"},
      headingAt: t(0, 2.9),
    },
    {
      kind: "chips",
      from: t(0, 6.4),
      until: t(0, 18.4),
      tint: "grey",
      label: "One place for",
      heading: {before: "Every campaign, ", mark: "one login"},
      columns: 4,
      chips: [
        {text: "Email campaigns", at: t(0, 6.7), colour: addOn.marketing, note: "Marketing"},
        {text: "Text broadcasts", at: t(0, 8.7), colour: addOn.multiChannel, note: "Multi-Channel"},
        {text: "Landing pages", at: t(0, 10.7), colour: addOn.dms, note: "Digital Marketing Suite"},
        {text: "Forms", at: t(0, 12.0), colour: addOn.dms, note: "Digital Marketing Suite"},
        {text: "Website pages", at: t(0, 12.8), colour: addOn.dms, note: "Digital Marketing Suite"},
        {text: "Social posts", at: t(0, 14.5), colour: addOn.marketing, note: "Marketing"},
        {text: "Blog posts", at: t(0, 16.2), colour: addOn.dms, note: "Digital Marketing Suite"},
      ],
    },
    {
      kind: "statement",
      from: t(0, 18.3),
      until: card.config.from + 0.4,
      tint: "citronTint",
      lead: "No stitching tools together",
      heading: {before: "The same data, ", mark: "the same contacts"},
      headingAt: t(0, 22.8),
    },
    card.config,
  ];
  return {id: "Web-Marketing", audio, duration: card.duration, beats} satisfies WebsiteClipConfig;
})();

export const repurposedClips: WebsiteClipConfig[] = [answered, viewings, channels, team, pipeline, builtWithYou, marketing];

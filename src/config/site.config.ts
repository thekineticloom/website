import type { SiteContent } from '../content/types'
import { ctaPhotos, galleryClips, media } from '../data/media'

/**
 * DEFAULT SITE CONTENT — all text, links, email and media references in one place.
 *
 * You normally edit all of this from the /admin editor (changes go live instantly, no code).
 * These values are the fallback the site uses before anything has been published from /admin,
 * and the "template" new items start from. Edit here + redeploy if you prefer working in code.
 */
export const siteConfig: SiteContent = {
  site: {
    name: 'The Kinetic Loom',
    tagline: 'Filmmakers for brands',
    description:
      'The Kinetic Loom is a two-partner team of filmmakers in Bengaluru working only for brands. Reels, brand films, photos and carousels, planned, filmed and edited by us.',
    url: 'https://thekineticloom.com',
    ogImage: '/media/posters/share.jpg',
    email: 'thekineticloom@gmail.com',
    phone: '',
    whatsapp: '',
    instagramHandle: '@thekineticloom',
    instagramUrl: 'https://www.instagram.com/thekineticloom/',
    web3formsKey: '',
    clientPortalUrl: '',
  },

  hero: {
    eyebrow: 'Filmmakers for brands',
    titleTop: 'The',
    titleMain: 'Kinetic Loom',
    subtitle: 'Be the brand they stop for.',
    primaryCta: { label: 'Plan your first shoot', href: '/contact#form' },
    secondaryCta: { label: 'See our work', href: '/gallery' },
    background: media.heroVideo,
  },

  home: {
    pathwaysHeading: 'Explore the loom.',
    background: media.pitchVideo,
    pathways: [
      { title: 'About Us', blurb: 'Who we are and why we shoot.', href: '/about', media: media.pitchHeader },
      { title: 'What We Do', blurb: 'Film, photos, carousels, posting and marketing.', href: '/what-we-do', media: media.trainerPhoto },
      { title: 'Gallery', blurb: 'Snippets from our recent shoots.', href: '/gallery', media: media.motorsport },
      { title: 'Our Process', blurb: 'From first idea to final cut.', href: '/process', media: media.foam },
      { title: 'Contact', blurb: "Let's make something that moves.", href: '/contact', media: media.motorsport },
    ],
  },

  about: {
    kicker: 'About us',
    heading: 'We only film brands.',
    paragraphs: [
      'We’re a two-partner team in Bengaluru. One of us films and the other edits, so the people you meet are the people who make your reels.',
      'We come to you. Your space, your products and your people are what nobody else can copy, so that’s what we film.',
      'We work with gyms, academies, detailers, motorsport and small to medium D2C brands, and with other brands that need good films. We don’t do weddings or personal shoots.',
    ],
    stats: [],
    background: media.pitchVideo,
  },

  services: {
    kicker: 'Our services',
    heading: 'What we do.',
    intro: 'We’re filmmakers in Bengaluru, and we only work for brands. We plan, film and edit your reels, brand films and carousels, and we can post them for you too.',
    background: media.servicesVideo,
    slideSeconds: 12,
    slides: [
      {
        id: 'videography',
        title: 'Reels and films',
        kicker: 'Vertical for reels, wide for films',
        body: 'You don’t need an idea to start. We bring the topics and the scripts, come and film, and send every piece back cut, coloured and captioned.',
        bullets: ['Instagram Reels and YouTube Shorts', 'Brand films, 60 to 90 seconds', 'Customer interview films', 'Event and race-day films'],
        media: media.ballClip,
      },
      {
        id: 'photography',
        title: 'Brand photography',
        kicker: 'Products, people and places',
        body: 'Edited photos of what you sell, the team behind it and the place it happens. We shoot for brands, so no weddings and no personal portraits.',
        bullets: ['Product photos', 'Your team at work', 'Gyms, workshops and showrooms', 'Event and race-day photos'],
        media: media.trainerPhoto,
      },
      {
        id: 'carousels',
        title: 'Carousels',
        kicker: 'Posts with slides to swipe',
        body: 'One post that explains one thing, like how your product works or what a first class is like. We write it and design every slide.',
        bullets: ['Topics and writing', 'Slide design', 'Captions with search keywords'],
        media: media.foam,
      },
      {
        id: 'content-management',
        title: 'Content management and posting',
        kicker: 'When nobody on your side has the time',
        body: 'We plan the month, post every piece and show you what your audience did. Then we make more of what works and change what doesn’t.',
        bullets: ['A plan for the month', 'Posting on the agreed dates', 'Reach and engagement reports', 'Basic brand direction from your results'],
        media: media.scooterClip,
      },
      {
        id: 'marketing-strategy',
        title: 'Marketing strategy',
        kicker: 'With our marketing expert',
        body: 'Branding, strategy and campaigns are led by our marketing expert, a freelance consultant with more than 10 years of experience. The films and the marketing are planned to work together.',
        bullets: ['Branding', 'Strategy', 'Campaigns'],
        note: 'A separate fee, quoted for your brand.',
        media: media.pitchHeader,
      },
    ],
  },

  work: {
    heading: 'What we’ve done.',
    intro:
      'Cover your logo. Would people still know the reel is yours? We film the details only your brand has, like the shine on a tank or hands at work.',
    button: { label: 'View work', href: '/gallery' },
  },

  gallery: {
    kicker: 'Gallery',
    heading: 'Look closer.',
    intro: 'The shine on a tank, hands on a sticker, the moment a boot meets the ball. These are short clips from our shoots, without sound.',
    background: media.pitchVideo,
    homeLabel: 'Gallery',
    homeButton: { label: 'View gallery', href: '/gallery' },
    clips: galleryClips,
    moreHeading: 'What do your customers never get to see?',
    moreBody: 'That could be your first reel. Tell us about it and we’ll reply within two working days.',
    morePrimary: { label: 'WhatsApp us', href: 'whatsapp' },
    moreSecondary: { label: 'Plan your first shoot', href: '/contact#form' },
  },

  process: {
    kicker: 'Our process',
    heading: 'One shoot, a month of posts.',
    intro: 'On most of our plans, one day of filming covers the whole month. Your part is small: approve the plan, be ready on the day and tell us what to change.',
    // Same video as the home hero (desktop + phone versions)
    background: media.processVideo,
    steps: [
      {
        id: 'discovery',
        icon: 'spark',
        title: 'Kick-off call',
        summary: 'We learn your brand and who you want to reach. We also write down where your page stands today, so you can compare later.',
        details: ['Your brand', 'Your customers', 'Your starting numbers'],
      },
      {
        id: 'planning',
        icon: 'compass',
        title: 'Plan',
        summary: 'We bring the topics and the scripts. You say yes or no.',
        details: ['Monthly content plan', 'Scripts', 'Shoot date'],
      },
      {
        id: 'production',
        icon: 'camera',
        title: 'Shoot',
        summary: 'We come to you with camera and sound, plus lights if your plan has them. You have your people and products ready.',
        details: ['Your location', 'Camera and sound', 'Softbox lights on Advanced plans'],
      },
      {
        id: 'post',
        icon: 'sliders',
        title: 'Edit',
        summary: 'We cut, colour and caption every piece. If something isn’t right, you ask for a revision.',
        details: ['Cut and colour', 'Captions with search keywords', 'At least one free revision a piece'],
      },
      {
        id: 'delivery',
        icon: 'rocket',
        title: 'Post',
        summary: 'You post, or we post for you. On every plan except Starter, we show you by day 40 what your audience likes, and on day 90 you see your first numbers next to your latest.',
        details: ['Files ready to post', 'Posting on Advanced plans', 'Reviews on day 40 and day 90'],
      },
    ],
  },

  caseStudies: {
    heading: 'Case studies',
    items: [],
  },

  // Monthly plans. Never add prices here.
  packages: {
    heading: 'Plans',
    intro: 'How much do you want to hand over? On Basic plans we plan, script, film, edit and caption. On Advanced plans we post it and report on it too.',
    items: [
      {
        name: 'Growth',
        suits: 'Advanced, for a small D2C brand with no time to post',
        includes: ['8 reels', '12 carousels', '8 alternate openings for ads', '1 shoot day', 'Posting and a monthly report', '1 free revision a piece', 'Day 40 and day 90 reviews'],
        button: { label: 'Ask about Growth', href: '/contact?plan=Growth#form' },
      },
      {
        name: 'Brand builder',
        suits: 'Advanced, our pick for a D2C brand that runs ads every month',
        includes: ['12 reels', '10 carousels', '12 alternate openings for ads', '2 shoot days', 'Posting and a monthly report', '2 free revisions a piece', 'Day 40 and day 90 reviews'],
        button: { label: 'Ask about Brand builder', href: '/contact?plan=Brand+builder#form' },
      },
      {
        name: 'Full studio',
        suits: 'Advanced, for a bigger D2C, vehicle or sports brand with lots to film',
        includes: ['16 reels', '12 carousels', '16 alternate openings for ads', '3 shoot days and 20 edited photos', 'Posting, with weekly and monthly reports', '2 free revisions a piece', 'Day 40 and day 90 reviews'],
        button: { label: 'Ask about Full studio', href: '/contact?plan=Full+studio#form' },
      },
      {
        name: 'Starter',
        suits: 'Basic, for a brand starting out or a local service',
        includes: ['4 reels', '10 carousels', '1 shoot day', '1 free revision a piece'],
        button: { label: 'Ask about Starter', href: '/contact?plan=Starter#form' },
      },
      {
        name: 'Balanced',
        suits: 'Basic, our pick for a gym or academy with regular classes to show',
        includes: ['6 reels', '8 carousels', '1 shoot day', '1 free revision a piece', 'Day 40 and day 90 reviews'],
        button: { label: 'Ask about Balanced', href: '/contact?plan=Balanced#form' },
      },
      {
        name: 'Reels first',
        suits: 'Basic, for a detailer or a brand that lives on video',
        includes: ['8 reels', '6 carousels', '1 shoot day', '1 free revision a piece', 'Day 40 and day 90 reviews'],
        button: { label: 'Ask about Reels first', href: '/contact?plan=Reels+first#form' },
      },
    ],
  },

  testimonials: {
    heading: 'Client reviews',
    background: media.motorsport,
    items: [],
  },

  cta: {
    heading: 'When should we film first?',
    body: 'Tell us what you sell and what you’d like more people to know about it. We’ll reply within two working days to set up a call.',
    primary: { label: 'Plan your first shoot', href: '/contact#form' },
    secondary: { label: 'See our work', href: '/gallery' },
    background: media.trainerPhoto,
    // Swap or add photos in /admin (“When should we film first?” band → Background photos)
    photos: ctaPhotos,
  },

  contact: {
    title: 'Contact',
    heading: 'Plan your first shoot',
    body: 'What you sell, where you are and who you want to reach is enough to start. Not sure which plan fits? Say so and we’ll suggest one. We’ll reply within two working days.',
    afterForm: 'Rather email or message us? Use the icons below.',
    background: media.contactVideo,
    submitLabel: 'Send enquiry',
    successMessage: 'Thank you, we have your message. We’ll reply within two working days.',
  },

  footer: {
    heading: 'Let’s film something',
    copyright: 'The Kinetic Loom. All rights reserved.',
    background: media.motorsport,
  },
}

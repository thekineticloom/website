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
    tagline: 'Video Production Agency',
    description:
      'The Kinetic Loom is two partners in Bengaluru who film, photograph and edit for businesses of any kind, on location, with carousels, posting and marketing support.',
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
    eyebrow: 'Video Production Agency',
    titleTop: 'The',
    titleMain: 'Kinetic Loom',
    subtitle: 'Tell us what you sell. We’ll come and film it.',
    primaryCta: { label: 'See our work', href: '/gallery' },
    secondaryCta: { label: 'WhatsApp us', href: 'whatsapp' },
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
    heading: 'One films. One edits.',
    paragraphs: [
      'The Kinetic Loom is two partners in Bengaluru. One of us is behind the camera on your shoot, and the other cuts the footage afterwards.',
      'We shoot on location, so we come to you. That might be your shop floor, your kitchen, your gym or a road outside the city. People get to see where you really work.',
      'You deal with us directly. If something in the edit isn’t right, you tell the person who made it.',
    ],
    stats: [],
    background: media.pitchVideo,
  },

  services: {
    kicker: 'Our services',
    heading: 'What we do.',
    intro: 'We make films, reels, photos and carousels. If you’d like, we write the captions and post them too.',
    background: media.servicesVideo,
    slideSeconds: 12,
    slides: [
      {
        id: 'videography',
        title: 'Videography',
        kicker: 'Reels, films and ads',
        body: 'We shoot vertical for Reels and Shorts, and wide for films and ads. Colour, sound and captions are done before you see it.',
        bullets: ['Instagram Reels and YouTube Shorts', 'Brand films and ads', 'Events', 'Slow-motion shots'],
        media: media.ballClip,
      },
      {
        id: 'photography',
        title: 'Photography',
        kicker: 'People, products and places',
        body: 'Portraits of your team, clear shots of what you sell, and the place you work from. We crop them for your website, your feed and print.',
        bullets: ['Team and portrait photos', 'Products and menus', 'Shops, gyms and interiors', 'Crops for web, social and print'],
        media: media.trainerPhoto,
      },
      {
        id: 'carousels',
        title: 'Carousels',
        kicker: 'Posts people swipe through',
        body: 'Each one explains a single thing, like how your product works or the question customers keep asking. We write the words and design the slides.',
        bullets: ['Writing, starting with the first slide', 'Slide design', 'Templates you can reuse'],
        media: media.foam,
      },
      {
        id: 'content-management',
        title: 'Content management and posting',
        kicker: 'Your page, looked after',
        body: 'We plan the month, write the captions and put the posts up, so your page doesn’t go quiet when you get busy.',
        bullets: ['A plan for the month', 'Captions', 'Scheduling and posting'],
        media: media.scooterClip,
      },
      {
        id: 'marketing-strategy',
        title: 'Marketing strategy',
        kicker: 'Before you spend on content',
        body: 'Work out who you want to reach and what to tell them. We bring in a freelance marketing consultant with more than 10 years of experience.',
        bullets: ['Who you want to reach', 'What to say to them', 'Planning a campaign'],
        note: 'Available on request, quoted separately.',
        media: media.pitchHeader,
      },
    ],
  },

  work: {
    heading: 'What we’ve done.',
    intro:
      'We’ve filmed on a football pitch, on a gym floor and very close to a motorcycle. Yours could be a kitchen, a clinic or a clothes shop.',
    button: { label: 'View work', href: '/gallery' },
  },

  gallery: {
    kicker: 'Gallery',
    heading: 'Straight from our shoots.',
    intro: 'Most of these run for a few seconds, without sound. Look at the light, the movement and how close we get.',
    background: media.pitchVideo,
    homeLabel: 'Gallery',
    homeButton: { label: 'View gallery', href: '/gallery' },
    clips: galleryClips,
    moreHeading: 'Want something filmed?',
    moreBody: 'Tell us what it is and where it is. We reply within two working days.',
    morePrimary: { label: 'WhatsApp us', href: 'whatsapp' },
    moreSecondary: { label: 'Fill our form', href: '/contact#form' },
  },

  process: {
    kicker: 'Our process',
    heading: 'How a shoot works.',
    intro: 'Five stages, from the first call to the finished files. Two rounds of changes are included.',
    // Same video as the home hero (desktop + phone versions)
    background: media.processVideo,
    steps: [
      {
        id: 'discovery',
        icon: 'spark',
        title: 'First call',
        summary: 'You tell us what you sell, who buys it and what you’ve already tried. We come back with ideas.',
        details: ['A call', 'Videos you like', 'Ideas and opening lines'],
      },
      {
        id: 'planning',
        icon: 'compass',
        title: 'The plan',
        summary: 'We agree the shots, the place, the people and the timing, so nobody has to work it out on the day.',
        details: ['Shot list', 'Location and people', 'Schedule for the day'],
      },
      {
        id: 'production',
        icon: 'camera',
        title: 'Shoot day',
        summary: 'We come to you with the camera, lights and microphones, and keep out of your customers’ way.',
        details: ['Video and photos', 'Lights and sound', 'Behind-the-scenes clips'],
      },
      {
        id: 'post',
        icon: 'sliders',
        title: 'The edit',
        summary: 'We cut the footage first. Colour, sound, captions and graphics come after that.',
        details: ['Cut and pacing', 'Colour and sound', 'Captions and graphics'],
      },
      {
        id: 'delivery',
        icon: 'rocket',
        title: 'Your files',
        summary: 'You watch it and tell us what to change. Then you get it in the right size for everywhere you post.',
        details: ['Two rounds of changes', 'A size for each platform', 'A look at how it performed'],
      },
    ],
  },

  caseStudies: {
    heading: 'Case studies',
    items: [],
  },

  packages: {
    heading: 'Packages',
    intro: 'Pick a starting point. We will shape it around your brand.',
    items: [],
  },

  testimonials: {
    heading: 'Client reviews',
    background: media.motorsport,
    items: [],
  },

  cta: {
    heading: 'What should we film?',
    body: 'Tell us what you sell and where we’d be filming. We reply within two working days with ideas, a plan and a quote.',
    primary: { label: 'Fill our form', href: '/contact#form' },
    secondary: { label: 'See our work', href: '/gallery' },
    background: media.trainerPhoto,
    // Swap or add photos in /admin (“What should we film?” band → Background photos)
    photos: ctaPhotos,
  },

  contact: {
    title: 'Contact',
    heading: 'Tell us about your shoot',
    body: 'What you sell, where you are and when you need it is enough to start. We reply within two working days.',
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

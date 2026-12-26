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
      'The Kinetic Loom is a Bengaluru video production studio making films, reels, photos and carousels for fitness, sports and automotive brands, with posting and marketing support.',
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
    subtitle: 'Films and reels for fitness, sports and automotive brands.',
    primaryCta: { label: 'See our work', href: '/gallery' },
    secondaryCta: { label: 'WhatsApp us', href: 'whatsapp' },
    background: media.heroVideo,
  },

  home: {
    pathwaysHeading: 'Explore the loom.',
    background: media.pitchVideo,
    pathways: [
      { title: 'About Us', blurb: 'Who we are and why we shoot.', href: '/about', media: media.pitchHeader },
      { title: 'What We Do', blurb: 'Film, photos, carousels, posting and marketing.', href: '/what-we-do', media: media.tripod },
      { title: 'Gallery', blurb: 'Snippets from our recent shoots.', href: '/gallery', media: media.motorsport },
      { title: 'Our Process', blurb: 'From first idea to final cut.', href: '/process', media: media.foam },
      { title: 'Contact', blurb: "Let's make something that moves.", href: '/contact', media: media.motorsport },
    ],
  },

  about: {
    kicker: 'About us',
    heading: 'We are The Kinetic Loom.',
    paragraphs: [
      'A small, obsessive crew of filmmakers, photographers and editors who believe every brand has a rhythm worth capturing. We thread together movement, light and story until the final piece feels inevitable.',
      'From sweat-soaked gym floors to idling engines and the quiet craft of local businesses, we show up with cinema-grade kit and a social-first mindset — so the content looks premium and performs where your audience actually scrolls.',
      'Every project is built with you, not just for you: clear plans, honest timelines and edits you are proud to post.',
    ],
    stats: [],
    background: media.pitchVideo,
  },

  services: {
    kicker: 'Our services',
    heading: 'What we do.',
    intro: 'Film, photos, carousels, posting and marketing. Choose one, or let us handle it all.',
    background: media.servicesVideo,
    slideSeconds: 6,
    slides: [
      {
        id: 'videography',
        title: 'Videography',
        kicker: '01 — Motion',
        body: 'Brand films, reels, ads and event coverage shot with cinematic intent and cut for the platform they live on. Sound design, colour grade and captions included.',
        bullets: ['Brand & promo films', 'Instagram Reels & YouTube Shorts', 'Event & race-day coverage', 'Colour grading & sound design'],
        media: media.ballClip,
      },
      {
        id: 'photography',
        title: 'Photography',
        kicker: '02 — Stills',
        body: 'Editorial-grade stills of your people, product and spaces — lit with purpose, retouched with restraint and delivered in every crop you need.',
        bullets: ['Athlete & portrait sessions', 'Product & menu photography', 'Machines in detail', 'Web, print & social crops'],
        media: media.flowerCandle,
      },
      {
        id: 'carousels',
        title: 'Carousels',
        kicker: '03 — Content systems',
        body: 'Swipe-worthy carousels and post templates that teach, sell and build trust — designed around your voice so you can keep posting consistently.',
        bullets: ['Educational carousels', 'Brand templates', 'Copywriting & hooks'],
        media: media.foam,
      },
      {
        id: 'content-management',
        title: 'Content management and posting',
        kicker: '04 — Management',
        body: 'We plan your month, write the captions and post for you, so your page stays active while you run the business.',
        bullets: ['Monthly content plan', 'Captions and hooks', 'Scheduling and posting'],
        media: media.phoneInHand,
      },
      {
        id: 'marketing-strategy',
        title: 'Marketing strategy',
        kicker: '05 — Strategy',
        body: 'Get clear on who you want to reach and what to say to them, with a marketing consultant who has 10+ years of experience.',
        bullets: ['Audience and positioning', 'Campaign planning', 'Content direction'],
        note: 'Available on request, quoted separately.',
        media: media.pitchHeader,
      },
    ],
  },

  work: {
    heading: 'What we’ve done.',
    intro:
      'We have grown alongside small brands from their very first post, and helped established names sharpen the voice they are known for. Whatever the size, the job is the same: learn how you speak, then turn it into films, photos and carousels that feel unmistakably yours and keep people watching.',
    button: { label: 'View work', href: '/gallery' },
  },

  gallery: {
    kicker: 'Gallery',
    heading: 'Moments in motion.',
    intro: 'A few short snippets from recent shoots. Every brand gets its own look, so expect a little of everything.',
    background: media.pitchVideo,
    homeLabel: 'Gallery',
    homeButton: { label: 'View gallery', href: '/gallery' },
    clips: galleryClips,
    moreHeading: 'Have a project in mind?',
    moreBody: 'Tell us about your brand and what you want to film.',
    morePrimary: { label: 'WhatsApp us', href: 'whatsapp' },
    moreSecondary: { label: 'Fill our form', href: '/contact#form' },
  },

  process: {
    kicker: 'Our process',
    heading: 'From concept to final cut.',
    intro: 'A clear, five-stage path so you always know what is happening, what is next and when it lands.',
    // Same video as the home hero (desktop + phone versions)
    background: media.processVideo,
    steps: [
      {
        id: 'discovery',
        icon: 'spark',
        title: 'Discovery & Concept',
        summary: 'We learn your goals, audience and story, then pitch ideas that fit.',
        details: ['Kick-off call', 'Moodboard & references', 'Creative concept & hooks'],
      },
      {
        id: 'planning',
        icon: 'compass',
        title: 'Pre-Production',
        summary: 'Shot lists, schedules, locations and people — all locked before the camera rolls.',
        details: ['Shot list & storyboard', 'Location & talent planning', 'Shoot-day schedule'],
      },
      {
        id: 'production',
        icon: 'camera',
        title: 'Capture',
        summary: 'Cinema-grade video and stills captured efficiently, with minimum disruption.',
        details: ['Video & photo capture', 'Lighting & audio', 'Behind-the-scenes content'],
      },
      {
        id: 'post',
        icon: 'sliders',
        title: 'Post-Production',
        summary: 'Edit, colour, sound and motion graphics until every frame earns its place.',
        details: ['Edit & pacing', 'Colour grade & sound design', 'Captions & graphics'],
      },
      {
        id: 'delivery',
        icon: 'rocket',
        title: 'Delivery & Iteration',
        summary: 'Final files in every format you need, plus a review round to refine what performs.',
        details: ['All platform formats', 'Two rounds of revisions', 'Performance review'],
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
    heading: 'Ready to work with us?',
    body: 'Tell us what you are building. We reply within two working days with ideas, a plan and an honest quote.',
    primary: { label: 'Fill our form', href: '/contact#form' },
    secondary: { label: 'See Our Work', href: '/gallery' },
    background: media.tripod,
    // Swap or add photos in /admin (Ready to work with us band → Background photos)
    photos: ctaPhotos,
  },

  contact: {
    title: 'Contact',
    heading: 'Get in touch',
    body: 'Share a few details and we will reply within two working days.',
    afterForm: 'Prefer email? Tap an icon below to send us an email or reach us on Instagram.',
    background: media.contactVideo,
    submitLabel: 'Send enquiry',
    successMessage: 'Thank you! Your message is on its way — we will be in touch soon.',
  },

  footer: {
    heading: 'Let’s Work Together',
    copyright: 'The Kinetic Loom. All rights reserved.',
    background: media.motorsport,
  },
}

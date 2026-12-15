import type { SiteContent } from '../content/types'
import { clientLogos, ctaPhotos, galleryClips, media } from '../data/media'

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
      'The Kinetic Loom is a Bengaluru video production agency crafting cinematic videography, photography and scroll-stopping carousels for brands of every size, from first launch to established names.',
    url: 'https://thekineticloom.com',
    ogImage: '/media/posters/hero.jpg',
    email: 'thekineticloom@gmail.com',
    phone: '+91 12345 67890',
    instagramHandle: '@thekineticloom',
    instagramUrl: 'https://www.instagram.com/thekineticloom/',
    web3formsKey: '',
    clientPortalUrl: '',
  },

  hero: {
    eyebrow: 'Video Production Agency',
    titleTop: 'The',
    titleMain: 'Kinetic Loom',
    subtitle: 'We weave motion, light and story into content that moves people — and moves your numbers.',
    primaryCta: { label: 'Contact Us', href: '/contact' },
    secondaryCta: { label: 'Our Work', href: '/gallery' },
    background: media.heroVideo,
  },

  home: {
    pathwaysHeading: 'Explore the loom.',
    background: media.playVideo,
    pathways: [
      { title: 'About Us', blurb: 'Who we are and why we shoot.', href: '/about', media: media.fitnessBack },
      { title: 'What We Do', blurb: 'Videography, photography, carousels.', href: '/what-we-do', media: media.tripod },
      { title: 'Gallery', blurb: 'Snippets from our recent shoots.', href: '/gallery', media: media.motorsport },
      { title: 'Our Process', blurb: 'From first idea to final cut.', href: '/process', media: media.foam },
      { title: 'Contact', blurb: "Let's make something that moves.", href: '/contact', media: media.fitnessPose },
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
    stats: [
      { value: '3', label: 'Crafts under one roof' },
      { value: '4K', label: 'Cinema-grade capture' },
      { value: '48h', label: 'Fast-turn social edits' },
    ],
    background: media.aboutVideo,
  },

  services: {
    kicker: 'Our services',
    heading: 'What we do.',
    intro: 'Three crafts, one loom. Pick one or weave them together into a full content system.',
    background: media.servicesVideo,
    slideSeconds: 6,
    slides: [
      {
        id: 'videography',
        title: 'Videography',
        kicker: '01 — Motion',
        body: 'Brand films, reels, ads and event coverage shot with cinematic intent and cut for the platform they live on. Sound design, colour grade and captions included.',
        bullets: ['Brand & promo films', 'Instagram Reels & YouTube Shorts', 'Event & race-day coverage', 'Colour grading & sound design'],
        media: media.gymFrame,
      },
      {
        id: 'photography',
        title: 'Photography',
        kicker: '02 — Stills',
        body: 'Editorial-grade stills of your people, product and spaces — lit with purpose, retouched with restraint and delivered in every crop you need.',
        bullets: ['Athlete & portrait sessions', 'Product & menu photography', 'Machines in detail', 'Web, print & social crops'],
        media: media.tripod,
      },
      {
        id: 'carousels',
        title: 'Carousels',
        kicker: '03 — Content systems',
        body: 'Swipe-worthy carousels and post templates that teach, sell and build trust — designed around your voice so you can keep posting consistently.',
        bullets: ['Educational carousels', 'Brand templates', 'Monthly content calendars', 'Copywriting & hooks'],
        media: media.foam,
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
    background: media.playVideo,
    homeLabel: 'Gallery',
    homeButton: { label: 'View gallery', href: '/gallery' },
    clips: galleryClips,
    moreHeading: 'Want to see more?',
    moreBody: 'Our latest work goes up on Instagram first. Follow along, or tell us about your project and we will plan something together.',
    morePrimary: { label: 'See more on Instagram', href: 'https://www.instagram.com/thekineticloom/' },
    moreSecondary: { label: 'Fill our form', href: '/contact#form' },
  },

  clients: {
    heading: 'Our clients',
    logos: clientLogos,
  },

  process: {
    kicker: 'Our process',
    heading: 'From concept to final cut.',
    intro: 'A clear, five-stage path so you always know what is happening, what is next and when it lands.',
    // Same video as the home hero (desktop + phone versions)
    background: media.heroVideo,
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

  testimonials: {
    heading: 'Client reviews',
    background: media.fitnessPose,
    items: [
      {
        quote: 'They understood the vibe instantly. The reel got more reach in a week than our page did in a month.',
        name: 'Client name',
        role: 'Gym owner',
        photo: media.fitnessBack,
      },
      {
        quote: 'Professional, fast and genuinely creative. Our menu photos finally look like the food tastes.',
        name: 'Client name',
        role: 'Café founder',
        photo: media.foam,
      },
    ],
  },

  cta: {
    heading: 'Ready to work with us?',
    body: 'Tell us what you are building. We usually reply within 48 hours with ideas, a plan and an honest quote.',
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
    submitLabel: 'Submit',
    successMessage: 'Thank you! Your message is on its way — we will be in touch soon.',
  },

  footer: {
    heading: 'Lets Work Together',
    copyright: 'The Kinetic Loom. All rights reserved.',
    background: media.fitnessBack,
  },
}

import type { SiteContent } from '../content/types'
import { media } from '../data/media'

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
      'The Kinetic Loom is a video production agency crafting cinematic videography, photography and scroll-stopping carousels for fitness brands, small businesses and motorsport.',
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
    secondaryCta: { label: 'Our Work', href: '/industries' },
    background: media.heroVideo,
  },

  home: {
    pathwaysHeading: 'Explore the loom.',
    background: media.playVideo,
    pathways: [
      { title: 'About Us', blurb: 'Who we are and why we shoot.', href: '/about', media: media.fitnessBack },
      { title: 'What We Do', blurb: 'Videography, photography, carousels.', href: '/what-we-do', media: media.tripod },
      { title: 'Industries', blurb: 'Fitness, small business, motorsport.', href: '/industries', media: media.motorsport },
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
      { value: '3', label: 'Core industries' },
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

  industries: {
    kicker: 'Industries',
    heading: 'Who we move.',
    intro: 'Brands, athletes and teams with momentum. Here are a few of the worlds we move in, and we are always ready for the next one.',
    background: media.motorsport,
    workHeading: 'Selected work',
    items: [
      {
        slug: 'fitness',
        title: 'Fitness',
        tagline: 'Sweat, discipline and transformation — on camera.',
        intro: 'Gyms, coaches and athletes trust us to capture the grind honestly and make it look legendary. We shoot fast, low-light and in the middle of the action without slowing a session down.',
        highlights: ['Athlete & coach brand films', 'Gym launch campaigns', 'Transformation stories', 'Educational carousels'],
        cover: media.fitnessBack,
        heroMedia: media.fitnessPose,
        projects: [
          {
            id: 'rock',
            title: 'Rock',
            client: 'Athlete brand',
            year: '2026',
            featured: true,
            cover: media.fitnessBack,
            task: 'Build a personal brand for a competitive bodybuilder heading into show season — content that feels raw and earned, not staged.',
            solution: 'A two-day shoot across training and posing sessions: moody back-lit stills, slow-motion lifts and a 60-second reel cut to the rhythm of his prep.',
            result: 'A full season of posts from one shoot, and a hero reel pinned to the top of his profile.',
            gallery: [media.fitnessPose, media.fitnessBack, media.gymFrame],
          },
          {
            id: 'power-shift',
            title: 'Power Shift',
            client: 'Gym campaign',
            year: '2026',
            featured: true,
            cover: media.gymFrame,
            task: 'Launch a new strength programme with energy that cuts through a crowded feed.',
            solution: 'Stylised high-contrast edits, bold type and a carousel series breaking down the programme week by week.',
            result: 'Launch content set for Reels, Stories and paid ads — all in one shoot day.',
            gallery: [media.gymFrame, media.fitnessPose],
          },
        ],
      },
      {
        slug: 'small-businesses',
        title: 'Small Businesses',
        tagline: 'Big-brand polish for the places you love.',
        intro: 'Cafés, restaurants, studios and makers — we help local businesses look as good online as they are in person, with content packages sized for real budgets.',
        highlights: ['Menu & product photography', 'Reels that show the craft', 'Launch & offer campaigns', 'Monthly content packages'],
        cover: media.foam,
        heroMedia: media.foam,
        projects: [
          {
            id: 'fuse',
            title: 'Fuse',
            client: 'Specialty café',
            year: '2026',
            featured: true,
            cover: media.foam,
            task: 'Give a new specialty café a signature look before opening week.',
            solution: 'Macro coffee textures, slow pours and a cosy-but-premium grade — delivered as a launch reel, menu photos and a set of story templates.',
            result: 'A complete visual identity for socials, ready on day one.',
            gallery: [media.foam, media.tripod],
          },
        ],
      },
      {
        slug: 'motorsport',
        title: 'Motorsport',
        tagline: 'Chrome, torque and the moments in between.',
        intro: 'Bikes, cars, riders and race days. We capture machines in loving detail and the people who ride them at full throttle.',
        highlights: ['Machine detail films', 'Rider profiles', 'Race-day coverage', 'Dealer & garage content'],
        cover: media.motorsport,
        heroMedia: media.motorsport,
        projects: [
          {
            id: 'yezdi-heritage',
            title: 'Heritage Red',
            client: 'Classic bike owner',
            year: '2026',
            featured: true,
            cover: media.motorsport,
            task: 'Celebrate a restored classic Yezdi with content worthy of the hours poured into it.',
            solution: 'Low, warm light on every curve of the tank and chrome, intercut with the first cold start — finished as a detail film and still series.',
            result: 'A short film and print-ready stills the owner now uses for his restoration business.',
            gallery: [media.motorsport, media.tripod],
          },
        ],
      },
    ],
  },

  process: {
    kicker: 'Our process',
    heading: 'From concept to final cut.',
    intro: 'A clear, five-stage path so you always know what is happening, what is next and when it lands.',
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
    secondary: { label: 'See Our Work', href: '/industries' },
    background: media.tripod,
    // Placeholder photos: swap them for your own in /admin (Ready to work with us band → Background photos)
    photos: [media.tripod, media.fitnessPose, media.gymFrame, media.motorsport, media.fitnessBack, media.playStill],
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

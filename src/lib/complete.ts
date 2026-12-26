import type { SiteContent } from '../content/types'

/** Case studies ready to show: every part filled in, and a result with a number and a time period. */
export const completeCaseStudies = (c: SiteContent) =>
  c.caseStudies.items.filter((s) => s.business?.trim() && s.problem?.trim() && s.made?.trim() && /\d/.test(s.result || '') && s.period?.trim())

/** Packages ready to show: a name, who it suits and at least one thing included. */
export const completePackages = (c: SiteContent) => c.packages.items.filter((p) => p.name?.trim() && p.suits?.trim() && p.includes?.some((i) => i.trim()))

/** Only web, email and phone links are allowed (blocks script links pasted into the editor). */
export const safeHref = (href: string | undefined) => {
  const h = (href || '').trim()
  return /^(https?:|mailto:|tel:|\/(?!\/)|#)/i.test(h) ? h : '#'
}

export const SITE = {
  name: 'Ranjus Beauty Splash',
  artist: 'Ranjani',
  tagline: 'Bridal makeup & mehendi artist',
  whatsapp: (import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined)?.replace(/\D/g, '') ?? '',
  phone: (import.meta.env.VITE_PHONE_DISPLAY as string | undefined) ?? '',
  email: (import.meta.env.VITE_CONTACT_EMAIL as string | undefined) ?? '',
  instagram: 'https://www.instagram.com/ranjus_beautysplash/',
  instagramHandle: '@ranjus_beautysplash',
};

export function whatsappLink(message: string) {
  const text = encodeURIComponent(message);
  return SITE.whatsapp ? `https://wa.me/${SITE.whatsapp}?text=${text}` : `https://wa.me/?text=${text}`;
}

export function whatsappToCustomer(phone: string, message: string) {
  let digits = phone.replace(/\D/g, '');
  if (digits.length === 10) digits = `91${digits}`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/** tel: link for the call button. Uses the display phone if set, otherwise the WhatsApp number. */
export const callHref = (() => {
  let digits = (SITE.phone || SITE.whatsapp).replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 10) digits = `91${digits}`;
  return `tel:+${digits}`;
})();

export const inr = (n: number | null | undefined) =>
  n == null ? 'On request' : `₹${n.toLocaleString('en-IN')}`;

export const TRIAL_SLOTS = ['11:00 AM', '12:00 PM', '01:00 PM', '03:00 PM', '04:00 PM', '05:00 PM', '06:00 PM', '07:00 PM'];

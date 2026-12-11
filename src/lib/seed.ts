import type { Addon, GalleryItem, InstagramPost, MehendiDesign, Pkg } from './types';

const p = (
  n: number,
  category: Pkg['category'],
  name: string,
  tagline: string,
  description: string,
  price: number,
  price_note: string,
  features: string[],
  includes: string[],
): Pkg => ({
  id: `seed-pkg-${n}`,
  category,
  name,
  tagline,
  description,
  price,
  price_note,
  features,
  includes,
  image_url: null,
  sort_order: n,
  is_active: true,
});

export const seedPackages: Pkg[] = [
  p(1, 'bridal', 'Airbrush Bridal', 'Signature', 'A weightless, poreless finish with airbrush technology. Sweat-proof, water-resistant and picture-perfect for up to 10 hours.', 25000, 'Bridal package', ['Airbrush finish', 'Waterproof', 'Up to 10 hrs'], ['HD Matte / Dewy finish', 'Bridal hairstyling', 'Saree / Lehenga draping', 'Lashes, bindi & lenses']),
  p(2, 'bridal', 'HD Bridal', 'Classic', 'A soft, radiant finish on a lightweight HD base that enhances your natural beauty. Camera-ready and breathable.', 20000, 'Bridal package', ['Soft radiant finish', 'Lightweight base', 'Camera-ready'], ['HD Matte / Dewy finish', 'Bridal hairstyling', 'Saree / Lehenga draping', 'Lashes, bindi & lenses']),
  p(3, 'bridal', 'Muhurtham & Reception Glam', 'Two looks, one day', 'Traditional muhurtham look in the morning and a glamorous reception transformation in the evening.', 35000, 'Two-look package', ['Two complete looks', 'Hair change included', 'Jewellery setting'], ['Muhurtham makeup & hair', 'Reception makeup & hair', 'Saree / Lehenga draping']),
  p(4, 'party', 'Engagement / Sangeet Glam', 'Celebrate in style', 'A glowing, photo-ready look for your engagement, sangeet or pre-wedding events.', 10000, 'Per look', ['Long-wear finish', 'Hair styling', 'Draping'], ['Makeup', 'Hairstyle', 'Saree / Lehenga draping']),
  p(5, 'party', 'Party Makeup', 'Effortless glam', 'Elegant makeup and a quick hairdo for parties, receptions and special evenings.', 4500, 'Per person', ['Natural to glam', 'Lashes included'], ['Makeup', 'Simple hairdo']),
  p(6, 'party', 'Hairstyling', 'Beautiful hairdos', 'Bridal buns, braids, soft curls and traditional styles with fresh-flower or accessory setting.', 2500, 'Starting from', ['Bridal & party styles', 'Accessory setting'], ['Hairstyle', 'Hair accessories setting']),
  p(7, 'mehendi', 'Bridal Mehendi', 'Intricate & traditional', 'Rich, detailed bridal designs covering full hands and feet with a deep, lasting stain.', 6000, 'Full hands & feet', ['Detailed motifs', 'Natural dark stain', 'Customised designs'], ['Full hands & feet', 'Name / story motifs', 'Aftercare guidance']),
  p(8, 'mehendi', 'Arabic Mehendi', 'Bold & elegant', 'Flowing Arabic patterns, perfect for engagements and festive occasions.', 2500, 'Both hands', ['Flowing patterns', 'Quick application'], ['Both hands (front & back)']),
  p(9, 'mehendi', 'Guest / Family Mehendi', 'For everyone', 'Simple, pretty designs for family and guests at your celebration.', 300, 'Per hand', ['Simple designs', 'Group friendly'], ['Per hand design']),
  p(10, 'combo', 'Makeup & Mehendi Combo', 'Best value', 'HD bridal makeup, hairstyling and full bridal mehendi in one convenient package.', 28000, 'Bridal combo', ['Save over ₹3,000', 'One team, one schedule'], ['HD Bridal makeup', 'Bridal hairstyling', 'Bridal mehendi', 'Saree draping']),
  p(11, 'combo', 'Airbrush & Mehendi Combo', 'Complete luxury', 'Airbrush bridal makeup with hairstyling and full bridal mehendi for the perfect bridal day.', 32000, 'Bridal combo', ['Premium airbrush', 'Full bridal mehendi'], ['Airbrush Bridal makeup', 'Bridal hairstyling', 'Bridal mehendi', 'Saree draping']),
];

const a = (n: number, grp: Addon['grp'], label: string, price_label: string): Addon => ({
  id: `seed-addon-${n}`,
  grp,
  label,
  price_label,
  sort_order: n,
});

export const seedAddons: Addon[] = [
  a(1, 'additional', 'Extra saree drape', '₹1,000 / ₹500'),
  a(2, 'additional', 'Extra lehenga drape', '₹500'),
  a(3, 'additional', 'Madisar drape', '₹1,000'),
  a(4, 'additional', 'Waiting between outfit changes', '₹1,500'),
  a(5, 'additional', 'Extra hair extension / sowri', '₹500 / ₹300'),
  a(6, 'additional', 'Kunjalam / Andal kondai', '₹2,000'),
  a(7, 'trial', 'Trial makeup (at studio)', '₹3,500'),
  a(8, 'trial', 'Trial hair (at studio)', '₹2,500'),
  a(9, 'trial', 'Trial mehendi (one hand)', '₹800'),
];

export const seedGallery: GalleryItem[] = [
  ['bridal', 'Muhurtham bride'],
  ['bridal', 'Airbrush bride'],
  ['mehendi', 'Bridal mehendi'],
  ['bridal', 'Reception glam'],
  ['party', 'Sangeet look'],
  ['mehendi', 'Arabic mehendi'],
  ['bridal', 'Christian bride'],
  ['party', 'Engagement look'],
].map(([category, title], i) => ({
  id: `seed-gal-${i}`,
  category: category as GalleryItem['category'],
  title,
  image_url: null,
}));

export const seedMehendi: MehendiDesign[] = [
  ['bridal', 'Full bridal hands'],
  ['bridal', 'Bride & groom motif'],
  ['bridal', 'Traditional feet design'],
  ['arabic', 'Floral Arabic'],
  ['arabic', 'Vine pattern'],
  ['arabic', 'Bold Arabic'],
  ['simple', 'Minimal finger design'],
  ['simple', 'Single-hand motif'],
  ['kids', 'Little flower'],
  ['kids', 'Cute palm design'],
].map(([style, title], i) => ({
  id: `seed-meh-${i}`,
  style: style as MehendiDesign['style'],
  title,
  image_url: null,
}));

export const seedInstagram: InstagramPost[] = [
  ['Bridal transformation', true],
  ['Mehendi love', false],
  ['Reception glam', true],
  ['Hairstyling details', false],
].map(([caption, is_reel], i) => ({
  id: `seed-ig-${i}`,
  post_url: 'https://www.instagram.com/ranjus_beautysplash/',
  image_url: null,
  caption: caption as string,
  is_reel: is_reel as boolean,
}));

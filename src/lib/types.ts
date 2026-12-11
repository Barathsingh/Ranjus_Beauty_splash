export type PackageCategory = 'bridal' | 'party' | 'mehendi' | 'combo';

export interface Pkg {
  id: string;
  category: PackageCategory;
  name: string;
  tagline: string;
  description: string;
  price: number | null;
  price_note: string;
  features: string[];
  includes: string[];
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
}

export interface Addon {
  id: string;
  grp: 'additional' | 'trial';
  label: string;
  price_label: string;
  sort_order: number;
}

export interface GalleryItem {
  id: string;
  category: 'bridal' | 'mehendi' | 'party';
  title: string;
  image_url: string | null;
}

export interface MehendiDesign {
  id: string;
  style: 'bridal' | 'arabic' | 'simple' | 'kids';
  title: string;
  image_url: string | null;
}

export interface InstagramPost {
  id: string;
  post_url: string;
  image_url: string | null;
  caption: string;
  is_reel: boolean;
}

export type BookingType = 'booking' | 'trial' | 'consultation';
export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export interface NewBooking {
  type: BookingType;
  name: string;
  phone: string;
  email: string;
  package_name: string;
  event_date: string;
  event_time: string;
  venue_type: 'home' | 'studio' | 'destination';
  location: string;
  notes: string;
}

export interface Booking extends NewBooking {
  id: string;
  status: BookingStatus;
  reminder_sent: boolean;
  created_at: string;
}

export interface NewEnquiry {
  name: string;
  phone: string;
  email: string;
  message: string;
}

export interface Enquiry extends NewEnquiry {
  id: string;
  status: 'new' | 'replied' | 'closed';
  created_at: string;
}

export interface BlockedDate {
  id: string;
  day: string;
  reason: string;
}

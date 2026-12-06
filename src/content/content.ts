import type { IconName } from '../components/Icon';

/** Chapters of the journey - drives the nav, the scrubber and the 3D camera. */
export interface Chapter {
  id: string;
  num: string;
  label: string;
  /** Which top-nav link (if any) should be underlined while this chapter is active. */
  nav?: NavKey;
}
export type NavKey = 'how' | 'explore' | 'travelers' | 'partners' | 'app' | 'faq' | 'contact';

/**
 * The signature "From Suitcase to Suite" journey. `at` is the journey progress
 * (0-1) where the stage is fully composed: its anchor, its scrubber marker and
 * the frame shown to reduced-motion visitors.
 */
export interface Stage {
  id: string;
  at: number;
  num: string;
  label: string;
}
export const STAGES: Stage[] = [
  { id: 'arrival', at: 0, num: '01', label: 'Arrival' },
  { id: 'unpack', at: 0.15, num: '02', label: 'Unpack' },
  { id: 'city', at: 0.27, num: '03', label: 'Destination' },
  { id: 'discover', at: 0.37, num: '04', label: 'Discover' },
  { id: 'marketplace', at: 0.47, num: '05', label: 'Marketplace' },
  { id: 'booking', at: 0.565, num: '06', label: 'Booking' },
  { id: 'delivery', at: 0.69, num: '07', label: 'Delivery' },
  { id: 'room', at: 0.82, num: '08', label: 'Transformation' },
  { id: 'experience', at: 0.9, num: '09', label: 'Experience' },
  { id: 'ready', at: 0.975, num: '10', label: 'Ready' },
];

export const CHAPTERS: Chapter[] = [
  ...STAGES.map((s) => ({ id: s.id, num: s.num, label: s.label, nav: s.id === 'arrival' ? undefined : ('how' as NavKey) })),
  { id: 'app', num: '11', label: 'The app', nav: 'app' },
  { id: 'network', num: '12', label: 'The network', nav: 'how' },
  { id: 'explore', num: '13', label: 'Explore', nav: 'explore' },
  { id: 'travelers', num: '14', label: 'For travelers', nav: 'travelers' },
  { id: 'partners', num: '15', label: 'Hotels & vendors', nav: 'partners' },
  { id: 'about', num: '16', label: 'About', nav: 'contact' },
  { id: 'faq', num: '17', label: 'Questions', nav: 'faq' },
  { id: 'finale', num: '18', label: 'Destination' },
  { id: 'contact', num: '19', label: 'Contact', nav: 'contact' },
];

export const NAV_LINKS: { key: NavKey; label: string; href: string }[] = [
  { key: 'how', label: 'How it works', href: '#unpack' },
  { key: 'explore', label: 'Explore', href: '#explore' },
  { key: 'travelers', label: 'Travelers', href: '#travelers' },
  { key: 'partners', label: 'Hotels & vendors', href: '#partners' },
  { key: 'app', label: 'App', href: '#app' },
  { key: 'faq', label: 'FAQ', href: '#faq' },
  { key: 'contact', label: 'Contact', href: '#contact' },
];

export interface Category {
  slug: string;
  name: string;
  icon: IconName;
  blurb: string;
  examples: string[];
  hue: 'cyan' | 'amber';
}

export const CATEGORIES: Category[] = [
  {
    slug: 'electronics',
    name: 'Technology & electronics',
    icon: 'laptop',
    blurb: 'Laptops, monitors, tablets and chargers for the work trip that needs more than a phone.',
    examples: ['Laptops', 'Monitors', 'Tablets', 'Power banks'],
    hue: 'cyan',
  },
  {
    slug: 'gaming',
    name: 'Gaming & entertainment',
    icon: 'console',
    blurb: 'Consoles, controllers, speakers and projectors that turn a quiet evening into a night in.',
    examples: ['Consoles', 'Projectors', 'Speakers', 'Board games'],
    hue: 'amber',
  },
  {
    slug: 'fitness',
    name: 'Sports & fitness',
    icon: 'dumbbell',
    blurb: 'Keep your routine without hauling weights through an airport.',
    examples: ['Dumbbells', 'Yoga mats', 'Bikes', 'Rackets'],
    hue: 'cyan',
  },
  {
    slug: 'photography',
    name: 'Photography & cameras',
    icon: 'camera',
    blurb: 'Capture the trip properly - cameras, lenses, action cams and stabilisers.',
    examples: ['Mirrorless cameras', 'Action cams', 'Gimbals', 'Tripods'],
    hue: 'amber',
  },
  {
    slug: 'baby-family',
    name: 'Baby & family',
    icon: 'stroller',
    blurb: 'Strollers, travel cots, high chairs and car seats - waiting when you arrive.',
    examples: ['Strollers', 'Travel cots', 'High chairs', 'Car seats'],
    hue: 'cyan',
  },
  {
    slug: 'travel-essentials',
    name: 'Travel essentials',
    icon: 'adapter',
    blurb: 'Adapters, steamers, luggage scales and the small things you only notice once they are missing.',
    examples: ['Plug adapters', 'Steamers', 'Hair tools', 'Luggage'],
    hue: 'amber',
  },
  {
    slug: 'outdoor',
    name: 'Outdoor equipment',
    icon: 'tent',
    blurb: 'Hiking, beach and camping gear for the day you decide to go further.',
    examples: ['Backpacks', 'Beach gear', 'Camping kits', 'Poles'],
    hue: 'cyan',
  },
  {
    slug: 'lifestyle',
    name: 'Lifestyle accessories',
    icon: 'sunglasses',
    blurb: 'Accessories for the occasion you did not pack for.',
    examples: ['Umbrellas', 'Bags', 'Event accessories', 'Watches'],
    hue: 'amber',
  },
  {
    slug: 'everyday',
    name: 'Everyday necessities',
    icon: 'essentials',
    blurb: 'Practical everyday items for longer stays, delivered to supported accommodations.',
    examples: ['Kitchen tools', 'Irons', 'Fans & heaters', 'Extension leads'],
    hue: 'cyan',
  },
];

export interface FaqItem {
  q: string;
  a: string;
}

export const FAQ: FaqItem[] = [
  {
    q: 'What is Roomsir?',
    a: 'Roomsir is a hospitality rental marketplace. It connects travelers and hotel guests with local vendors and accommodation providers, so you can rent the products you need during your stay and have them delivered to where you are staying.',
  },
  {
    q: 'How do I rent something?',
    a: 'Open the Roomsir app at app.roomsir.com, choose your destination and accommodation, browse what is available nearby, select your rental dates and book. Your items are delivered to your accommodation and collected again when your rental ends.',
  },
  {
    q: 'What does it cost?',
    a: 'Each listing shows its price for the rental period you select. You pay for your chosen rental period plus any applicable fees, which are disclosed before you confirm your booking.',
  },
  {
    q: 'Where does Roomsir deliver?',
    a: 'Availability depends on your destination and on the vendors serving it. Enter your city and accommodation in the app to see what can be delivered to you.',
  },
  {
    q: 'How do returns work?',
    a: 'When your rental period ends, items are collected from or returned at your accommodation according to the instructions in your booking. You can follow and manage your active rentals in the app.',
  },
  {
    q: 'Is my payment secure?',
    a: 'Bookings and payments are handled inside the Roomsir marketplace at app.roomsir.com. This marketing website never asks for or stores payment details.',
  },
  {
    q: 'I run a hotel. How can we work with Roomsir?',
    a: 'Send us a partnership inquiry using the form in the Hotels & vendors section. We will get back to you to discuss how Roomsir can extend the amenities available to your guests.',
  },
  {
    q: 'I own a rental business. How do I become a vendor?',
    a: 'Vendors register directly in the Roomsir app. Once approved you can list products, manage availability, receive and fulfil rental orders and track your earnings and payouts in one place.',
  },
  {
    q: 'Is there a mobile app?',
    a: 'Roomsir works in any modern mobile browser at app.roomsir.com. Native app store links will be published on this site when the apps are available.',
  },
];

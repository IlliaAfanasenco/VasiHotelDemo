/**
 * Brand assets. Logo and photography come from vasidhermi.com (used with the
 * client's permission for this demo). Replace files in /public/brand or change
 * the paths here — no component refers to an image path directly.
 */
export const BRAND = {
  logo: { src: "/brand/logo.png", width: 300, height: 121 },
  property: "Vasi Hotel · Dhërmi",
  photos: {
    coast: "/brand/coast.jpg",
    beach: "/brand/beach.jpg",
    restaurant: "/brand/restaurant.jpg",
    architecture: "/brand/architecture.jpg",
    housekeeping: "/brand/housekeeping.jpg",
  },
} as const;

const DEPARTMENT_PHOTOS: Record<string, string> = {
  hotel: BRAND.photos.housekeeping,
  restaurant: BRAND.photos.restaurant,
  amenities: BRAND.photos.beach,
  "general-maintenance": BRAND.photos.architecture,
  parking: BRAND.photos.coast,
};

/** Departments without their own photo get a plain brand-coloured card. */
export function departmentPhoto(slug: string): string | undefined {
  return DEPARTMENT_PHOTOS[slug];
}

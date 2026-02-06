// Product configuration data
import hijabDustyRose from '@/assets/hijab-dusty-rose.jpg';
import hijabSageGreen from '@/assets/hijab-sage-green.jpg';
import hijabCream from '@/assets/hijab-cream.jpg';
import hijabCharcoal from '@/assets/hijab-charcoal.jpg';
import hijabBlushPink from '@/assets/hijab-blush-pink.jpg';
import hijabNavy from '@/assets/hijab-navy.jpg';

export interface ProductColor {
  id: string;
  name: string;
  nameBn: string;
  hex: string;
  image: string;
}

export interface ProductSize {
  id: string;
  name: string;
  nameBn: string;
}

export interface StockItem {
  colorId: string;
  sizeId: string;
  quantity: number;
}

export interface Coupon {
  code: string;
  discountPercent: number;
  active: boolean;
}

// Product colors with associated images
export const productColors: ProductColor[] = [
  {
    id: 'dusty-rose',
    name: 'Dusty Rose',
    nameBn: 'ডাস্টি রোজ',
    hex: '#d4a5a5',
    image: hijabDustyRose,
  },
  {
    id: 'sage-green',
    name: 'Sage Green',
    nameBn: 'সেজ গ্রিন',
    hex: '#9caf88',
    image: hijabSageGreen,
  },
  {
    id: 'cream',
    name: 'Cream',
    nameBn: 'ক্রিম',
    hex: '#f5f0e8',
    image: hijabCream,
  },
  {
    id: 'charcoal',
    name: 'Charcoal',
    nameBn: 'চারকোল',
    hex: '#4a4a4a',
    image: hijabCharcoal,
  },
  {
    id: 'blush-pink',
    name: 'Blush Pink',
    nameBn: 'ব্লাশ পিংক',
    hex: '#e8c4c4',
    image: hijabBlushPink,
  },
  {
    id: 'navy',
    name: 'Navy',
    nameBn: 'নেভি',
    hex: '#2c3e50',
    image: hijabNavy,
  },
];

// Product sizes
export const productSizes: ProductSize[] = [
  { id: 's', name: 'S', nameBn: 'এস (ছোট)' },
  { id: 'm', name: 'M', nameBn: 'এম (মাঝারি)' },
  { id: 'l', name: 'L', nameBn: 'এল (লম্বা)' },
  { id: 'xl', name: 'XL', nameBn: 'এক্সএল (অতিরিক্ত লম্বা)' },
  { id: 'custom', name: 'Custom', nameBn: 'কাস্টম' },
];

// Stock availability
export const stockData: StockItem[] = [
  { colorId: 'dusty-rose', sizeId: 's', quantity: 15 },
  { colorId: 'dusty-rose', sizeId: 'm', quantity: 20 },
  { colorId: 'dusty-rose', sizeId: 'l', quantity: 10 },
  { colorId: 'dusty-rose', sizeId: 'xl', quantity: 5 },
  { colorId: 'dusty-rose', sizeId: 'custom', quantity: 100 },
  { colorId: 'sage-green', sizeId: 's', quantity: 8 },
  { colorId: 'sage-green', sizeId: 'm', quantity: 12 },
  { colorId: 'sage-green', sizeId: 'l', quantity: 6 },
  { colorId: 'sage-green', sizeId: 'xl', quantity: 0 },
  { colorId: 'sage-green', sizeId: 'custom', quantity: 100 },
  { colorId: 'cream', sizeId: 's', quantity: 25 },
  { colorId: 'cream', sizeId: 'm', quantity: 30 },
  { colorId: 'cream', sizeId: 'l', quantity: 20 },
  { colorId: 'cream', sizeId: 'xl', quantity: 10 },
  { colorId: 'cream', sizeId: 'custom', quantity: 100 },
  { colorId: 'charcoal', sizeId: 's', quantity: 10 },
  { colorId: 'charcoal', sizeId: 'm', quantity: 15 },
  { colorId: 'charcoal', sizeId: 'l', quantity: 8 },
  { colorId: 'charcoal', sizeId: 'xl', quantity: 3 },
  { colorId: 'charcoal', sizeId: 'custom', quantity: 100 },
  { colorId: 'blush-pink', sizeId: 's', quantity: 18 },
  { colorId: 'blush-pink', sizeId: 'm', quantity: 22 },
  { colorId: 'blush-pink', sizeId: 'l', quantity: 12 },
  { colorId: 'blush-pink', sizeId: 'xl', quantity: 7 },
  { colorId: 'blush-pink', sizeId: 'custom', quantity: 100 },
  { colorId: 'navy', sizeId: 's', quantity: 5 },
  { colorId: 'navy', sizeId: 'm', quantity: 10 },
  { colorId: 'navy', sizeId: 'l', quantity: 4 },
  { colorId: 'navy', sizeId: 'xl', quantity: 0 },
  { colorId: 'navy', sizeId: 'custom', quantity: 100 },
];

// Coupons
export const coupons: Coupon[] = [
  { code: 'WELCOME10', discountPercent: 10, active: true },
  { code: 'HIJAB20', discountPercent: 20, active: true },
  { code: 'FIRSTORDER', discountPercent: 15, active: true },
];

// Product base price
export const productPrice = 850; // BDT

// Helper functions
export const getStock = (colorId: string, sizeId: string): number => {
  const stock = stockData.find(
    (s) => s.colorId === colorId && s.sizeId === sizeId
  );
  return stock?.quantity ?? 0;
};

export const validateCoupon = (code: string): Coupon | null => {
  const coupon = coupons.find(
    (c) => c.code.toUpperCase() === code.toUpperCase() && c.active
  );
  return coupon ?? null;
};

export const getColorById = (id: string): ProductColor | undefined => {
  return productColors.find((c) => c.id === id);
};

export const getSizeById = (id: string): ProductSize | undefined => {
  return productSizes.find((s) => s.id === id);
};

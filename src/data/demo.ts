// Sample data for the three demos. Everything here is made up, and the page says so.
export type Review = { product: string; text: string; stars: number; ok: boolean; check: string; why: string };
export const reviews: Review[] = [
  { product: 'Almond butter', text: 'Peanut butter was too salty.', stars: 2, ok: false, check: 'relevance', why: 'The review is about a different product.' },
  { product: 'Smartphone', text: 'Battery drains fast.', stars: 2, ok: true, check: '', why: 'Short and negative, but it is about the product.' },
  { product: 'Steel water bottle', text: 'Box was damaged.', stars: 1, ok: false, check: 'seller_service', why: 'It is about the delivery, not the bottle.' },
  { product: 'Cotton kurta', text: 'Kapda bahut accha hai, value for money', stars: 5, ok: false, check: 'non_english', why: 'Hindi in English letters, mixed with English.' },
  { product: 'Bluetooth speaker', text: 'good good good nice good', stars: 5, ok: false, check: 'unclear', why: 'Repeated words. Nothing about sound, battery or build.' },
  { product: 'Pressure cooker', text: 'Whistle is loud but the rice comes out perfect every time.', stars: 5, ok: true, check: '', why: 'Clear, in English and about this product.' },
];

// Nine small files, as messy as real ones: labels typed three ways, one duplicate, one file that knows the item, another the branch.
export type Row = Record<string, string>;
export const files: Array<{ name: string; rows: Row[] }> = [
  { name: 'Stock', rows: [{ label: 'RG-101', branch: 'Pune' }, { label: 'rg102', branch: 'Delhi' }, { label: 'ER 201', branch: 'Pune' }, { label: 'RG-101', branch: 'Pune' }, { label: 'PD-301', branch: 'Lucknow' }] },
  { name: 'Stock, stones', rows: [{ label: 'RG101', stone: 'Round' }, { label: 'RG-102', stone: 'Oval' }, { label: 'er201', stone: 'Pear' }, { label: 'PD 301', stone: 'Round' }] },
  { name: 'Sales', rows: [{ label: 'NK-401', branch: 'Delhi' }, { label: 'er-202', branch: 'Pune' }] },
  { name: 'Sales, stones', rows: [{ label: 'NK401', stone: 'Emerald cut' }, { label: 'ER 202', stone: 'Round' }] },
  { name: 'Transit voucher', rows: [{ voucher: 'V7', branch: 'Dehradun' }] },
  { name: 'Transit labels', rows: [{ label: 'BR 501', voucher: 'V7', stone: 'Round' }] },
  { name: 'Master sheet', rows: [{ design: 'RG', item: 'Ring' }, { design: 'ER', item: 'Earrings' }, { design: 'PD', item: 'Pendant' }, { design: 'NK', item: 'Necklace' }, { design: 'BR', item: 'Bracelet' }] },
  { name: 'Categories', rows: [{ item: 'Ring', category: 'Hand' }, { item: 'Bracelet', category: 'Hand' }, { item: 'Earrings', category: 'Ear' }, { item: 'Pendant', category: 'Neck' }, { item: 'Necklace', category: 'Neck' }] },
  { name: 'Day before', rows: [{ label: 'RG101' }, { label: 'RG102' }, { label: 'ER201' }, { label: 'ER202' }, { label: 'NK401' }, { label: 'BR501' }] },
];

// One made-up assistant's answers: which of four invented brands each answer names.
export const brands = ['Norra', 'Veld', 'Ilmen', 'Sarto'];
export const questions: Array<{ q: string; named: boolean; hit: number[] }> = [
  { q: 'What is Norra?', named: true, hit: [1, 0, 0, 0] },
  { q: 'Is Norra better than Veld?', named: true, hit: [1, 1, 0, 0] },
  { q: 'Norra or Ilmen for a gift?', named: true, hit: [1, 0, 1, 0] },
  { q: 'Best sofa brands in India', named: false, hit: [1, 1, 1, 1] },
  { q: 'Sofa for a small flat', named: false, hit: [0, 1, 1, 0] },
  { q: 'Where to buy a sofa in Pune', named: false, hit: [1, 1, 0, 1] },
];

import { Product, Category } from '@/types/admin';

export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')     // Replace spaces with -
    .replace(/[^\w-]+/g, '')  // Remove all non-word chars
    .replace(/--+/g, '-')     // Replace multiple - with single -
    .toUpperCase();           // DALIA style is uppercase SKUs
}

export function generateSku(category: Category, existingProducts: Product[]): string {
  const prefix = getCategoryPrefix(category.nameEn);
  
  // Find highest counter for this prefix
  const categorySkus = existingProducts
    .filter(p => p.sku.startsWith(prefix))
    .map(p => {
      const match = p.sku.match(new RegExp(`^${prefix}-(\\d+)`));
      return match ? parseInt(match[1]) : 0;
    });

  const counter = Math.max(0, ...categorySkus) + 1;
  return `${prefix}-${counter.toString().padStart(4, '0')}`;
}

function getCategoryPrefix(name: string): string {
  const n = name.toLowerCase();
  if (n.includes('stainless')) return 'SS';
  if (n.includes('gold') || n.includes('thai')) return 'TG';
  if (n.includes('xuping')) return 'XP';
  if (n.includes('necklace')) return 'NK';
  if (n.includes('bracelet')) return 'BR';
  if (n.includes('earring')) return 'ER';
  if (n.includes('ring')) return 'RG';
  return name.substring(0, 2).toUpperCase();
}

export function generateVariantSku(productSku: string, attributes: Record<string, string>): string {
  const attrValues = Object.values(attributes)
    .map(v => slugify(v))
    .filter(Boolean)
    .join('-');
    
  return attrValues ? `${productSku}-${attrValues}` : productSku;
}


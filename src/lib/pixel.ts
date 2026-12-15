import { withBase } from './base';
export const RESOURCE_ICON: Record<string, string> = {
  ORE: 'ore', WOOD: 'wood', SALT: 'salt', FRUIT: 'fruit', RUBBER: 'rubber',
};

export const CATEGORY_ICON: Record<string, string> = {
  RESOURCE: 'ore', MATERIAL: 'rubber', CROP: 'sprout', DISH: 'pot',
  EQUIPMENT: 'backpack', EXPEDITION: 'whale',
};

export const GUIDE_ICON: Record<string, string> = {
  start: 'map', economy: 'coin', farming: 'sprout', cooking: 'pot',
  gathering: 'hammer', land: 'house', travel: 'road', pitfalls: 'warning', updates: 'bell',
  crafting: 'hammer', skills: 'book', merchants: 'coin', social: 'megaphone',
  'art-fashion': 'heart', expedition: 'whale',
};

export const GUIDE_ART_ICONS: Record<string, string[]> = {
  start: ['map', 'whale', 'coin'],
  economy: ['coin', 'crate', 'chart'],
  farming: ['sprout', 'crop-WHEAT', 'crop-PUMPKIN'],
  cooking: ['pot', 'dish-HEARTY_STEW', 'heart'],
  gathering: ['hammer', 'ore', 'backpack'],
  land: ['house', 'backpack', 'road'],
  travel: ['road', 'backpack', 'compass'],
  pitfalls: ['warning', 'bell', 'shield'],
  updates: ['bell', 'scroll', 'road'],
  crafting: ['hammer', 'backpack', 'crate'],
  skills: ['book', 'scroll', 'bell'],
  merchants: ['coin', 'crate', 'chart'],
  social: ['megaphone', 'paper', 'person'],
  'art-fashion': ['heart', 'star', 'scroll'],
  expedition: ['whale', 'compass', 'map'],
};

export function cropIcon(code: string): string {
  return withBase('/pixel/crop-' + code + '.png');
}
export function dishIcon(code: string): string {
  return withBase('/pixel/dish-' + code + '.png');
}
export function iconPath(name: string): string {
  return withBase('/pixel/' + name + '.png');
}

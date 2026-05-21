import { SeededRandom } from './noise';

const PREFIXES = ['Al', 'Ar', 'El', 'Em', 'Er', 'Eth', 'Gal', 'Gor', 'Grim', 'Hal', 'Ir', 'Ith', 'Kael', 'Kor', 'Lir', 'Mel', 'Mor', 'Nir', 'Or', 'Prel', 'Ril', 'Sil', 'Thal', 'Thor', 'Ur', 'Val', 'Var', 'Zar'];
const MIDDLES = ['a', 'ae', 'ai', 'an', 'ara', 'ath', 'dor', 'dun', 'en', 'eth', 'fal', 'fin', 'gal', 'hal', 'ian', 'iel', 'in', 'ion', 'ir', 'is', 'ith', 'lar', 'len', 'lin', 'lor', 'mar', 'mir', 'mor', 'nar', 'nir', 'on', 'or', 'oth', 'ran', 'ren', 'rin', 'ron', 'sar', 'sel', 'sen', 'sor', 'tal', 'tan', 'tar', 'thal', 'than', 'thar', 'tin', 'tor', 'tur', 'ul', 'un', 'ur', 'val', 'van', 'var', 'vel', 'ven', 'ver', 'vil', 'vor', 'wyn', 'yan', 'yon'];
const SUFFIXES = ['aar', 'adir', 'ador', 'ain', 'al', 'alas', 'ald', 'alis', 'all', 'alon', 'amar', 'amir', 'amore', 'an', 'and', 'ane', 'ania', 'ans', 'ant', 'ar', 'ara', 'aran', 'ard', 'are', 'ari', 'aris', 'arith', 'aron', 'as', 'ast', 'ath', 'aton', 'avar'];
const MOUNTAIN_WORDS = ['Peak', 'Spire', 'Crown', 'Fang', 'Crag', 'Pinnacle', 'Summit', 'Tor', 'Heights', 'Ridge'];
const SEA_WORDS = ['Sea', 'Bay', 'Gulf', 'Strait', 'Sound', 'Reach', 'Bight', 'Waters', 'Deep', 'Abyss'];
const FOREST_WORDS = ['Forest', 'Wood', 'Grove', 'Thicket', 'Wildwood', 'Copse', 'Weald', 'Brake'];
const REGION_WORDS = ['Lands', 'Vale', 'March', 'Realm', 'Domain', 'Province', 'Expanse', 'Wastes', 'Reaches'];

function syllable(rng: SeededRandom): string {
  const type = rng.int(0, 2);
  if (type === 0) return rng.pick(PREFIXES);
  if (type === 1) return rng.pick(MIDDLES);
  return rng.pick(SUFFIXES);
}

export function generateName(rng: SeededRandom, type: 'place' | 'mountain' | 'sea' | 'forest' | 'region' = 'place'): string {
  const numSyllables = rng.int(2, 4);
  let base = '';
  for (let i = 0; i < numSyllables; i++) {
    base += syllable(rng);
  }
  base = base.charAt(0).toUpperCase() + base.slice(1);

  switch (type) {
    case 'mountain': return `${base} ${rng.pick(MOUNTAIN_WORDS)}`;
    case 'sea': return `${rng.pick(SEA_WORDS)} of ${base}`;
    case 'forest': return `${base} ${rng.pick(FOREST_WORDS)}`;
    case 'region': return `${base} ${rng.pick(REGION_WORDS)}`;
    default: return base;
  }
}

export function generateCityName(rng: SeededRandom): string {
  return generateName(rng, 'place');
}

export function generateRegionNames(rng: SeededRandom, count: number): string[] {
  return Array.from({ length: count }, () => generateName(rng, 'region'));
}

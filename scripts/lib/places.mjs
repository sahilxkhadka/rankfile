// Works out which countries a free-text GitHub location really names.
// GitHub's search matches single words, so "Guadalajara, Spain" turns up for Mexico
// and "Birmingham, Alabama" for the United Kingdom. This decides who stays.

const LANGUAGES = ['en', 'fr', 'es', 'de', 'pt', 'it', 'nl', 'pl', 'sv', 'tr', 'id', 'vi', 'ru', 'uk', 'ar', 'zh', 'ja', 'ko'];
const TOO_MANY = 5; // someone who names more countries than this isn't telling us where they live
const LONGEST = 6; // words in the longest place name we look for

const words = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);

export function placeFinder(countries) {
  const places = new Map(); // "new south wales" -> { names: Set of slugs, cities: Set of slugs }
  const codes = new Map(); // "ma" -> ['united-states', 'brazil', 'morocco'], the likeliest first
  const add = (text, kind, slug) => {
    const key = words(text).join(' ');
    if (!key) return;
    if (!places.has(key)) places.set(key, { names: new Set(), cities: new Set() });
    places.get(key)[kind].add(slug);
  };
  const inLanguage = LANGUAGES.map((language) => new Intl.DisplayNames([language], { type: 'region', fallback: 'none' }));
  for (const country of countries) {
    const cities = new Set(country.cities.map((city) => city.toLowerCase()));
    for (const name of [country.name, ...(country.names ?? []), ...inLanguage.map((names) => names.of(country.iso) ?? '')]) add(name, 'names', country.slug);
    for (const term of country.terms) {
      if (!term.startsWith(',')) add(term, cities.has(term.toLowerCase()) ? 'cities' : 'names', country.slug);
    }
    for (const city of country.cities) add(city, 'cities', country.slug);
  }
  // Terms like ", MA" are state codes. Many double as a state or country code elsewhere.
  const addCode = (code, slug) => codes.set(code.toLowerCase(), [...(codes.get(code.toLowerCase()) ?? []), slug]);
  for (const { slug, terms } of countries) for (const term of terms) if (/^,\s*[A-Z]{2}$/.test(term)) addCode(term.slice(-2), slug);
  for (const { slug, iso } of countries) addCode(iso, slug);
  for (const country of countries) for (const code of country.codes ?? []) addCode(code, country.slug);

  /** The place names in one part of a location, left to right. Longer names win: "New Mexico" isn't Mexico. */
  function find(part) {
    const list = words(part);
    const found = [];
    for (let i = 0; i < list.length; ) {
      let length = Math.min(LONGEST, list.length - i);
      while (length > 0 && !places.has(list.slice(i, i + length).join(' '))) length--;
      if (length > 0) found.push(places.get(list.slice(i, i + length).join(' ')));
      i += length || 1;
    }
    const owners = codes.get(/,\s*([a-z]{2,3})\W*$/i.exec(part)?.[1].toLowerCase());
    if (owners) {
      // "Toronto, CA" is Canada and "San Francisco, CA" is California: the city decides.
      const owner = owners.find((slug) => found.some((place) => place.cities.has(slug) || place.names.has(slug))) ?? owners[0];
      found.push({ names: new Set([owner]), cities: new Set() });
    }
    return found;
  }

  /** Every country the location names. A city counts unless the text goes on to put it in another country. */
  function countriesIn(location) {
    const named = new Set();
    for (const part of location.split(/[/|&;+•·→]|\s(?:and|or)\s/i)) {
      const found = find(part);
      found.forEach((place, i) => {
        for (const slug of place.names) named.add(slug);
        for (const slug of place.cities) {
          const next = found.slice(i + 1).find((other) => other.names.size > 0 || !other.cities.has(slug));
          const elsewhere = next && next.names.size > 0 && !next.names.has(slug);
          if (!elsewhere) named.add(slug);
        }
      });
    }
    return named;
  }

  return {
    countriesIn,
    /** False when a location clearly names other countries and not this one, or half the world. */
    belongs(location, slug) {
      const country = countries.find((c) => c.slug === slug);
      const text = ` ${words(location).join(' ')} `;
      if (country.exclude?.some((term) => text.includes(` ${words(term).join(' ')} `))) return false;
      const named = countriesIn(location);
      return named.size === 0 || (named.has(slug) && named.size <= TOO_MANY);
    },
    /** The one country a location names, or null when it names none or several. */
    homeOf(location) {
      const named = [...countriesIn(location)];
      return named.length === 1 ? named[0] : null;
    },
  };
}

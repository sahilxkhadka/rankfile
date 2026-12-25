import assert from 'node:assert/strict';
import { test } from 'node:test';
import { places } from '../scripts/lib/store.mjs';

const listed = (location, slug) => assert.ok(places.belongs(location, slug), `${location} belongs in ${slug}`);
const turnedAway = (location, slug) => assert.ok(!places.belongs(location, slug), `${location} doesn't belong in ${slug}`);

test('a city in another country is turned away', () => {
  turnedAway('Guadalajara, Spain (Remote)', 'mexico');
  turnedAway('Benin City, Edo State, Nigeria', 'benin');
  turnedAway('Birmingham, Alabama', 'united-kingdom');
  turnedAway('Hamilton, Ontario', 'new-zealand');
  turnedAway('Santa Fe, New Mexico', 'mexico');
  turnedAway('Juba, South Sudan', 'sudan');
});

test('the country people write decides for cities two countries list', () => {
  listed('Jerusalem, Israel', 'israel');
  turnedAway('Jerusalem, Israel', 'palestine');
  listed('Jerusalem, Palestine', 'palestine');
  turnedAway('Jerusalem, Palestine', 'israel');
  listed('Jerusalem', 'israel');
  listed('Jerusalem', 'palestine');
});

test('two-letter codes follow the city', () => {
  listed('Toronto, CA', 'canada');
  listed('San Francisco, CA', 'united-states');
  listed('Berlin, DE', 'germany');
  listed('Perth, WA', 'australia');
  turnedAway('Dublin, CA', 'ireland');
  turnedAway('Cambridge, MA', 'united-kingdom');
});

test('people who name several places are ranked in each', () => {
  for (const slug of ['united-kingdom', 'united-states']) listed('London / San Francisco', slug);
  for (const slug of ['rwanda', 'dr-congo', 'united-arab-emirates']) listed('Kigali, Kinshasa, Dubai, United Arab Emirates', slug);
  for (const slug of ['ireland', 'united-kingdom']) listed('Belfast, Northern Ireland', slug);
});

test('a list of half the world is no home', () => {
  turnedAway('nepal japan india egypt italy spain france', 'nepal');
});

test('other languages, cities and unknown words stay', () => {
  listed('Oran, Algérie', 'algeria');
  listed('Tbilisi, Georgia', 'georgia');
  listed('Atlanta, Georgia', 'united-states');
  listed('Kathmandu,NP', 'nepal');
  listed('somewhere quiet', 'nepal');
});

test('a home needs exactly one country', () => {
  assert.equal(places.homeOf('Kathmandu, Nepal'), 'nepal');
  assert.equal(places.homeOf('Delhi and Kathmandu'), null);
  assert.equal(places.homeOf(''), null);
});

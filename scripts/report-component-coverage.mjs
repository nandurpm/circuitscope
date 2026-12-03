import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import profiles from '../data/component-profiles.mjs';

const inventory = JSON.parse(readFileSync(new URL('../data/component-inventory.json', import.meta.url), 'utf8'));
const slots = inventory.categories.flatMap(c => c.topics.map(topic => ({category:c.id, topic})));
const rawNames = new Set([...slots.map(x => x.topic), ...inventory.additional]);
const aliases = new Map(Object.entries(inventory.aliases));
function canonical(topic, seen = new Set()) {
  assert.ok(!seen.has(topic), 'Inventory alias cycle at ' + topic);
  assert.ok(rawNames.has(topic), 'Unknown inventory topic: ' + topic);
  if (!aliases.has(topic)) return topic;
  return canonical(aliases.get(topic), new Set([...seen, topic]));
}
const required = new Set(slots.map(s => canonical(s.topic)));
const extras = new Set(inventory.additional.map(topic => canonical(topic)));
const categoryIds = new Set(inventory.categories.map(c => c.id));
const rowKey = (category, topic) => JSON.stringify([category, canonical(topic)]);
const knownRows = new Set(slots.map(s => rowKey(s.category, s.topic)));
const perTopic = new Map();
const indexed = new Set();
const coveredExtras = new Set();
for (const profile of profiles) {
  const topic = canonical(profile.topic);
  assert.ok(!perTopic.has(topic), 'Multiple public profiles for ' + topic);
  perTopic.set(topic, profile.id);
  if (profile.supplement) {
    const extra = canonical(profile.supplement.topic);
    assert.ok(extras.has(extra) && !coveredExtras.has(extra), 'Invalid or duplicate supplemental topic: ' + extra);
    assert.ok(profile.supplement.en && profile.supplement.ta && profile.supplement.ref?.[1]);
    coveredExtras.add(extra);
  }
  for (const membership of [profile.category, ...(profile.additionalCategories ?? [])]) {
    const key = rowKey(membership, profile.topic);
    assert.ok(categoryIds.has(membership), 'Unknown profile category: ' + membership);
    if (extras.has(topic) && !required.has(topic)) continue;
    assert.ok(knownRows.has(key), 'Profile category is not in the inventory: ' + key);
    assert.ok(!indexed.has(key), 'Repeated index entry for ' + key);
    indexed.add(key);
  }
}
const groups = inventory.categories.map(category => {
  const covered = category.topics.filter(topic => indexed.has(rowKey(category.id, topic))).length;
  return {category:category.label, covered, total:category.topics.length};
});
const coveredSlots = groups.reduce((sum, group) => sum + group.covered, 0);
const coveredConcepts = [...required].filter(topic => perTopic.has(topic)).length;
const extra = inventory.additional.map(topic => ({name:topic, covered:perTopic.has(canonical(topic)) || coveredExtras.has(canonical(topic))}));
const report = {publicProfiles:profiles.length, coveredSlots, inventorySlots:slots.length, coveredConcepts, inventoryConcepts:required.size, groups, extra};
if (process.argv.includes('--json')) console.log(JSON.stringify(report, null, 2));
else {
  console.log('Public profiles: ' + report.publicProfiles);
  console.log('Indexed category slots: ' + report.coveredSlots + '/' + report.inventorySlots);
  console.log('Unique base topics: ' + report.coveredConcepts + '/' + report.inventoryConcepts + ' (after repeat names and declared aliases)');
  for (const {category, covered, total} of groups) console.log(covered + '/' + total + '  ' + category);
  for (const {name, covered} of extra) console.log('Separate requirement: ' + name + ' (' + (covered ? 'profile available' : 'not covered') + ')');
}

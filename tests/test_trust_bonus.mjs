import test from 'node:test';
import assert from 'node:assert/strict';
import { isDefaultNickname, evaluateTrustBonus, sortNeedsWithTrustBonus } from '../src/lib/trust-bonus.mjs';

test('default system nicknames do not count as real-name bonus', () => {
  assert.equal(isDefaultNickname('冒險者-f213ab'), true);
  assert.equal(isDefaultNickname('Adventurer-1234abcd'), true);
  assert.equal(isDefaultNickname(''), true);
  assert.equal(isDefaultNickname('傅建瑋'), false);

  const anon = evaluateTrustBonus({ display_name: '冒險者-f213ab' });
  assert.equal(anon.isRealNameBonus, false);
  assert.equal(anon.tier, 'standard');
  assert.equal(anon.score, 0);
});

test('real name and public links accumulate transparent bonus', () => {
  const named = evaluateTrustBonus({ display_name: '傅建瑋' });
  assert.equal(named.isRealNameBonus, true);
  assert.equal(named.score, 25);
  assert.equal(named.tier, 'bonus');
  assert.deepEqual(named.badges, ['實名稱呼']);

  const strong = evaluateTrustBonus({
    display_name: '傅建瑋',
    github_login: 'j0935586110-lgtm',
    forum_username: 'jianwei',
    tagline: '全端與 AI 自動化工程師',
    featured_repositories: ['adventurers-guild'],
  });
  assert.equal(strong.isRealNameBonus, true);
  assert.equal(strong.score, 100);
  assert.equal(strong.tier, 'strong');
  assert.deepEqual(strong.badges, ['實名稱呼', 'GitHub', '論壇身分']);
});

test('sortNeedsWithTrustBonus prioritizes real-name bonus without excluding anonymous by default', () => {
  const needs = [
    { id: '1', owner_id: 'u-anon', title: '匿名需求' },
    { id: '2', owner_id: 'u-name', title: '實名需求' },
    { id: '3', owner_id: 'u-strong', title: '實名+GitHub需求' },
  ];
  const profiles = {
    'u-anon': { display_name: '冒險者-0001' },
    'u-name': { display_name: '王小明' },
    'u-strong': { display_name: '林小華', github_login: 'linhua' },
  };

  const prioritized = sortNeedsWithTrustBonus(needs, profiles, { prioritizeRealName: true, onlyRealName: false });
  assert.deepEqual(prioritized.map((n) => n.id), ['3', '2', '1']);

  const onlyBonus = sortNeedsWithTrustBonus(needs, profiles, { prioritizeRealName: true, onlyRealName: true });
  assert.deepEqual(onlyBonus.map((n) => n.id), ['3', '2']);

  const rawOrder = sortNeedsWithTrustBonus(needs, profiles, { prioritizeRealName: false, onlyRealName: false });
  assert.deepEqual(rawOrder.map((n) => n.id), ['1', '2', '3']);
});

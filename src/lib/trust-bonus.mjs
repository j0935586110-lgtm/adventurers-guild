// Optional real-name & public-identity trust bonus.
// Anonymous members can always post, apply, chat, and opt in to LINE exchange;
// real-name / public links act purely as a transparent bonus and optional priority signal.

const DEFAULT_NICKNAME_RE = /^(?:冒險者|adventurer)-[a-f0-9]{4,}$/i;

export function isDefaultNickname(displayName) {
  const s = String(displayName || '').trim();
  if (!s) return true;
  return DEFAULT_NICKNAME_RE.test(s);
}

export function evaluateTrustBonus(profile = {}) {
  const displayName = String(profile.display_name ?? profile.displayName ?? '').trim();
  const githubLogin = String(profile.github_login ?? profile.githubLogin ?? '').trim();
  const forumUsername = String(profile.forum_username ?? profile.forumUsername ?? '').trim();
  const tagline = String(profile.tagline ?? '').trim();
  const repos = Array.isArray(profile.featured_repositories ?? profile.featuredRepositories)
    ? (profile.featured_repositories ?? profile.featuredRepositories).filter(Boolean)
    : [];

  const hasCustomName = !isDefaultNickname(displayName) && displayName.length >= 2;
  const hasGithub = githubLogin.length > 0;
  const hasForum = forumUsername.length > 0;
  const hasTagline = tagline.length >= 4;
  const hasRepos = repos.length > 0;

  let score = 0;
  const badges = [];
  if (hasCustomName) { score += 25; badges.push('實名稱呼'); }
  if (hasGithub) { score += 35; badges.push('GitHub'); }
  if (hasForum) { score += 20; badges.push('論壇身分'); }
  if (hasTagline) { score += 10; }
  if (hasRepos) { score += 10; }

  const isRealNameBonus = hasCustomName || hasGithub || hasForum;
  const tier = score >= 60 ? 'strong' : isRealNameBonus ? 'bonus' : 'standard';

  return {
    displayName: displayName || '匿名冒險者',
    githubLogin,
    forumUsername,
    score,
    tier,
    isRealNameBonus,
    hasCustomName,
    hasGithub,
    hasForum,
    hasTagline,
    hasRepos,
    badges,
  };
}

export function sortNeedsWithTrustBonus(items, profilesByUserId = {}, opts = {}) {
  const { prioritizeRealName = true, onlyRealName = false } = opts;
  const list = Array.isArray(items) ? [...items] : [];
  const getBonus = (need) => {
    const p = profilesByUserId[need?.owner_id];
    return p ? (typeof p.score === 'number' ? p : evaluateTrustBonus(p)) : evaluateTrustBonus({});
  };

  const filtered = onlyRealName ? list.filter((n) => getBonus(n).isRealNameBonus) : list;
  if (!prioritizeRealName) return filtered;

  return filtered
    .map((item, idx) => ({ item, idx, bonus: getBonus(item) }))
    .sort((a, b) => {
      if (a.bonus.isRealNameBonus !== b.bonus.isRealNameBonus) {
        return a.bonus.isRealNameBonus ? -1 : 1;
      }
      if (a.bonus.score !== b.bonus.score) {
        return b.bonus.score - a.bonus.score;
      }
      return a.idx - b.idx;
    })
    .map((x) => x.item);
}

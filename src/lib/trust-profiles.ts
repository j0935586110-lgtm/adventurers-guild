import { supabase } from './supabase';
import { evaluateTrustBonus } from './trust-bonus.mjs';

export interface TrustProfileSummary {
  userId: string;
  displayName: string;
  githubLogin: string;
  forumUsername: string;
  score: number;
  tier: 'strong' | 'bonus' | 'standard';
  isRealNameBonus: boolean;
  hasCustomName: boolean;
  hasGithub: boolean;
  hasForum: boolean;
  hasTagline: boolean;
  hasRepos: boolean;
  badges: string[];
}

export async function fetchTrustProfiles(userIds: string[]): Promise<Record<string, TrustProfileSummary>> {
  const unique = Array.from(new Set(userIds.filter((id) => typeof id === 'string' && id.length > 0))).slice(0, 80);
  if (unique.length === 0) return {};

  const [usersRes, showcasesRes] = await Promise.all([
    supabase.from('users').select('id,display_name').in('id', unique),
    supabase
      .from('guild_member_showcases')
      .select('user_id,tagline,github_login,forum_username,featured_repositories')
      .in('user_id', unique),
  ]);

  const userMap = new Map<string, { display_name?: string }>();
  if (!usersRes.error && Array.isArray(usersRes.data)) {
    for (const row of usersRes.data as Array<{ id: string; display_name?: string }>) {
      userMap.set(row.id, row);
    }
  }

  const showcaseMap = new Map<string, {
    tagline?: string;
    github_login?: string;
    forum_username?: string;
    featured_repositories?: string[];
  }>();
  if (!showcasesRes.error && Array.isArray(showcasesRes.data)) {
    for (const row of showcasesRes.data as Array<{
      user_id: string;
      tagline?: string;
      github_login?: string;
      forum_username?: string;
      featured_repositories?: string[];
    }>) {
      showcaseMap.set(row.user_id, row);
    }
  }

  const out: Record<string, TrustProfileSummary> = {};
  for (const uid of unique) {
    const u = userMap.get(uid);
    const s = showcaseMap.get(uid);
    const evaluated = evaluateTrustBonus({
      display_name: u?.display_name || '',
      github_login: s?.github_login || '',
      forum_username: s?.forum_username || '',
      tagline: s?.tagline || '',
      featured_repositories: s?.featured_repositories || [],
    });
    const tier: TrustProfileSummary['tier'] = evaluated.tier === 'strong' || evaluated.tier === 'bonus' ? evaluated.tier : 'standard';
    out[uid] = { userId: uid, ...evaluated, tier };
  }
  return out;
}

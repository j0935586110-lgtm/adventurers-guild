-- Staging-reviewed proposal, NOT applied to any hosted database.
-- Fix correlation of blocked reply and prevent member-controlled receipt metadata.
begin;
drop policy guild_need_messages_participants_create on public.guild_need_messages;
create policy guild_need_messages_participants_create on public.guild_need_messages
for insert to authenticated with check (
 sender_id=(select auth.uid()) and exists(
  select 1 from public.guild_need_replies r join public.guild_needs n on n.id=r.need_id
  where r.id=public.guild_need_messages.reply_id and r.status='accepted'
  and (r.sender_id=(select auth.uid()) or n.owner_id=(select auth.uid()))
 )
 and not exists(select 1 from public.guild_need_chat_blocks b where b.reply_id=public.guild_need_messages.reply_id)
);
revoke insert on public.guild_need_messages from public,anon,authenticated;
grant insert(reply_id,sender_id,content) on public.guild_need_messages to authenticated;
commit;

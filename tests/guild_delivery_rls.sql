\set ON_ERROR_STOP on
-- Disposable PostgreSQL only. Run after the two needs/chat migrations.
insert into auth.users(id) values ('a0000000-0000-4000-8000-000000000001'),('b0000000-0000-4000-8000-000000000002'),('c0000000-0000-4000-8000-000000000003');
set role authenticated;
select set_config('request.jwt.claim.sub','a0000000-0000-4000-8000-000000000001',false);
insert into public.guild_needs(id,owner_id,kind,title,description,status) values
('d0000000-0000-4000-8000-000000000001','a0000000-0000-4000-8000-000000000001','cooperation','first task','first task description','draft'),
('d0000000-0000-4000-8000-000000000002','a0000000-0000-4000-8000-000000000001','cooperation','second task','second task description','draft');
update public.guild_needs set status='published' where owner_id=auth.uid();
select set_config('request.jwt.claim.sub','b0000000-0000-4000-8000-000000000002',false);
insert into public.guild_need_replies(id,need_id,sender_id,message,status) values
('e0000000-0000-4000-8000-000000000001','d0000000-0000-4000-8000-000000000001','b0000000-0000-4000-8000-000000000002','first reply','sent'),
('e0000000-0000-4000-8000-000000000002','d0000000-0000-4000-8000-000000000002','b0000000-0000-4000-8000-000000000002','second reply','sent');
select set_config('request.jwt.claim.sub','a0000000-0000-4000-8000-000000000001',false);
update public.guild_need_replies set status='accepted' where need_id in (select id from public.guild_needs where owner_id=auth.uid());
do $$begin if (select count(*) from public.guild_need_replies where status='accepted')<>2 then raise exception 'ACCEPT_FAILED';end if;end$$;
\echo AUTHENTICATED_DRAFT_PUBLISH_REPLY_ACCEPT_PASS
select set_config('request.jwt.claim.sub','a0000000-0000-4000-8000-000000000001',false);
insert into public.guild_need_messages(reply_id,sender_id,content) values ('e0000000-0000-4000-8000-000000000001',auth.uid(),'guild.exchange.event/1:{"kind":"delivery","description":"artifact v1"}');
select set_config('request.jwt.claim.sub','b0000000-0000-4000-8000-000000000002',false);
do $$begin if (select count(*) from public.guild_need_messages)<>1 then raise exception 'PARTNER_READ_FAILED';end if;end$$;
insert into public.guild_need_messages(reply_id,sender_id,content) select reply_id,auth.uid(),'guild.exchange.event/1:'||json_build_object('kind','receipt','deliveryId',id)::text from public.guild_need_messages where sender_id='a0000000-0000-4000-8000-000000000001';
insert into public.guild_need_messages(reply_id,sender_id,content) values ('e0000000-0000-4000-8000-000000000001',auth.uid(),'guild.exchange.event/1:{"kind":"delivery","description":"peer artifact"}');
select set_config('request.jwt.claim.sub','a0000000-0000-4000-8000-000000000001',false);
insert into public.guild_need_messages(reply_id,sender_id,content) select reply_id,auth.uid(),'guild.exchange.event/1:'||json_build_object('kind','receipt','deliveryId',id)::text from public.guild_need_messages where sender_id='b0000000-0000-4000-8000-000000000002' and content like '%peer artifact%';
do $$begin if (select count(*) from public.guild_need_messages)<>4 then raise exception 'MUTUAL_RECEIPTS_FAILED';end if;end$$;
\echo TWO_MEMBER_DELIVERY_ACKNOWLEDGEMENTS_PASS
select set_config('request.jwt.claim.sub','b0000000-0000-4000-8000-000000000002',false);
do $$begin begin insert into public.guild_need_messages(reply_id,sender_id,content) values ('e0000000-0000-4000-8000-000000000001','a0000000-0000-4000-8000-000000000001','spoof');raise exception 'SPOOF_ALLOWED';exception when insufficient_privilege then null;end;end$$;
select set_config('request.jwt.claim.sub','c0000000-0000-4000-8000-000000000003',false);
do $$begin if exists(select 1 from public.guild_need_messages) then raise exception 'STRANGER_READ_ALLOWED';end if;begin insert into public.guild_need_messages(reply_id,sender_id,content) values ('e0000000-0000-4000-8000-000000000001',auth.uid(),'stranger');raise exception 'STRANGER_WRITE_ALLOWED';exception when insufficient_privilege then null;end;end$$;
select set_config('request.jwt.claim.sub','a0000000-0000-4000-8000-000000000001',false);
insert into public.guild_need_chat_blocks(reply_id,blocker_id) values ('e0000000-0000-4000-8000-000000000001',auth.uid());
select set_config('request.jwt.claim.sub','b0000000-0000-4000-8000-000000000002',false);
do $$begin begin insert into public.guild_need_messages(reply_id,sender_id,content) values ('e0000000-0000-4000-8000-000000000001',auth.uid(),'blocked');raise exception 'BLOCKED_WRITE_ALLOWED';exception when insufficient_privilege then null;end;end$$;
\echo PARTICIPANT_AND_BLOCK_ISOLATION_BASE_CHECKS_PASS
-- An unrelated blocked conversation must not disable a second accepted match.
insert into public.guild_need_messages(reply_id,sender_id,content) values ('e0000000-0000-4000-8000-000000000002',auth.uid(),'unrelated valid delivery');
\echo CROSS_CHAT_BLOCK_ISOLATION_PASS
-- No forged server metadata on receipts after column grants are narrowed.
do $$begin begin insert into public.guild_need_messages(id,reply_id,sender_id,content,created_at) values ('f0000000-0000-4000-8000-000000000001','e0000000-0000-4000-8000-000000000002',auth.uid(),'backdated',now()-interval '1 day');raise exception 'CLIENT_METADATA_ALLOWED';exception when insufficient_privilege then null;end;end$$;
\echo SERVER_METADATA_GUARD_PASS
reset role;

begin;
alter table public.experiences drop constraint experiences_process_id_check;
alter table public.experiences add constraint experiences_process_id_check check (process_id in ('texas-security-deposit','texas-rental-repairs','us-online-order-refund'));
grant insert (process_id) on public.experiences to authenticated;
commit;

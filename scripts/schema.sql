create schema if not exists folio;
revoke all on schema folio from public;
create table if not exists folio.site(id int primary key check(id=1),live jsonb not null,draft jsonb not null,version int not null default 1);
create table if not exists folio.revision(id serial primary key,created timestamptz default now(),body jsonb not null,reason text not null);
create table if not exists folio.owner(id int primary key check(id=1),email text not null,pass text,activation text,until_at timestamptz);
create table if not exists folio.session(hash text primary key,expires timestamptz not null);
create table if not exists folio.rate(key text primary key,attempts int,expires timestamptz);
create table if not exists folio.file(id uuid primary key,name text not null,mime text not null,bytes bytea not null,private boolean not null,active boolean default false,archived boolean default false,deleted boolean default false,category text not null default 'media',created timestamptz default now());
create table if not exists folio.inbox(id serial primary key,created timestamptz default now(),kind text not null,fields jsonb not null,status text not null default 'pending',shared_file_id uuid,owner_email_status text not null default 'pending',owner_email_error text default '',owner_email_sent_at timestamptz,requester_email_status text not null default 'pending',requester_email_error text default '',requester_email_sent_at timestamptz,last_notification_attempt timestamptz,seen boolean default false,archived boolean default false,deleted boolean default false);
revoke all on all tables in schema folio from public;
do $$ declare rec record;begin
 for rec in select tablename from pg_tables where schemaname='folio' loop
 execute format('alter table folio.%I enable row level security',rec.tablename);
 end loop;
end $$;

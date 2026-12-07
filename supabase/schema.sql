-- TOM MACHINE / Proforma Studio — schema Supabase (PostgreSQL)
-- Colle ce fichier dans Supabase → SQL Editor → New query → Run.

do $$ begin
  create type user_role as enum ('user', 'admin');
exception when duplicate_object then null;
end $$;

create table if not exists users (
  id serial primary key,
  "openId" varchar(64) not null unique,
  name text,
  email varchar(320),
  "loginMethod" varchar(64),
  role user_role not null default 'user',
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now(),
  "lastSignedIn" timestamptz not null default now()
);

-- One row (id = 1) holding the whole workspace as JSON: companies, clients, invoices.
create table if not exists proforma_workspace (
  id integer primary key,
  payload text not null,
  "updatedAt" timestamptz not null default now()
);

insert into proforma_workspace (id, payload)
values (1, '{}')
on conflict (id) do nothing;

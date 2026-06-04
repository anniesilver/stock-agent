-- Run this in your Supabase SQL editor

create table if not exists trades (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid references auth.users(id) on delete cascade not null,
  ticker     text not null,
  action     text check (action in ('buy', 'sell', 'deposit', 'withdrawal', 'price_update')) not null,
  quantity   numeric not null check (quantity >= 0),
  price      numeric not null check (price > 0),
  fee        numeric not null default 0 check (fee >= 0),
  traded_at  timestamptz not null,
  notes      text not null default '',
  created_at timestamptz not null default now()
);

-- Row-level security: users can only access their own trades
alter table trades enable row level security;

create policy "Users can read own trades"
  on trades for select
  using (auth.uid() = user_id);

create policy "Users can insert own trades"
  on trades for insert
  with check (auth.uid() = user_id);

create policy "Users can delete own trades"
  on trades for delete
  using (auth.uid() = user_id);

-- Index for fast per-user queries
create index if not exists trades_user_id_idx on trades (user_id, traded_at desc);

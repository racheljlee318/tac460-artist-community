
-- Create reposts table
create table public.reposts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  artwork_id uuid not null,
  created_at timestamp with time zone default now(),
  constraint fk_reposts_artwork foreign key (artwork_id) references public.artworks(id) on delete cascade
);

-- Indexes
create index idx_reposts_user_id on public.reposts(user_id);
create index idx_reposts_artwork_id on public.reposts(artwork_id);

-- RLS
alter table public.reposts enable row level security;

create policy "Reposts are viewable by everyone"
  on public.reposts for select
  using (true);

create policy "Users can insert their own reposts"
  on public.reposts for insert
  with check (auth.uid() = user_id);

create policy "Users can delete their own reposts"
  on public.reposts for delete
  using (auth.uid() = user_id);

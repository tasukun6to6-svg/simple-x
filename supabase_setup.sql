-- SupabaseのSQL Editorで実行してください

-- postsテーブル
create table public.posts (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  email text not null,
  content text not null check (char_length(content) <= 280),
  created_at timestamptz default now() not null
);

-- Row Level Security を有効化
alter table public.posts enable row level security;

-- 全員が投稿を読める
create policy "posts are viewable by everyone"
  on public.posts for select
  using (true);

-- ログイン済みユーザーは自分のuser_idで投稿できる
create policy "users can create their own posts"
  on public.posts for insert
  with check (auth.uid() = user_id);

-- 自分の投稿だけ削除できる
create policy "users can delete their own posts"
  on public.posts for delete
  using (auth.uid() = user_id);

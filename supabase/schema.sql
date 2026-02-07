-- Enable extensions
create extension if not exists "uuid-ossp";

-- Profiles
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text not null unique,
  role text not null default 'user' check (role in ('user', 'admin')),
  phone text,
  city text,
  address text,
  last_login timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists profiles_role_idx on profiles(role);

-- Categories
create table if not exists categories (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  slug text not null unique,
  created_at timestamptz not null default now()
);

create index if not exists categories_slug_idx on categories(slug);

-- Products
create table if not exists products (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  slug text not null unique,
  description text not null,
  price numeric(10, 2) not null check (price >= 0),
  stock integer not null default 0 check (stock >= 0),
  image_url text,
  category_id uuid not null references categories(id) on delete restrict,
  created_at timestamptz not null default now()
);

create index if not exists products_slug_idx on products(slug);
create index if not exists products_category_idx on products(category_id);

-- Carts
create table if not exists carts (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id)
);

create index if not exists carts_user_idx on carts(user_id);

-- Cart items
create table if not exists cart_items (
  id uuid primary key default uuid_generate_v4(),
  cart_id uuid not null references carts(id) on delete cascade,
  product_id uuid not null references products(id) on delete restrict,
  quantity integer not null default 1 check (quantity > 0),
  created_at timestamptz not null default now(),
  unique (cart_id, product_id)
);

create index if not exists cart_items_cart_idx on cart_items(cart_id);
create index if not exists cart_items_product_idx on cart_items(product_id);

-- Orders
create table if not exists orders (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed')),
  total numeric(10, 2) not null check (total >= 0),
  stripe_session_id text,
  created_at timestamptz not null default now()
);

create index if not exists orders_user_idx on orders(user_id);
create index if not exists orders_stripe_idx on orders(stripe_session_id);

-- Order items
create table if not exists order_items (
  id uuid primary key default uuid_generate_v4(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid not null references products(id) on delete restrict,
  quantity integer not null check (quantity > 0),
  price numeric(10, 2) not null check (price >= 0),
  created_at timestamptz not null default now()
);

create index if not exists order_items_order_idx on order_items(order_id);
create index if not exists order_items_product_idx on order_items(product_id);

-- Auto profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name', 'user')
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

-- RLS
alter table profiles enable row level security;
alter table categories enable row level security;
alter table products enable row level security;
alter table carts enable row level security;
alter table cart_items enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;

-- Helper for admin
create or replace function public.is_admin()
returns boolean as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', 'user') = 'admin';
$$ language sql stable;

-- Profiles policies
create policy "Profiles are viewable by owner" on profiles
  for select using (auth.uid() = id or public.is_admin());

create policy "Profiles are insertable by owner" on profiles
  for insert with check (auth.uid() = id);

create policy "Profiles are updatable by owner" on profiles
  for update using (auth.uid() = id or public.is_admin());

-- Categories policies
create policy "Categories are public" on categories
  for select using (true);

create policy "Categories are manageable by admin" on categories
  for all using (public.is_admin()) with check (public.is_admin());

-- Products policies
create policy "Products are public" on products
  for select using (true);

create policy "Products are manageable by admin" on products
  for all using (public.is_admin()) with check (public.is_admin());

-- Carts policies
create policy "Carts are owned" on carts
  for select using (auth.uid() = user_id);

create policy "Carts are insertable by owner" on carts
  for insert with check (auth.uid() = user_id);

create policy "Carts are updatable by owner" on carts
  for update using (auth.uid() = user_id);

create policy "Carts are deletable by owner" on carts
  for delete using (auth.uid() = user_id);

-- Cart items policies
create policy "Cart items are owned" on cart_items
  for select using (
    auth.uid() = (select user_id from carts where carts.id = cart_items.cart_id)
  );

create policy "Cart items are insertable by owner" on cart_items
  for insert with check (
    auth.uid() = (select user_id from carts where carts.id = cart_items.cart_id)
  );

create policy "Cart items are updatable by owner" on cart_items
  for update using (
    auth.uid() = (select user_id from carts where carts.id = cart_items.cart_id)
  );

create policy "Cart items are deletable by owner" on cart_items
  for delete using (
    auth.uid() = (select user_id from carts where carts.id = cart_items.cart_id)
  );

-- Orders policies
create policy "Orders are owned" on orders
  for select using (auth.uid() = user_id or public.is_admin());

create policy "Orders are insertable by owner" on orders
  for insert with check (auth.uid() = user_id);

create policy "Orders are updatable by owner" on orders
  for update using (auth.uid() = user_id or public.is_admin());

-- Order items policies
create policy "Order items are owned" on order_items
  for select using (
    auth.uid() = (select user_id from orders where orders.id = order_items.order_id)
    or public.is_admin()
  );

create policy "Order items are insertable by owner" on order_items
  for insert with check (
    auth.uid() = (select user_id from orders where orders.id = order_items.order_id)
  );

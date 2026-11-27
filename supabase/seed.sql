-- Local-only demonstration account. Never reuse these credentials in production.
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  confirmation_token, recovery_token, email_change_token_current, email_change_token_new,
  email_change, email_change_confirm_status, phone_change_token, phone_change, reauthentication_token,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at, is_sso_user, is_anonymous
) values (
  '00000000-0000-0000-0000-000000000000',
  '11111111-1111-4111-8111-111111111111',
  'authenticated', 'authenticated', 'demo@biply.tn',
  extensions.crypt('BiplyDemo!2026', extensions.gen_salt('bf')), now(),
  '', '', '', '', '', 0, '', '', '',
  '{"provider":"email","providers":["email"]}'::jsonb,
  '{"full_name":"Yasmine Ben Ali","business_name":"Chez Yasmine"}'::jsonb,
  now(), now(), false, false
) on conflict (id) do nothing;

update public.organizations set name = 'Chez Yasmine' where slug like 'chez-yasmine-%';
update public.establishments set name = 'Chez Yasmine', industry = 'restaurant'
where organization_id in (select id from public.organizations where slug like 'chez-yasmine-%');

insert into public.queue_entries (id, establishment_id, ticket_code, customer_name, order_summary, amount_tnd, status, created_by, created_at, updated_at, ready_at)
select rows.id, e.id, rows.ticket_code,
  rows.customer_name, rows.order_summary, rows.amount_tnd, rows.status::public.queue_status,
  '11111111-1111-4111-8111-111111111111', now() - rows.age, now() - rows.age,
  case when rows.status = 'ready' then now() - interval '4 minutes' else null end
from public.establishments e
join public.organizations o on o.id = e.organization_id
cross join (values
  ('22222222-2222-4222-8222-222222222201'::uuid, 'B-204', 'demo_B204_biply_ticket_key_7Hf4Qp9L2Vr8Ka', 'Yasmine B.', '2 chapatis, citronnade', 16.000::numeric, 'waiting', interval '3 minutes'),
  ('22222222-2222-4222-8222-222222222202'::uuid, 'B-203', 'demo_B203_biply_ticket_key_3Cm5Ls8N1Kw6Zd', 'Sami R.', 'Ojja merguez', 14.000::numeric, 'preparing', interval '6 minutes'),
  ('22222222-2222-4222-8222-222222222203'::uuid, 'B-202', 'demo_B202_biply_ticket_key_9Rt2Xa6P4Gj1Bn', 'Inès M.', 'Café + bambalouni', 7.000::numeric, 'ready', interval '10 minutes')
) as rows(id, ticket_code, ticket_key, customer_name, order_summary, amount_tnd, status, age)
where o.slug like 'chez-yasmine-%'
on conflict (id) do nothing;

insert into private.ticket_credentials (queue_entry_id, ticket_key_hash)
select q.id,
  encode(extensions.digest(convert_to(rows.ticket_key, 'UTF8'), 'sha256'), 'hex')
from public.queue_entries q
join public.establishments e on e.id = q.establishment_id
join public.organizations o on o.id = e.organization_id
join (values
  ('22222222-2222-4222-8222-222222222201'::uuid, 'demo_B204_biply_ticket_key_7Hf4Qp9L2Vr8Ka'),
  ('22222222-2222-4222-8222-222222222202'::uuid, 'demo_B203_biply_ticket_key_3Cm5Ls8N1Kw6Zd'),
  ('22222222-2222-4222-8222-222222222203'::uuid, 'demo_B202_biply_ticket_key_9Rt2Xa6P4Gj1Bn')
) as rows(queue_id, ticket_key) on rows.queue_id = q.id
where o.slug like 'chez-yasmine-%'
on conflict (queue_entry_id) do nothing;

insert into public.catalog_products (id, establishment_id, name, category, price_millimes)
select product.id::uuid, establishment.id, product.name, product.category, product.price
from public.establishments establishment
join public.organizations organization on organization.id = establishment.organization_id
cross join (values
  ('22222222-2222-4222-8222-222222222301', 'Menu chapati', 'menus', 12500),
  ('22222222-2222-4222-8222-222222222302', 'Menu makloub', 'menus', 15500),
  ('22222222-2222-4222-8222-222222222303', 'Chapati tunisien', 'sandwiches', 8000),
  ('22222222-2222-4222-8222-222222222304', 'Makloub poulet', 'sandwiches', 11500),
  ('22222222-2222-4222-8222-222222222305', 'Frites maison', 'sides', 3500),
  ('22222222-2222-4222-8222-222222222306', 'Citronnade', 'drinks', 4000)
) as product(id, name, category, price)
where organization.slug like 'chez-yasmine-%' and establishment.name = 'Chez Yasmine'
on conflict (id) do nothing;

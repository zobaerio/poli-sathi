-- Fee payments flow: intermediate "received" (টাকা পেয়েছি) status + timeline
-- timestamps + refund reason. Additive only; existing rows keep working.
alter table public.fee_orders drop constraint if exists fee_orders_status_check;
alter table public.fee_orders add constraint fee_orders_status_check
  check (status in ('verifying', 'received', 'paid', 'cancelled_refund'));

alter table public.fee_orders
  add column if not exists payment_received_at timestamptz,
  add column if not exists fee_paid_at timestamptz,
  add column if not exists refunded_at timestamptz,
  add column if not exists refund_reason text;

create index if not exists fee_orders_method_idx
  on public.fee_orders (payment_method, created_at desc);

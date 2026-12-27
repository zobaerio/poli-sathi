-- Student's message/notification contact number, separate from the
-- bKash/Nagad sender number. Backfilled from the existing phone column.
alter table public.fee_orders add column if not exists contact_number text;
update public.fee_orders set contact_number = phone where contact_number is null;

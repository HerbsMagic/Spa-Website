import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_procedures_kind" AS ENUM('treatment', 'consultation');
  CREATE TYPE "public"."enum_procedures_icon" AS ENUM('consult', 'waves', 'cup', 'drop', 'face', 'fascia', 'stone', 'hands', 'child', 'chair', 'leaf', 'spine', 'foot', 'sculpt', 'aroma', 'compress');
  CREATE TYPE "public"."enum__procedures_v_version_kind" AS ENUM('treatment', 'consultation');
  CREATE TYPE "public"."enum__procedures_v_version_icon" AS ENUM('consult', 'waves', 'cup', 'drop', 'face', 'fascia', 'stone', 'hands', 'child', 'chair', 'leaf', 'spine', 'foot', 'sculpt', 'aroma', 'compress');
  CREATE TYPE "public"."enum_specialists_schedule_days" AS ENUM('Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su');
  CREATE TYPE "public"."enum__specialists_v_version_schedule_days" AS ENUM('Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su');
  CREATE TYPE "public"."enum_orders_order_status" AS ENUM('submitted', 'awaiting_review', 'awaiting_clarification', 'confirmed', 'rejected', 'cancelled', 'completed');
  CREATE TYPE "public"."enum_orders_kind" AS ENUM('gift_card', 'service');
  CREATE TYPE "public"."enum_orders_customer_type" AS ENUM('individual', 'company');
  CREATE TYPE "public"."enum_gift_card_settings_invoice_trigger" AS ENUM('on_payment', 'on_submission');
  CREATE TYPE "public"."enum_booking_settings_hours_days" AS ENUM('Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su');
  ALTER TYPE "public"."enum_legal_pages_kind" ADD VALUE 'booking' BEFORE 'accessibility';
  ALTER TYPE "public"."enum__legal_pages_v_version_kind" ADD VALUE 'booking' BEFORE 'accessibility';
  ALTER TYPE "public"."enum_orders_payment_status" ADD VALUE 'awaiting_bank_verification' BEFORE 'paid';
  ALTER TYPE "public"."enum_gift_card_settings_methods" ADD VALUE 'bank_transfer' BEFORE 'card';
  ALTER TYPE "public"."enum_gift_card_settings_methods" ADD VALUE 'visa' BEFORE 'card';
  ALTER TYPE "public"."enum_gift_card_settings_methods" ADD VALUE 'mastercard' BEFORE 'card';
  ALTER TYPE "public"."enum_gift_card_settings_methods" ADD VALUE 'amex' BEFORE 'card';
  ALTER TYPE "public"."enum_gift_card_settings_methods" ADD VALUE 'paypal' BEFORE 'card';
  CREATE TABLE "specialists_card_lines" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "specialists_card_lines_locales" (
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "specialists_schedule_days" (
  	"order" integer NOT NULL,
  	"parent_id" varchar NOT NULL,
  	"value" "enum_specialists_schedule_days",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "specialists_schedule" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"opens" varchar DEFAULT '10:00',
  	"closes" varchar DEFAULT '20:00'
  );
  
  CREATE TABLE "specialists_time_off" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"from" timestamp(3) with time zone,
  	"to" timestamp(3) with time zone
  );
  
  CREATE TABLE "specialists_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"procedures_id" integer
  );
  
  CREATE TABLE "_specialists_v_version_card_lines" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_specialists_v_version_card_lines_locales" (
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_specialists_v_version_schedule_days" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum__specialists_v_version_schedule_days",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "_specialists_v_version_schedule" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"opens" varchar DEFAULT '10:00',
  	"closes" varchar DEFAULT '20:00',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_specialists_v_version_time_off" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"from" timestamp(3) with time zone,
  	"to" timestamp(3) with time zone,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_specialists_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"procedures_id" integer
  );
  
  CREATE TABLE "orders_lines" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"description" varchar NOT NULL,
  	"quantity" numeric NOT NULL,
  	"unit_minor" numeric NOT NULL
  );
  
  CREATE TABLE "booking_settings_hours_days" (
  	"order" integer NOT NULL,
  	"parent_id" varchar NOT NULL,
  	"value" "enum_booking_settings_hours_days",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "booking_settings_hours" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"opens" varchar DEFAULT '10:00' NOT NULL,
  	"closes" varchar DEFAULT '20:00' NOT NULL
  );
  
  CREATE TABLE "booking_settings_closed_dates" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"date" timestamp(3) with time zone NOT NULL,
  	"note" varchar
  );
  
  CREATE TABLE "booking_settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"enabled" boolean DEFAULT true,
  	"slot_step_minutes" numeric DEFAULT 30,
  	"buffer_minutes" numeric DEFAULT 15,
  	"lead_hours" numeric DEFAULT 3,
  	"horizon_days" numeric DEFAULT 60,
  	"room_capacity" numeric DEFAULT 2,
  	"hold_minutes" numeric DEFAULT 30,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "gift_card_settings" DROP CONSTRAINT "gift_card_settings_card_design_id_media_id_fk";
  
  DROP INDEX "gift_card_settings_card_design_idx";
  ALTER TABLE "orders" ALTER COLUMN "purpose" SET DEFAULT 'self';
  ALTER TABLE "procedures" ADD COLUMN "kind" "enum_procedures_kind" DEFAULT 'treatment';
  ALTER TABLE "procedures" ADD COLUMN "icon" "enum_procedures_icon" DEFAULT 'waves';
  ALTER TABLE "procedures" ADD COLUMN "four_hands" boolean DEFAULT false;
  ALTER TABLE "procedures" ADD COLUMN "bookable" boolean DEFAULT true;
  ALTER TABLE "procedures_locales" ADD COLUMN "note" varchar;
  ALTER TABLE "_procedures_v" ADD COLUMN "version_kind" "enum__procedures_v_version_kind" DEFAULT 'treatment';
  ALTER TABLE "_procedures_v" ADD COLUMN "version_icon" "enum__procedures_v_version_icon" DEFAULT 'waves';
  ALTER TABLE "_procedures_v" ADD COLUMN "version_four_hands" boolean DEFAULT false;
  ALTER TABLE "_procedures_v" ADD COLUMN "version_bookable" boolean DEFAULT true;
  ALTER TABLE "_procedures_v_locales" ADD COLUMN "version_note" varchar;
  ALTER TABLE "specialists" ADD COLUMN "years_at_aura" numeric;
  ALTER TABLE "specialists" ADD COLUMN "offers_consultation" boolean DEFAULT false;
  ALTER TABLE "specialists" ADD COLUMN "consultation_id" integer;
  ALTER TABLE "specialists" ADD COLUMN "bookable" boolean DEFAULT true;
  ALTER TABLE "specialists" ADD COLUMN "signature_id" integer;
  ALTER TABLE "specialists_locales" ADD COLUMN "highlights" varchar;
  ALTER TABLE "_specialists_v" ADD COLUMN "version_years_at_aura" numeric;
  ALTER TABLE "_specialists_v" ADD COLUMN "version_offers_consultation" boolean DEFAULT false;
  ALTER TABLE "_specialists_v" ADD COLUMN "version_consultation_id" integer;
  ALTER TABLE "_specialists_v" ADD COLUMN "version_bookable" boolean DEFAULT true;
  ALTER TABLE "_specialists_v" ADD COLUMN "version_signature_id" integer;
  ALTER TABLE "_specialists_v_locales" ADD COLUMN "version_highlights" varchar;
  ALTER TABLE "orders" ADD COLUMN "order_status" "enum_orders_order_status" DEFAULT 'submitted' NOT NULL;
  ALTER TABLE "orders" ADD COLUMN "kind" "enum_orders_kind" DEFAULT 'gift_card' NOT NULL;
  ALTER TABLE "orders" ADD COLUMN "customer_type" "enum_orders_customer_type" DEFAULT 'individual' NOT NULL;
  ALTER TABLE "orders" ADD COLUMN "procedure_id" integer;
  ALTER TABLE "orders" ADD COLUMN "specialist_id" integer;
  ALTER TABLE "orders" ADD COLUMN "appointment_start" timestamp(3) with time zone;
  ALTER TABLE "orders" ADD COLUMN "appointment_end" timestamp(3) with time zone;
  ALTER TABLE "orders" ADD COLUMN "appointment_minutes" numeric;
  ALTER TABLE "orders" ADD COLUMN "customer_notes" varchar;
  ALTER TABLE "orders" ADD COLUMN "company_name" varchar;
  ALTER TABLE "orders" ADD COLUMN "company_id" varchar;
  ALTER TABLE "orders" ADD COLUMN "company_address" varchar;
  ALTER TABLE "orders" ADD COLUMN "company_contact" varchar;
  ALTER TABLE "orders" ADD COLUMN "bank_verified_at" timestamp(3) with time zone;
  ALTER TABLE "orders" ADD COLUMN "bank_verified_by" varchar;
  ALTER TABLE "orders" ADD COLUMN "bank_transaction_ref" varchar;
  ALTER TABLE "orders" ADD COLUMN "decision_reason" varchar;
  ALTER TABLE "orders" ADD COLUMN "purchaser_phone" varchar;
  ALTER TABLE "gift_card_settings" ADD COLUMN "validity_months" numeric DEFAULT 3;
  ALTER TABLE "gift_card_settings" ADD COLUMN "amex_fee_enabled" boolean DEFAULT false;
  ALTER TABLE "gift_card_settings" ADD COLUMN "amex_fee_basis_points" numeric DEFAULT 300;
  ALTER TABLE "gift_card_settings" ADD COLUMN "amex_fee_approval_reference" varchar;
  ALTER TABLE "gift_card_settings" ADD COLUMN "bank_iban" varchar;
  ALTER TABLE "gift_card_settings" ADD COLUMN "invoice_trigger" "enum_gift_card_settings_invoice_trigger" DEFAULT 'on_payment';
  ALTER TABLE "gift_card_settings_locales" ADD COLUMN "card_design_id" integer;
  ALTER TABLE "gift_card_settings_locales" ADD COLUMN "seasonal_design_id" integer;
  ALTER TABLE "gift_card_settings_locales" ADD COLUMN "bank_bank_name" varchar DEFAULT 'Bank of Georgia';
  ALTER TABLE "gift_card_settings_locales" ADD COLUMN "bank_account_holder" varchar;
  ALTER TABLE "gift_card_settings_locales" ADD COLUMN "bank_instructions" varchar;
  ALTER TABLE "specialists_card_lines" ADD CONSTRAINT "specialists_card_lines_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."specialists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "specialists_card_lines_locales" ADD CONSTRAINT "specialists_card_lines_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."specialists_card_lines"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "specialists_schedule_days" ADD CONSTRAINT "specialists_schedule_days_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."specialists_schedule"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "specialists_schedule" ADD CONSTRAINT "specialists_schedule_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."specialists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "specialists_time_off" ADD CONSTRAINT "specialists_time_off_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."specialists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "specialists_rels" ADD CONSTRAINT "specialists_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."specialists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "specialists_rels" ADD CONSTRAINT "specialists_rels_procedures_fk" FOREIGN KEY ("procedures_id") REFERENCES "public"."procedures"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_specialists_v_version_card_lines" ADD CONSTRAINT "_specialists_v_version_card_lines_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_specialists_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_specialists_v_version_card_lines_locales" ADD CONSTRAINT "_specialists_v_version_card_lines_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_specialists_v_version_card_lines"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_specialists_v_version_schedule_days" ADD CONSTRAINT "_specialists_v_version_schedule_days_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_specialists_v_version_schedule"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_specialists_v_version_schedule" ADD CONSTRAINT "_specialists_v_version_schedule_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_specialists_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_specialists_v_version_time_off" ADD CONSTRAINT "_specialists_v_version_time_off_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_specialists_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_specialists_v_rels" ADD CONSTRAINT "_specialists_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_specialists_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_specialists_v_rels" ADD CONSTRAINT "_specialists_v_rels_procedures_fk" FOREIGN KEY ("procedures_id") REFERENCES "public"."procedures"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "orders_lines" ADD CONSTRAINT "orders_lines_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "booking_settings_hours_days" ADD CONSTRAINT "booking_settings_hours_days_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."booking_settings_hours"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "booking_settings_hours" ADD CONSTRAINT "booking_settings_hours_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."booking_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "booking_settings_closed_dates" ADD CONSTRAINT "booking_settings_closed_dates_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."booking_settings"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "specialists_card_lines_order_idx" ON "specialists_card_lines" USING btree ("_order");
  CREATE INDEX "specialists_card_lines_parent_id_idx" ON "specialists_card_lines" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "specialists_card_lines_locales_locale_parent_id_unique" ON "specialists_card_lines_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "specialists_card_lines_locales_parent_id_idx" ON "specialists_card_lines_locales" USING btree ("_parent_id");
  CREATE INDEX "specialists_schedule_days_order_idx" ON "specialists_schedule_days" USING btree ("order");
  CREATE INDEX "specialists_schedule_days_parent_idx" ON "specialists_schedule_days" USING btree ("parent_id");
  CREATE INDEX "specialists_schedule_order_idx" ON "specialists_schedule" USING btree ("_order");
  CREATE INDEX "specialists_schedule_parent_id_idx" ON "specialists_schedule" USING btree ("_parent_id");
  CREATE INDEX "specialists_time_off_order_idx" ON "specialists_time_off" USING btree ("_order");
  CREATE INDEX "specialists_time_off_parent_id_idx" ON "specialists_time_off" USING btree ("_parent_id");
  CREATE INDEX "specialists_rels_order_idx" ON "specialists_rels" USING btree ("order");
  CREATE INDEX "specialists_rels_parent_idx" ON "specialists_rels" USING btree ("parent_id");
  CREATE INDEX "specialists_rels_path_idx" ON "specialists_rels" USING btree ("path");
  CREATE INDEX "specialists_rels_procedures_id_idx" ON "specialists_rels" USING btree ("procedures_id");
  CREATE INDEX "_specialists_v_version_card_lines_order_idx" ON "_specialists_v_version_card_lines" USING btree ("_order");
  CREATE INDEX "_specialists_v_version_card_lines_parent_id_idx" ON "_specialists_v_version_card_lines" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_specialists_v_version_card_lines_locales_locale_parent_id_u" ON "_specialists_v_version_card_lines_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_specialists_v_version_card_lines_locales_parent_id_idx" ON "_specialists_v_version_card_lines_locales" USING btree ("_parent_id");
  CREATE INDEX "_specialists_v_version_schedule_days_order_idx" ON "_specialists_v_version_schedule_days" USING btree ("order");
  CREATE INDEX "_specialists_v_version_schedule_days_parent_idx" ON "_specialists_v_version_schedule_days" USING btree ("parent_id");
  CREATE INDEX "_specialists_v_version_schedule_order_idx" ON "_specialists_v_version_schedule" USING btree ("_order");
  CREATE INDEX "_specialists_v_version_schedule_parent_id_idx" ON "_specialists_v_version_schedule" USING btree ("_parent_id");
  CREATE INDEX "_specialists_v_version_time_off_order_idx" ON "_specialists_v_version_time_off" USING btree ("_order");
  CREATE INDEX "_specialists_v_version_time_off_parent_id_idx" ON "_specialists_v_version_time_off" USING btree ("_parent_id");
  CREATE INDEX "_specialists_v_rels_order_idx" ON "_specialists_v_rels" USING btree ("order");
  CREATE INDEX "_specialists_v_rels_parent_idx" ON "_specialists_v_rels" USING btree ("parent_id");
  CREATE INDEX "_specialists_v_rels_path_idx" ON "_specialists_v_rels" USING btree ("path");
  CREATE INDEX "_specialists_v_rels_procedures_id_idx" ON "_specialists_v_rels" USING btree ("procedures_id");
  CREATE INDEX "orders_lines_order_idx" ON "orders_lines" USING btree ("_order");
  CREATE INDEX "orders_lines_parent_id_idx" ON "orders_lines" USING btree ("_parent_id");
  CREATE INDEX "booking_settings_hours_days_order_idx" ON "booking_settings_hours_days" USING btree ("order");
  CREATE INDEX "booking_settings_hours_days_parent_idx" ON "booking_settings_hours_days" USING btree ("parent_id");
  CREATE INDEX "booking_settings_hours_order_idx" ON "booking_settings_hours" USING btree ("_order");
  CREATE INDEX "booking_settings_hours_parent_id_idx" ON "booking_settings_hours" USING btree ("_parent_id");
  CREATE INDEX "booking_settings_closed_dates_order_idx" ON "booking_settings_closed_dates" USING btree ("_order");
  CREATE INDEX "booking_settings_closed_dates_parent_id_idx" ON "booking_settings_closed_dates" USING btree ("_parent_id");
  ALTER TABLE "specialists" ADD CONSTRAINT "specialists_consultation_id_procedures_id_fk" FOREIGN KEY ("consultation_id") REFERENCES "public"."procedures"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "specialists" ADD CONSTRAINT "specialists_signature_id_media_id_fk" FOREIGN KEY ("signature_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_specialists_v" ADD CONSTRAINT "_specialists_v_version_consultation_id_procedures_id_fk" FOREIGN KEY ("version_consultation_id") REFERENCES "public"."procedures"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_specialists_v" ADD CONSTRAINT "_specialists_v_version_signature_id_media_id_fk" FOREIGN KEY ("version_signature_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "orders" ADD CONSTRAINT "orders_procedure_id_procedures_id_fk" FOREIGN KEY ("procedure_id") REFERENCES "public"."procedures"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "orders" ADD CONSTRAINT "orders_specialist_id_specialists_id_fk" FOREIGN KEY ("specialist_id") REFERENCES "public"."specialists"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "gift_card_settings_locales" ADD CONSTRAINT "gift_card_settings_locales_card_design_id_media_id_fk" FOREIGN KEY ("card_design_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "gift_card_settings_locales" ADD CONSTRAINT "gift_card_settings_locales_seasonal_design_id_media_id_fk" FOREIGN KEY ("seasonal_design_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "specialists_consultation_idx" ON "specialists" USING btree ("consultation_id");
  CREATE INDEX "specialists_signature_idx" ON "specialists" USING btree ("signature_id");
  CREATE INDEX "_specialists_v_version_version_consultation_idx" ON "_specialists_v" USING btree ("version_consultation_id");
  CREATE INDEX "_specialists_v_version_version_signature_idx" ON "_specialists_v" USING btree ("version_signature_id");
  CREATE INDEX "orders_order_status_idx" ON "orders" USING btree ("order_status");
  CREATE INDEX "orders_kind_idx" ON "orders" USING btree ("kind");
  CREATE INDEX "orders_procedure_idx" ON "orders" USING btree ("procedure_id");
  CREATE INDEX "orders_specialist_idx" ON "orders" USING btree ("specialist_id");
  CREATE INDEX "orders_appointment_start_idx" ON "orders" USING btree ("appointment_start");
  CREATE INDEX "gift_card_settings_card_design_idx" ON "gift_card_settings_locales" USING btree ("card_design_id","_locale");
  CREATE INDEX "gift_card_settings_seasonal_design_idx" ON "gift_card_settings_locales" USING btree ("seasonal_design_id","_locale");
  ALTER TABLE "gift_card_settings" DROP COLUMN "card_design_id";
  -- Existing orders: derive the new order status from the previous fields.
  UPDATE "orders" SET "order_status" = CASE
    WHEN "fulfilment_status" = 'completed' THEN 'completed'::enum_orders_order_status
    WHEN "fulfilment_status" = 'awaiting_preparation' THEN 'confirmed'::enum_orders_order_status
    WHEN "fulfilment_status" = 'cancelled' OR "payment_status" = 'cancelled' THEN 'cancelled'::enum_orders_order_status
    WHEN "payment_status" = 'paid' THEN 'awaiting_review'::enum_orders_order_status
    ELSE 'submitted'::enum_orders_order_status END;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "specialists_card_lines" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "specialists_card_lines_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "specialists_schedule_days" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "specialists_schedule" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "specialists_time_off" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "specialists_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_specialists_v_version_card_lines" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_specialists_v_version_card_lines_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_specialists_v_version_schedule_days" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_specialists_v_version_schedule" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_specialists_v_version_time_off" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_specialists_v_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "orders_lines" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "booking_settings_hours_days" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "booking_settings_hours" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "booking_settings_closed_dates" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "booking_settings" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "specialists_card_lines" CASCADE;
  DROP TABLE "specialists_card_lines_locales" CASCADE;
  DROP TABLE "specialists_schedule_days" CASCADE;
  DROP TABLE "specialists_schedule" CASCADE;
  DROP TABLE "specialists_time_off" CASCADE;
  DROP TABLE "specialists_rels" CASCADE;
  DROP TABLE "_specialists_v_version_card_lines" CASCADE;
  DROP TABLE "_specialists_v_version_card_lines_locales" CASCADE;
  DROP TABLE "_specialists_v_version_schedule_days" CASCADE;
  DROP TABLE "_specialists_v_version_schedule" CASCADE;
  DROP TABLE "_specialists_v_version_time_off" CASCADE;
  DROP TABLE "_specialists_v_rels" CASCADE;
  DROP TABLE "orders_lines" CASCADE;
  DROP TABLE "booking_settings_hours_days" CASCADE;
  DROP TABLE "booking_settings_hours" CASCADE;
  DROP TABLE "booking_settings_closed_dates" CASCADE;
  DROP TABLE "booking_settings" CASCADE;
  ALTER TABLE "specialists" DROP CONSTRAINT "specialists_consultation_id_procedures_id_fk";
  
  ALTER TABLE "specialists" DROP CONSTRAINT "specialists_signature_id_media_id_fk";
  
  ALTER TABLE "_specialists_v" DROP CONSTRAINT "_specialists_v_version_consultation_id_procedures_id_fk";
  
  ALTER TABLE "_specialists_v" DROP CONSTRAINT "_specialists_v_version_signature_id_media_id_fk";
  
  ALTER TABLE "orders" DROP CONSTRAINT "orders_procedure_id_procedures_id_fk";
  
  ALTER TABLE "orders" DROP CONSTRAINT "orders_specialist_id_specialists_id_fk";
  
  ALTER TABLE "gift_card_settings_locales" DROP CONSTRAINT "gift_card_settings_locales_card_design_id_media_id_fk";
  
  ALTER TABLE "gift_card_settings_locales" DROP CONSTRAINT "gift_card_settings_locales_seasonal_design_id_media_id_fk";
  
  ALTER TABLE "legal_pages" ALTER COLUMN "kind" SET DATA TYPE text;
  DROP TYPE "public"."enum_legal_pages_kind";
  CREATE TYPE "public"."enum_legal_pages_kind" AS ENUM('privacy', 'cookies', 'terms', 'accessibility');
  ALTER TABLE "legal_pages" ALTER COLUMN "kind" SET DATA TYPE "public"."enum_legal_pages_kind" USING "kind"::"public"."enum_legal_pages_kind";
  ALTER TABLE "_legal_pages_v" ALTER COLUMN "version_kind" SET DATA TYPE text;
  DROP TYPE "public"."enum__legal_pages_v_version_kind";
  CREATE TYPE "public"."enum__legal_pages_v_version_kind" AS ENUM('privacy', 'cookies', 'terms', 'accessibility');
  ALTER TABLE "_legal_pages_v" ALTER COLUMN "version_kind" SET DATA TYPE "public"."enum__legal_pages_v_version_kind" USING "version_kind"::"public"."enum__legal_pages_v_version_kind";
  ALTER TABLE "orders" ALTER COLUMN "payment_status" SET DATA TYPE text;
  ALTER TABLE "orders" ALTER COLUMN "payment_status" SET DEFAULT 'pending_payment'::text;
  DROP TYPE "public"."enum_orders_payment_status";
  CREATE TYPE "public"."enum_orders_payment_status" AS ENUM('pending_payment', 'paid', 'cancelled', 'refunded');
  ALTER TABLE "orders" ALTER COLUMN "payment_status" SET DEFAULT 'pending_payment'::"public"."enum_orders_payment_status";
  ALTER TABLE "orders" ALTER COLUMN "payment_status" SET DATA TYPE "public"."enum_orders_payment_status" USING "payment_status"::"public"."enum_orders_payment_status";
  ALTER TABLE "gift_card_settings_methods" ALTER COLUMN "value" SET DATA TYPE text;
  DROP TYPE "public"."enum_gift_card_settings_methods";
  CREATE TYPE "public"."enum_gift_card_settings_methods" AS ENUM('card', 'google_pay', 'apple_pay');
  ALTER TABLE "gift_card_settings_methods" ALTER COLUMN "value" SET DATA TYPE "public"."enum_gift_card_settings_methods" USING "value"::"public"."enum_gift_card_settings_methods";
  DROP INDEX "specialists_consultation_idx";
  DROP INDEX "specialists_signature_idx";
  DROP INDEX "_specialists_v_version_version_consultation_idx";
  DROP INDEX "_specialists_v_version_version_signature_idx";
  DROP INDEX "orders_order_status_idx";
  DROP INDEX "orders_kind_idx";
  DROP INDEX "orders_procedure_idx";
  DROP INDEX "orders_specialist_idx";
  DROP INDEX "orders_appointment_start_idx";
  DROP INDEX "gift_card_settings_card_design_idx";
  DROP INDEX "gift_card_settings_seasonal_design_idx";
  ALTER TABLE "orders" ALTER COLUMN "purpose" DROP DEFAULT;
  ALTER TABLE "gift_card_settings" ADD COLUMN "card_design_id" integer;
  ALTER TABLE "gift_card_settings" ADD CONSTRAINT "gift_card_settings_card_design_id_media_id_fk" FOREIGN KEY ("card_design_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "gift_card_settings_card_design_idx" ON "gift_card_settings" USING btree ("card_design_id");
  ALTER TABLE "procedures" DROP COLUMN "kind";
  ALTER TABLE "procedures" DROP COLUMN "icon";
  ALTER TABLE "procedures" DROP COLUMN "four_hands";
  ALTER TABLE "procedures" DROP COLUMN "bookable";
  ALTER TABLE "procedures_locales" DROP COLUMN "note";
  ALTER TABLE "_procedures_v" DROP COLUMN "version_kind";
  ALTER TABLE "_procedures_v" DROP COLUMN "version_icon";
  ALTER TABLE "_procedures_v" DROP COLUMN "version_four_hands";
  ALTER TABLE "_procedures_v" DROP COLUMN "version_bookable";
  ALTER TABLE "_procedures_v_locales" DROP COLUMN "version_note";
  ALTER TABLE "specialists" DROP COLUMN "years_at_aura";
  ALTER TABLE "specialists" DROP COLUMN "offers_consultation";
  ALTER TABLE "specialists" DROP COLUMN "consultation_id";
  ALTER TABLE "specialists" DROP COLUMN "bookable";
  ALTER TABLE "specialists" DROP COLUMN "signature_id";
  ALTER TABLE "specialists_locales" DROP COLUMN "highlights";
  ALTER TABLE "_specialists_v" DROP COLUMN "version_years_at_aura";
  ALTER TABLE "_specialists_v" DROP COLUMN "version_offers_consultation";
  ALTER TABLE "_specialists_v" DROP COLUMN "version_consultation_id";
  ALTER TABLE "_specialists_v" DROP COLUMN "version_bookable";
  ALTER TABLE "_specialists_v" DROP COLUMN "version_signature_id";
  ALTER TABLE "_specialists_v_locales" DROP COLUMN "version_highlights";
  ALTER TABLE "orders" DROP COLUMN "order_status";
  ALTER TABLE "orders" DROP COLUMN "kind";
  ALTER TABLE "orders" DROP COLUMN "customer_type";
  ALTER TABLE "orders" DROP COLUMN "procedure_id";
  ALTER TABLE "orders" DROP COLUMN "specialist_id";
  ALTER TABLE "orders" DROP COLUMN "appointment_start";
  ALTER TABLE "orders" DROP COLUMN "appointment_end";
  ALTER TABLE "orders" DROP COLUMN "appointment_minutes";
  ALTER TABLE "orders" DROP COLUMN "customer_notes";
  ALTER TABLE "orders" DROP COLUMN "company_name";
  ALTER TABLE "orders" DROP COLUMN "company_id";
  ALTER TABLE "orders" DROP COLUMN "company_address";
  ALTER TABLE "orders" DROP COLUMN "company_contact";
  ALTER TABLE "orders" DROP COLUMN "bank_verified_at";
  ALTER TABLE "orders" DROP COLUMN "bank_verified_by";
  ALTER TABLE "orders" DROP COLUMN "bank_transaction_ref";
  ALTER TABLE "orders" DROP COLUMN "decision_reason";
  ALTER TABLE "orders" DROP COLUMN "purchaser_phone";
  ALTER TABLE "gift_card_settings" DROP COLUMN "validity_months";
  ALTER TABLE "gift_card_settings" DROP COLUMN "amex_fee_enabled";
  ALTER TABLE "gift_card_settings" DROP COLUMN "amex_fee_basis_points";
  ALTER TABLE "gift_card_settings" DROP COLUMN "amex_fee_approval_reference";
  ALTER TABLE "gift_card_settings" DROP COLUMN "bank_iban";
  ALTER TABLE "gift_card_settings" DROP COLUMN "invoice_trigger";
  ALTER TABLE "gift_card_settings_locales" DROP COLUMN "card_design_id";
  ALTER TABLE "gift_card_settings_locales" DROP COLUMN "seasonal_design_id";
  ALTER TABLE "gift_card_settings_locales" DROP COLUMN "bank_bank_name";
  ALTER TABLE "gift_card_settings_locales" DROP COLUMN "bank_account_holder";
  ALTER TABLE "gift_card_settings_locales" DROP COLUMN "bank_instructions";
  DROP TYPE "public"."enum_procedures_kind";
  DROP TYPE "public"."enum_procedures_icon";
  DROP TYPE "public"."enum__procedures_v_version_kind";
  DROP TYPE "public"."enum__procedures_v_version_icon";
  DROP TYPE "public"."enum_specialists_schedule_days";
  DROP TYPE "public"."enum__specialists_v_version_schedule_days";
  DROP TYPE "public"."enum_orders_order_status";
  DROP TYPE "public"."enum_orders_kind";
  DROP TYPE "public"."enum_orders_customer_type";
  DROP TYPE "public"."enum_gift_card_settings_invoice_trigger";
  DROP TYPE "public"."enum_booking_settings_hours_days";`)
}

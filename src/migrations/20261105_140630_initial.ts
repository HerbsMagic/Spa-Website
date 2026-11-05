import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."_locales" AS ENUM('ka', 'en', 'ru');
  CREATE TYPE "public"."enum_procedures_experience" AS ENUM('deep', 'gentle', 'restore', 'face');
  CREATE TYPE "public"."enum_procedures_currency" AS ENUM('GEL');
  CREATE TYPE "public"."enum_procedures_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__procedures_v_version_experience" AS ENUM('deep', 'gentle', 'restore', 'face');
  CREATE TYPE "public"."enum__procedures_v_version_currency" AS ENUM('GEL');
  CREATE TYPE "public"."enum__procedures_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__procedures_v_published_locale" AS ENUM('ka', 'en', 'ru');
  CREATE TYPE "public"."enum_programs_goal" AS ENUM('reset', 'recovery', 'balance', 'other');
  CREATE TYPE "public"."enum_programs_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__programs_v_version_goal" AS ENUM('reset', 'recovery', 'balance', 'other');
  CREATE TYPE "public"."enum__programs_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__programs_v_published_locale" AS ENUM('ka', 'en', 'ru');
  CREATE TYPE "public"."enum_specialists_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__specialists_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__specialists_v_published_locale" AS ENUM('ka', 'en', 'ru');
  CREATE TYPE "public"."enum_articles_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__articles_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__articles_v_published_locale" AS ENUM('ka', 'en', 'ru');
  CREATE TYPE "public"."enum_faqs_topic" AS ENUM('general', 'procedures', 'programs', 'visit', 'gift-cards', 'appointments', 'corporate');
  CREATE TYPE "public"."enum_faqs_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__faqs_v_version_topic" AS ENUM('general', 'procedures', 'programs', 'visit', 'gift-cards', 'appointments', 'corporate');
  CREATE TYPE "public"."enum__faqs_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__faqs_v_published_locale" AS ENUM('ka', 'en', 'ru');
  CREATE TYPE "public"."enum_testimonials_moderation" AS ENUM('pending', 'approved', 'rejected');
  CREATE TYPE "public"."enum_legal_pages_kind" AS ENUM('privacy', 'cookies', 'terms', 'accessibility');
  CREATE TYPE "public"."enum_legal_pages_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__legal_pages_v_version_kind" AS ENUM('privacy', 'cookies', 'terms', 'accessibility');
  CREATE TYPE "public"."enum__legal_pages_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__legal_pages_v_published_locale" AS ENUM('ka', 'en', 'ru');
  CREATE TYPE "public"."enum_media_licence" AS ENUM('owned', 'licensed', 'placeholder');
  CREATE TYPE "public"."enum_gift_denominations_currency" AS ENUM('GEL');
  CREATE TYPE "public"."enum_orders_payment_status" AS ENUM('pending_payment', 'paid', 'cancelled', 'refunded');
  CREATE TYPE "public"."enum_orders_fulfilment_status" AS ENUM('new', 'awaiting_preparation', 'completed', 'cancelled');
  CREATE TYPE "public"."enum_orders_purpose" AS ENUM('self', 'gift');
  CREATE TYPE "public"."enum_orders_payment_confirmed_by" AS ENUM('provider', 'manual');
  CREATE TYPE "public"."enum_invoices_status" AS ENUM('issued', 'void');
  CREATE TYPE "public"."enum_payment_attempts_status" AS ENUM('created', 'processing', 'succeeded', 'failed', 'expired', 'refunded', 'partially_refunded');
  CREATE TYPE "public"."enum_payment_events_kind" AS ENUM('callback', 'status_check', 'reconciliation');
  CREATE TYPE "public"."enum_enquiries_kind" AS ENUM('general', 'procedure', 'program', 'corporate');
  CREATE TYPE "public"."enum_enquiries_status" AS ENUM('new', 'in_progress', 'proposal_sent', 'won', 'closed', 'spam');
  CREATE TYPE "public"."enum_newsletter_subscribers_status" AS ENUM('pending', 'confirmed', 'unsubscribed');
  CREATE TYPE "public"."enum_notifications_status" AS ENUM('queued', 'sent', 'failed', 'dead');
  CREATE TYPE "public"."enum_consent_records_action" AS ENUM('accept_all', 'reject_non_essential', 'custom', 'withdraw');
  CREATE TYPE "public"."enum_data_requests_kind" AS ENUM('access', 'correction', 'deletion', 'restriction', 'objection', 'portability', 'marketing_opt_out');
  CREATE TYPE "public"."enum_data_requests_status" AS ENUM('received', 'identity_check', 'in_progress', 'completed', 'refused');
  CREATE TYPE "public"."enum_redirects_status_code" AS ENUM('301', '302', '410');
  CREATE TYPE "public"."enum_users_roles" AS ENUM('owner', 'editor', 'operations', 'analyst');
  CREATE TYPE "public"."enum_audit_events_actor_type" AS ENUM('staff', 'system', 'provider', 'customer');
  CREATE TYPE "public"."enum_payload_jobs_log_task_slug" AS ENUM('inline', 'issueInvoice', 'sendEmail', 'reconcilePayments', 'retention', 'schedulePublish');
  CREATE TYPE "public"."enum_payload_jobs_log_state" AS ENUM('failed', 'succeeded');
  CREATE TYPE "public"."enum_payload_jobs_task_slug" AS ENUM('inline', 'issueInvoice', 'sendEmail', 'reconcilePayments', 'retention', 'schedulePublish');
  CREATE TYPE "public"."enum_site_settings_opening_hours_days" AS ENUM('Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su');
  CREATE TYPE "public"."enum_site_settings_active_locales" AS ENUM('ka', 'en', 'ru');
  CREATE TYPE "public"."enum_site_settings_business_type" AS ENUM('HealthAndBeautyBusiness', 'DaySpa', 'LocalBusiness');
  CREATE TYPE "public"."enum_site_settings_herbaura_mode" AS ENUM('landing', 'external');
  CREATE TYPE "public"."enum_home_page_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__home_page_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__home_page_v_published_locale" AS ENUM('ka', 'en', 'ru');
  CREATE TYPE "public"."enum_about_page_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__about_page_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__about_page_v_published_locale" AS ENUM('ka', 'en', 'ru');
  CREATE TYPE "public"."enum_corporate_page_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__corporate_page_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__corporate_page_v_published_locale" AS ENUM('ka', 'en', 'ru');
  CREATE TYPE "public"."enum_herbaura_page_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__herbaura_page_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__herbaura_page_v_published_locale" AS ENUM('ka', 'en', 'ru');
  CREATE TYPE "public"."enum_gift_card_settings_methods" AS ENUM('card', 'google_pay', 'apple_pay');
  CREATE TABLE "procedures_experience" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_procedures_experience",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "procedures_options" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"minutes" numeric,
  	"price_minor" numeric
  );
  
  CREATE TABLE "procedures_options_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "procedures" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"category_id" integer,
  	"currency" "enum_procedures_currency" DEFAULT 'GEL',
  	"price_on_request" boolean DEFAULT false,
  	"hero_image_id" integer,
  	"featured" boolean,
  	"sort_order" numeric DEFAULT 100,
  	"approval_note" varchar,
  	"is_demo" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_procedures_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "procedures_locales" (
  	"title" varchar,
  	"summary" varchar,
  	"what_happens" jsonb,
  	"body" jsonb,
  	"purpose" jsonb,
  	"suitability" jsonb,
  	"consultation" jsonb,
  	"preparation" varchar,
  	"slug" varchar,
  	"translation_ready" boolean DEFAULT false,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "procedures_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer,
  	"specialists_id" integer,
  	"procedures_id" integer,
  	"faqs_id" integer
  );
  
  CREATE TABLE "_procedures_v_version_experience" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum__procedures_v_version_experience",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "_procedures_v_version_options" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"minutes" numeric,
  	"price_minor" numeric,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_procedures_v_version_options_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_procedures_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_category_id" integer,
  	"version_currency" "enum__procedures_v_version_currency" DEFAULT 'GEL',
  	"version_price_on_request" boolean DEFAULT false,
  	"version_hero_image_id" integer,
  	"version_featured" boolean,
  	"version_sort_order" numeric DEFAULT 100,
  	"version_approval_note" varchar,
  	"version_is_demo" boolean DEFAULT false,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__procedures_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__procedures_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_procedures_v_locales" (
  	"version_title" varchar,
  	"version_summary" varchar,
  	"version_what_happens" jsonb,
  	"version_body" jsonb,
  	"version_purpose" jsonb,
  	"version_suitability" jsonb,
  	"version_consultation" jsonb,
  	"version_preparation" varchar,
  	"version_slug" varchar,
  	"version_translation_ready" boolean DEFAULT false,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_procedures_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer,
  	"specialists_id" integer,
  	"procedures_id" integer,
  	"faqs_id" integer
  );
  
  CREATE TABLE "procedure_categories" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"sort_order" numeric DEFAULT 100,
  	"is_demo" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "procedure_categories_locales" (
  	"title" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "programs_itinerary" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"day" numeric
  );
  
  CREATE TABLE "programs_itinerary_locales" (
  	"title" varchar,
  	"description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "programs_inclusions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "programs_inclusions_locales" (
  	"item" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "programs_exclusions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "programs_exclusions_locales" (
  	"item" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "programs" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"duration_days" numeric,
  	"goal" "enum_programs_goal",
  	"price_from_minor" numeric,
  	"hero_image_id" integer,
  	"hero_video_id" integer,
  	"featured" boolean,
  	"sort_order" numeric DEFAULT 100,
  	"approval_note" varchar,
  	"is_demo" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_programs_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "programs_locales" (
  	"title" varchar,
  	"positioning" varchar,
  	"summary" varchar,
  	"intro" jsonb,
  	"preparation" jsonb,
  	"consultation" jsonb,
  	"price_note" varchar,
  	"slug" varchar,
  	"translation_ready" boolean DEFAULT false,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "programs_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"procedures_id" integer,
  	"specialists_id" integer,
  	"faqs_id" integer
  );
  
  CREATE TABLE "_programs_v_version_itinerary" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"day" numeric,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_programs_v_version_itinerary_locales" (
  	"title" varchar,
  	"description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_programs_v_version_inclusions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_programs_v_version_inclusions_locales" (
  	"item" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_programs_v_version_exclusions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_programs_v_version_exclusions_locales" (
  	"item" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_programs_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_duration_days" numeric,
  	"version_goal" "enum__programs_v_version_goal",
  	"version_price_from_minor" numeric,
  	"version_hero_image_id" integer,
  	"version_hero_video_id" integer,
  	"version_featured" boolean,
  	"version_sort_order" numeric DEFAULT 100,
  	"version_approval_note" varchar,
  	"version_is_demo" boolean DEFAULT false,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__programs_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__programs_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_programs_v_locales" (
  	"version_title" varchar,
  	"version_positioning" varchar,
  	"version_summary" varchar,
  	"version_intro" jsonb,
  	"version_preparation" jsonb,
  	"version_consultation" jsonb,
  	"version_price_note" varchar,
  	"version_slug" varchar,
  	"version_translation_ready" boolean DEFAULT false,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_programs_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"procedures_id" integer,
  	"specialists_id" integer,
  	"faqs_id" integer
  );
  
  CREATE TABLE "specialists_credentials" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"year" numeric
  );
  
  CREATE TABLE "specialists_credentials_locales" (
  	"title" varchar,
  	"issuer" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "specialists" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"experience_years" numeric,
  	"photo_id" integer,
  	"is_founder" boolean,
  	"credentials_approved" boolean DEFAULT false,
  	"sort_order" numeric DEFAULT 100,
  	"is_demo" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_specialists_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "specialists_locales" (
  	"name" varchar,
  	"slug" varchar,
  	"role" varchar,
  	"short_bio" varchar,
  	"bio" jsonb,
  	"translation_ready" boolean DEFAULT false,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_specialists_v_version_credentials" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"year" numeric,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_specialists_v_version_credentials_locales" (
  	"title" varchar,
  	"issuer" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_specialists_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_experience_years" numeric,
  	"version_photo_id" integer,
  	"version_is_founder" boolean,
  	"version_credentials_approved" boolean DEFAULT false,
  	"version_sort_order" numeric DEFAULT 100,
  	"version_is_demo" boolean DEFAULT false,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__specialists_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__specialists_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_specialists_v_locales" (
  	"version_name" varchar,
  	"version_slug" varchar,
  	"version_role" varchar,
  	"version_short_bio" varchar,
  	"version_bio" jsonb,
  	"version_translation_ready" boolean DEFAULT false,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "articles_tags" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "articles_tags_locales" (
  	"tag" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "articles_references" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"url" varchar
  );
  
  CREATE TABLE "articles" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_image_id" integer,
  	"category_id" integer,
  	"author_id" integer,
  	"reviewer_id" integer,
  	"published_at" timestamp(3) with time zone,
  	"reviewed_at" timestamp(3) with time zone,
  	"is_demo" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_articles_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "articles_locales" (
  	"title" varchar,
  	"excerpt" varchar,
  	"body" jsonb,
  	"slug" varchar,
  	"translation_ready" boolean DEFAULT false,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "articles_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"procedures_id" integer,
  	"programs_id" integer
  );
  
  CREATE TABLE "_articles_v_version_tags" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_articles_v_version_tags_locales" (
  	"tag" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_articles_v_version_references" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"url" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_articles_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_hero_image_id" integer,
  	"version_category_id" integer,
  	"version_author_id" integer,
  	"version_reviewer_id" integer,
  	"version_published_at" timestamp(3) with time zone,
  	"version_reviewed_at" timestamp(3) with time zone,
  	"version_is_demo" boolean DEFAULT false,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__articles_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__articles_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_articles_v_locales" (
  	"version_title" varchar,
  	"version_excerpt" varchar,
  	"version_body" jsonb,
  	"version_slug" varchar,
  	"version_translation_ready" boolean DEFAULT false,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_articles_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"procedures_id" integer,
  	"programs_id" integer
  );
  
  CREATE TABLE "journal_categories" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"sort_order" numeric DEFAULT 100,
  	"is_demo" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "journal_categories_locales" (
  	"title" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "faqs" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"topic" "enum_faqs_topic" DEFAULT 'general',
  	"show_on_faq_page" boolean DEFAULT true,
  	"sort_order" numeric DEFAULT 100,
  	"is_demo" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_faqs_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "faqs_locales" (
  	"question" varchar,
  	"answer" jsonb,
  	"translation_ready" boolean DEFAULT false,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_faqs_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_topic" "enum__faqs_v_version_topic" DEFAULT 'general',
  	"version_show_on_faq_page" boolean DEFAULT true,
  	"version_sort_order" numeric DEFAULT 100,
  	"version_is_demo" boolean DEFAULT false,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__faqs_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__faqs_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_faqs_v_locales" (
  	"version_question" varchar,
  	"version_answer" jsonb,
  	"version_translation_ready" boolean DEFAULT false,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "testimonials" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"display_name" varchar NOT NULL,
  	"procedure_id" integer,
  	"moderation" "enum_testimonials_moderation" DEFAULT 'pending' NOT NULL,
  	"published" boolean DEFAULT false,
  	"permission_evidence" varchar,
  	"photo_id" integer,
  	"photo_permission" varchar,
  	"received_at" timestamp(3) with time zone,
  	"sort_order" numeric DEFAULT 100,
  	"is_demo" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "testimonials_locales" (
  	"quote" varchar NOT NULL,
  	"context" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "legal_pages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"kind" "enum_legal_pages_kind",
  	"version" varchar DEFAULT 'draft-1',
  	"legal_approved" boolean DEFAULT false,
  	"effective_from" timestamp(3) with time zone,
  	"is_demo" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_legal_pages_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "legal_pages_locales" (
  	"title" varchar,
  	"body" jsonb,
  	"slug" varchar,
  	"translation_ready" boolean DEFAULT false,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_legal_pages_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_kind" "enum__legal_pages_v_version_kind",
  	"version_version" varchar DEFAULT 'draft-1',
  	"version_legal_approved" boolean DEFAULT false,
  	"version_effective_from" timestamp(3) with time zone,
  	"version_is_demo" boolean DEFAULT false,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__legal_pages_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__legal_pages_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_legal_pages_v_locales" (
  	"version_title" varchar,
  	"version_body" jsonb,
  	"version_slug" varchar,
  	"version_translation_ready" boolean DEFAULT false,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"licence" "enum_media_licence" DEFAULT 'owned' NOT NULL,
  	"credit" varchar,
  	"person_consent" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric,
  	"sizes_thumb_url" varchar,
  	"sizes_thumb_width" numeric,
  	"sizes_thumb_height" numeric,
  	"sizes_thumb_mime_type" varchar,
  	"sizes_thumb_filesize" numeric,
  	"sizes_thumb_filename" varchar,
  	"sizes_card_url" varchar,
  	"sizes_card_width" numeric,
  	"sizes_card_height" numeric,
  	"sizes_card_mime_type" varchar,
  	"sizes_card_filesize" numeric,
  	"sizes_card_filename" varchar,
  	"sizes_wide_url" varchar,
  	"sizes_wide_width" numeric,
  	"sizes_wide_height" numeric,
  	"sizes_wide_mime_type" varchar,
  	"sizes_wide_filesize" numeric,
  	"sizes_wide_filename" varchar,
  	"sizes_hero_url" varchar,
  	"sizes_hero_width" numeric,
  	"sizes_hero_height" numeric,
  	"sizes_hero_mime_type" varchar,
  	"sizes_hero_filesize" numeric,
  	"sizes_hero_filename" varchar
  );
  
  CREATE TABLE "media_locales" (
  	"alt" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "gift_denominations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"amount_minor" numeric NOT NULL,
  	"currency" "enum_gift_denominations_currency" DEFAULT 'GEL' NOT NULL,
  	"active" boolean DEFAULT true,
  	"sort_order" numeric DEFAULT 100,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "gift_denominations_locales" (
  	"label" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "orders" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"reference" varchar NOT NULL,
  	"invoice_number" varchar,
  	"payment_status" "enum_orders_payment_status" DEFAULT 'pending_payment' NOT NULL,
  	"fulfilment_status" "enum_orders_fulfilment_status" DEFAULT 'new' NOT NULL,
  	"override_reason" varchar,
  	"override_evidence" varchar,
  	"purpose" "enum_orders_purpose" NOT NULL,
  	"purchaser_name" varchar NOT NULL,
  	"purchaser_email" varchar NOT NULL,
  	"recipient_name" varchar,
  	"recipient_email" varchar,
  	"personal_message" varchar,
  	"value_minor" numeric NOT NULL,
  	"surcharge_minor" numeric DEFAULT 0 NOT NULL,
  	"total_minor" numeric NOT NULL,
  	"currency" varchar DEFAULT 'GEL' NOT NULL,
  	"surcharge_basis_points" numeric,
  	"payment_method" varchar,
  	"settings_snapshot" jsonb,
  	"staff_notes" varchar,
  	"locale" varchar,
  	"payment_confirmed_by" "enum_orders_payment_confirmed_by",
  	"paid_at" timestamp(3) with time zone,
  	"confirmed_at" timestamp(3) with time zone,
  	"confirmed_by" varchar,
  	"completed_at" timestamp(3) with time zone,
  	"terms_version" varchar,
  	"privacy_acknowledged_at" timestamp(3) with time zone,
  	"idempotency_key" varchar,
  	"access_token_hash" varchar,
  	"access_token_expires_at" timestamp(3) with time zone,
  	"is_test" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "invoices" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"number" varchar NOT NULL,
  	"order_id" integer NOT NULL,
  	"issued_at" timestamp(3) with time zone NOT NULL,
  	"total_minor" numeric NOT NULL,
  	"status" "enum_invoices_status" DEFAULT 'issued' NOT NULL,
  	"snapshot" jsonb NOT NULL,
  	"file_path" varchar,
  	"sha256" varchar,
  	"is_draft_format" boolean,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payment_attempts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order_id" integer NOT NULL,
  	"provider" varchar NOT NULL,
  	"provider_order_id" varchar,
  	"status" "enum_payment_attempts_status" DEFAULT 'created' NOT NULL,
  	"amount_minor" numeric NOT NULL,
  	"refunded_minor" numeric DEFAULT 0,
  	"currency" varchar NOT NULL,
  	"method" varchar,
  	"redirect_url" varchar,
  	"last_checked_at" timestamp(3) with time zone,
  	"provider_status" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payment_events" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"provider" varchar NOT NULL,
  	"kind" "enum_payment_events_kind" NOT NULL,
  	"dedupe_key" varchar NOT NULL,
  	"provider_order_id" varchar,
  	"order_id" integer,
  	"signature_verified" boolean DEFAULT false,
  	"verified" boolean DEFAULT false,
  	"provider_status" varchar,
  	"outcome" varchar,
  	"payload" jsonb,
  	"processed_at" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "enquiries_notes" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"note" varchar NOT NULL,
  	"by" varchar,
  	"at" timestamp(3) with time zone
  );
  
  CREATE TABLE "enquiries" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"reference" varchar,
  	"kind" "enum_enquiries_kind" NOT NULL,
  	"status" "enum_enquiries_status" DEFAULT 'new' NOT NULL,
  	"assignee_id" integer,
  	"name" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"phone" varchar,
  	"company" varchar,
  	"employee_count" varchar,
  	"services_of_interest" jsonb,
  	"message" varchar,
  	"preferred_contact" varchar,
  	"procedure_id" integer,
  	"program_id" integer,
  	"source_path" varchar,
  	"locale" varchar,
  	"privacy_acknowledged_at" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "newsletter_subscribers" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"email" varchar NOT NULL,
  	"name" varchar,
  	"status" "enum_newsletter_subscribers_status" DEFAULT 'pending' NOT NULL,
  	"locale" varchar,
  	"consent_text" varchar,
  	"consent_version" varchar,
  	"consent_at" timestamp(3) with time zone,
  	"confirmed_at" timestamp(3) with time zone,
  	"unsubscribed_at" timestamp(3) with time zone,
  	"confirm_token_hash" varchar,
  	"unsubscribe_token_hash" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "notifications" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"template" varchar NOT NULL,
  	"to" varchar NOT NULL,
  	"subject" varchar NOT NULL,
  	"locale" varchar,
  	"status" "enum_notifications_status" DEFAULT 'queued' NOT NULL,
  	"attempts" numeric DEFAULT 0,
  	"last_error" varchar,
  	"provider_message_id" varchar,
  	"sent_at" timestamp(3) with time zone,
  	"order_id" integer,
  	"enquiry_id" integer,
  	"dedupe_key" varchar,
  	"attach_invoice_id" integer,
  	"html" varchar,
  	"text" varchar,
  	"next_attempt_at" timestamp(3) with time zone,
  	"resend" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "consent_records" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"consent_id" varchar NOT NULL,
  	"necessary" boolean DEFAULT true,
  	"analytics" boolean DEFAULT false,
  	"marketing" boolean DEFAULT false,
  	"external_media" boolean DEFAULT false,
  	"action" "enum_consent_records_action" NOT NULL,
  	"version" varchar NOT NULL,
  	"locale" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "data_requests" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"reference" varchar,
  	"email" varchar NOT NULL,
  	"name" varchar,
  	"kind" "enum_data_requests_kind" NOT NULL,
  	"details" varchar,
  	"status" "enum_data_requests_status" DEFAULT 'received' NOT NULL,
  	"due_by" timestamp(3) with time zone,
  	"resolution" varchar,
  	"locale" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "redirects" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"from" varchar NOT NULL,
  	"to" varchar,
  	"status_code" "enum_redirects_status_code" DEFAULT '301' NOT NULL,
  	"active" boolean DEFAULT true,
  	"note" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "users_roles" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_users_roles",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "users_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "audit_events" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"action" varchar NOT NULL,
  	"entity" varchar NOT NULL,
  	"entity_id" varchar NOT NULL,
  	"actor_type" "enum_audit_events_actor_type" NOT NULL,
  	"actor_id" varchar,
  	"actor_email" varchar,
  	"reason" varchar,
  	"evidence" varchar,
  	"before" jsonb,
  	"after" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "counters" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"value" numeric DEFAULT 0 NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload_jobs_log" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"executed_at" timestamp(3) with time zone NOT NULL,
  	"completed_at" timestamp(3) with time zone NOT NULL,
  	"task_slug" "enum_payload_jobs_log_task_slug" NOT NULL,
  	"task_i_d" varchar NOT NULL,
  	"input" jsonb,
  	"output" jsonb,
  	"state" "enum_payload_jobs_log_state" NOT NULL,
  	"error" jsonb
  );
  
  CREATE TABLE "payload_jobs" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"input" jsonb,
  	"completed_at" timestamp(3) with time zone,
  	"total_tried" numeric DEFAULT 0,
  	"has_error" boolean DEFAULT false,
  	"error" jsonb,
  	"task_slug" "enum_payload_jobs_task_slug",
  	"queue" varchar DEFAULT 'default',
  	"wait_until" timestamp(3) with time zone,
  	"processing" boolean DEFAULT false,
  	"meta" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"procedures_id" integer,
  	"procedure_categories_id" integer,
  	"programs_id" integer,
  	"specialists_id" integer,
  	"articles_id" integer,
  	"journal_categories_id" integer,
  	"faqs_id" integer,
  	"testimonials_id" integer,
  	"legal_pages_id" integer,
  	"media_id" integer,
  	"gift_denominations_id" integer,
  	"orders_id" integer,
  	"invoices_id" integer,
  	"payment_attempts_id" integer,
  	"payment_events_id" integer,
  	"enquiries_id" integer,
  	"newsletter_subscribers_id" integer,
  	"notifications_id" integer,
  	"consent_records_id" integer,
  	"data_requests_id" integer,
  	"redirects_id" integer,
  	"users_id" integer,
  	"audit_events_id" integer,
  	"counters_id" integer
  );
  
  CREATE TABLE "payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "site_settings_opening_hours_days" (
  	"order" integer NOT NULL,
  	"parent_id" varchar NOT NULL,
  	"value" "enum_site_settings_opening_hours_days",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "site_settings_opening_hours" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"opens" varchar NOT NULL,
  	"closes" varchar NOT NULL
  );
  
  CREATE TABLE "site_settings_active_locales" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_site_settings_active_locales",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "site_settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"logo_id" integer,
  	"postal_code" varchar,
  	"country" varchar DEFAULT 'GE',
  	"latitude" numeric,
  	"longitude" numeric,
  	"phone" varchar,
  	"email" varchar,
  	"map_embed_url" varchar,
  	"directions_url" varchar,
  	"google_business_url" varchar,
  	"business_type" "enum_site_settings_business_type" DEFAULT 'HealthAndBeautyBusiness',
  	"whatsapp_number" varchar,
  	"show_floating_whatsapp" boolean DEFAULT true,
  	"instagram_url" varchar,
  	"herbaura_mode" "enum_site_settings_herbaura_mode" DEFAULT 'landing',
  	"herbaura_external_url" varchar,
  	"default_share_image_id" integer,
  	"ga4_measurement_id" varchar,
  	"search_console_token" varchar,
  	"allow_search_crawlers" boolean DEFAULT true,
  	"allow_o_a_i_search_bot" boolean DEFAULT true,
  	"allow_g_p_t_bot" boolean DEFAULT false,
  	"allow_other_a_i_training" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "site_settings_locales" (
  	"business_name" varchar DEFAULT 'Aura Plus' NOT NULL,
  	"tagline" varchar,
  	"street_address" varchar,
  	"city" varchar,
  	"hours_note" varchar,
  	"arrival_info" varchar,
  	"whatsapp_message" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "home_page_principles" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "home_page_principles_locales" (
  	"title" varchar,
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "home_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_poster_id" integer,
  	"hero_video_id" integer,
  	"primary_cta_href" varchar,
  	"secondary_cta_href" varchar,
  	"about_image_id" integer,
  	"campaign_active" boolean DEFAULT false,
  	"campaign_href" varchar,
  	"campaign_ends_at" timestamp(3) with time zone,
  	"_status" "enum_home_page_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "home_page_locales" (
  	"hero_heading" varchar,
  	"hero_text" varchar,
  	"primary_cta_label" varchar,
  	"secondary_cta_label" varchar,
  	"about_heading" varchar,
  	"about_text" varchar,
  	"campaign_text" varchar,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_home_page_v_version_principles" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_home_page_v_version_principles_locales" (
  	"title" varchar,
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_home_page_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_hero_poster_id" integer,
  	"version_hero_video_id" integer,
  	"version_primary_cta_href" varchar,
  	"version_secondary_cta_href" varchar,
  	"version_about_image_id" integer,
  	"version_campaign_active" boolean DEFAULT false,
  	"version_campaign_href" varchar,
  	"version_campaign_ends_at" timestamp(3) with time zone,
  	"version__status" "enum__home_page_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__home_page_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_home_page_v_locales" (
  	"version_hero_heading" varchar,
  	"version_hero_text" varchar,
  	"version_primary_cta_label" varchar,
  	"version_secondary_cta_label" varchar,
  	"version_about_heading" varchar,
  	"version_about_text" varchar,
  	"version_campaign_text" varchar,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "about_page_standards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "about_page_standards_locales" (
  	"title" varchar,
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "about_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"founder_id" integer,
  	"association_approved" boolean DEFAULT false,
  	"image_id" integer,
  	"_status" "enum_about_page_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "about_page_locales" (
  	"heading" varchar,
  	"intro" varchar,
  	"history" jsonb,
  	"approach" jsonb,
  	"association_statement" varchar,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_about_page_v_version_standards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_about_page_v_version_standards_locales" (
  	"title" varchar,
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_about_page_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_founder_id" integer,
  	"version_association_approved" boolean DEFAULT false,
  	"version_image_id" integer,
  	"version__status" "enum__about_page_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__about_page_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_about_page_v_locales" (
  	"version_heading" varchar,
  	"version_intro" varchar,
  	"version_history" jsonb,
  	"version_approach" jsonb,
  	"version_association_statement" varchar,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "corporate_page_offers" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"key" varchar
  );
  
  CREATE TABLE "corporate_page_offers_locales" (
  	"title" varchar,
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "corporate_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"_status" "enum_corporate_page_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "corporate_page_locales" (
  	"heading" varchar,
  	"intro" varchar,
  	"closing_text" varchar,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_corporate_page_v_version_offers" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_corporate_page_v_version_offers_locales" (
  	"title" varchar,
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_corporate_page_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_image_id" integer,
  	"version__status" "enum__corporate_page_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__corporate_page_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_corporate_page_v_locales" (
  	"version_heading" varchar,
  	"version_intro" varchar,
  	"version_closing_text" varchar,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "herbaura_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"accent" varchar DEFAULT '#4F6B3A',
  	"_status" "enum_herbaura_page_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "herbaura_page_locales" (
  	"heading" varchar DEFAULT 'Herbaura',
  	"intro" varchar,
  	"body" jsonb,
  	"launch_note" varchar,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_herbaura_page_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_image_id" integer,
  	"version_accent" varchar DEFAULT '#4F6B3A',
  	"version__status" "enum__herbaura_page_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__herbaura_page_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_herbaura_page_v_locales" (
  	"version_heading" varchar DEFAULT 'Herbaura',
  	"version_intro" varchar,
  	"version_body" jsonb,
  	"version_launch_note" varchar,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "gift_card_settings_methods" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_gift_card_settings_methods",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "gift_card_settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"checkout_enabled" boolean DEFAULT true,
  	"card_design_id" integer,
  	"surcharge_enabled" boolean DEFAULT false,
  	"surcharge_basis_points" numeric DEFAULT 0,
  	"surcharge_approval_reference" varchar,
  	"invoice_format_approved" boolean DEFAULT false,
  	"invoice_prefix" varchar DEFAULT 'AP',
  	"invoice_legal_name" varchar,
  	"invoice_company_id" varchar,
  	"invoice_vat_number" varchar,
  	"terms_version" varchar DEFAULT 'draft-1',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "gift_card_settings_locales" (
  	"intro_text" varchar,
  	"surcharge_label" varchar DEFAULT 'Card processing fee',
  	"invoice_vat_note" varchar,
  	"invoice_address" varchar,
  	"invoice_footer_note" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "notification_settings_order_recipients" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"email" varchar NOT NULL
  );
  
  CREATE TABLE "notification_settings_enquiry_recipients" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"email" varchar NOT NULL
  );
  
  CREATE TABLE "notification_settings_corporate_recipients" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"email" varchar NOT NULL
  );
  
  CREATE TABLE "notification_settings_privacy_recipients" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"email" varchar NOT NULL
  );
  
  CREATE TABLE "notification_settings_alert_recipients" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"email" varchar NOT NULL
  );
  
  CREATE TABLE "notification_settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "notification_settings_locales" (
  	"templates_order_intro" varchar,
  	"templates_enquiry_intro" varchar,
  	"templates_signature" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload_jobs_stats" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"stats" jsonb,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "procedures_experience" ADD CONSTRAINT "procedures_experience_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."procedures"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "procedures_options" ADD CONSTRAINT "procedures_options_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."procedures"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "procedures_options_locales" ADD CONSTRAINT "procedures_options_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."procedures_options"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "procedures" ADD CONSTRAINT "procedures_category_id_procedure_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."procedure_categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "procedures" ADD CONSTRAINT "procedures_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "procedures_locales" ADD CONSTRAINT "procedures_locales_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "procedures_locales" ADD CONSTRAINT "procedures_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."procedures"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "procedures_rels" ADD CONSTRAINT "procedures_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."procedures"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "procedures_rels" ADD CONSTRAINT "procedures_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "procedures_rels" ADD CONSTRAINT "procedures_rels_specialists_fk" FOREIGN KEY ("specialists_id") REFERENCES "public"."specialists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "procedures_rels" ADD CONSTRAINT "procedures_rels_procedures_fk" FOREIGN KEY ("procedures_id") REFERENCES "public"."procedures"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "procedures_rels" ADD CONSTRAINT "procedures_rels_faqs_fk" FOREIGN KEY ("faqs_id") REFERENCES "public"."faqs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_procedures_v_version_experience" ADD CONSTRAINT "_procedures_v_version_experience_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_procedures_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_procedures_v_version_options" ADD CONSTRAINT "_procedures_v_version_options_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_procedures_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_procedures_v_version_options_locales" ADD CONSTRAINT "_procedures_v_version_options_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_procedures_v_version_options"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_procedures_v" ADD CONSTRAINT "_procedures_v_parent_id_procedures_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."procedures"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_procedures_v" ADD CONSTRAINT "_procedures_v_version_category_id_procedure_categories_id_fk" FOREIGN KEY ("version_category_id") REFERENCES "public"."procedure_categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_procedures_v" ADD CONSTRAINT "_procedures_v_version_hero_image_id_media_id_fk" FOREIGN KEY ("version_hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_procedures_v_locales" ADD CONSTRAINT "_procedures_v_locales_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_procedures_v_locales" ADD CONSTRAINT "_procedures_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_procedures_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_procedures_v_rels" ADD CONSTRAINT "_procedures_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_procedures_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_procedures_v_rels" ADD CONSTRAINT "_procedures_v_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_procedures_v_rels" ADD CONSTRAINT "_procedures_v_rels_specialists_fk" FOREIGN KEY ("specialists_id") REFERENCES "public"."specialists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_procedures_v_rels" ADD CONSTRAINT "_procedures_v_rels_procedures_fk" FOREIGN KEY ("procedures_id") REFERENCES "public"."procedures"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_procedures_v_rels" ADD CONSTRAINT "_procedures_v_rels_faqs_fk" FOREIGN KEY ("faqs_id") REFERENCES "public"."faqs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "procedure_categories_locales" ADD CONSTRAINT "procedure_categories_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."procedure_categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "programs_itinerary" ADD CONSTRAINT "programs_itinerary_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "programs_itinerary_locales" ADD CONSTRAINT "programs_itinerary_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."programs_itinerary"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "programs_inclusions" ADD CONSTRAINT "programs_inclusions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "programs_inclusions_locales" ADD CONSTRAINT "programs_inclusions_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."programs_inclusions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "programs_exclusions" ADD CONSTRAINT "programs_exclusions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "programs_exclusions_locales" ADD CONSTRAINT "programs_exclusions_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."programs_exclusions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "programs" ADD CONSTRAINT "programs_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "programs" ADD CONSTRAINT "programs_hero_video_id_media_id_fk" FOREIGN KEY ("hero_video_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "programs_locales" ADD CONSTRAINT "programs_locales_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "programs_locales" ADD CONSTRAINT "programs_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "programs_rels" ADD CONSTRAINT "programs_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "programs_rels" ADD CONSTRAINT "programs_rels_procedures_fk" FOREIGN KEY ("procedures_id") REFERENCES "public"."procedures"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "programs_rels" ADD CONSTRAINT "programs_rels_specialists_fk" FOREIGN KEY ("specialists_id") REFERENCES "public"."specialists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "programs_rels" ADD CONSTRAINT "programs_rels_faqs_fk" FOREIGN KEY ("faqs_id") REFERENCES "public"."faqs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_programs_v_version_itinerary" ADD CONSTRAINT "_programs_v_version_itinerary_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_programs_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_programs_v_version_itinerary_locales" ADD CONSTRAINT "_programs_v_version_itinerary_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_programs_v_version_itinerary"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_programs_v_version_inclusions" ADD CONSTRAINT "_programs_v_version_inclusions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_programs_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_programs_v_version_inclusions_locales" ADD CONSTRAINT "_programs_v_version_inclusions_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_programs_v_version_inclusions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_programs_v_version_exclusions" ADD CONSTRAINT "_programs_v_version_exclusions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_programs_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_programs_v_version_exclusions_locales" ADD CONSTRAINT "_programs_v_version_exclusions_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_programs_v_version_exclusions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_programs_v" ADD CONSTRAINT "_programs_v_parent_id_programs_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."programs"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_programs_v" ADD CONSTRAINT "_programs_v_version_hero_image_id_media_id_fk" FOREIGN KEY ("version_hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_programs_v" ADD CONSTRAINT "_programs_v_version_hero_video_id_media_id_fk" FOREIGN KEY ("version_hero_video_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_programs_v_locales" ADD CONSTRAINT "_programs_v_locales_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_programs_v_locales" ADD CONSTRAINT "_programs_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_programs_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_programs_v_rels" ADD CONSTRAINT "_programs_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_programs_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_programs_v_rels" ADD CONSTRAINT "_programs_v_rels_procedures_fk" FOREIGN KEY ("procedures_id") REFERENCES "public"."procedures"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_programs_v_rels" ADD CONSTRAINT "_programs_v_rels_specialists_fk" FOREIGN KEY ("specialists_id") REFERENCES "public"."specialists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_programs_v_rels" ADD CONSTRAINT "_programs_v_rels_faqs_fk" FOREIGN KEY ("faqs_id") REFERENCES "public"."faqs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "specialists_credentials" ADD CONSTRAINT "specialists_credentials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."specialists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "specialists_credentials_locales" ADD CONSTRAINT "specialists_credentials_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."specialists_credentials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "specialists" ADD CONSTRAINT "specialists_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "specialists_locales" ADD CONSTRAINT "specialists_locales_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "specialists_locales" ADD CONSTRAINT "specialists_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."specialists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_specialists_v_version_credentials" ADD CONSTRAINT "_specialists_v_version_credentials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_specialists_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_specialists_v_version_credentials_locales" ADD CONSTRAINT "_specialists_v_version_credentials_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_specialists_v_version_credentials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_specialists_v" ADD CONSTRAINT "_specialists_v_parent_id_specialists_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."specialists"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_specialists_v" ADD CONSTRAINT "_specialists_v_version_photo_id_media_id_fk" FOREIGN KEY ("version_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_specialists_v_locales" ADD CONSTRAINT "_specialists_v_locales_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_specialists_v_locales" ADD CONSTRAINT "_specialists_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_specialists_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "articles_tags" ADD CONSTRAINT "articles_tags_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."articles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "articles_tags_locales" ADD CONSTRAINT "articles_tags_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."articles_tags"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "articles_references" ADD CONSTRAINT "articles_references_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."articles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "articles" ADD CONSTRAINT "articles_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "articles" ADD CONSTRAINT "articles_category_id_journal_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."journal_categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "articles" ADD CONSTRAINT "articles_author_id_specialists_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."specialists"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "articles" ADD CONSTRAINT "articles_reviewer_id_specialists_id_fk" FOREIGN KEY ("reviewer_id") REFERENCES "public"."specialists"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "articles_locales" ADD CONSTRAINT "articles_locales_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "articles_locales" ADD CONSTRAINT "articles_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."articles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "articles_rels" ADD CONSTRAINT "articles_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."articles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "articles_rels" ADD CONSTRAINT "articles_rels_procedures_fk" FOREIGN KEY ("procedures_id") REFERENCES "public"."procedures"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "articles_rels" ADD CONSTRAINT "articles_rels_programs_fk" FOREIGN KEY ("programs_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_articles_v_version_tags" ADD CONSTRAINT "_articles_v_version_tags_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_articles_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_articles_v_version_tags_locales" ADD CONSTRAINT "_articles_v_version_tags_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_articles_v_version_tags"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_articles_v_version_references" ADD CONSTRAINT "_articles_v_version_references_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_articles_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_articles_v" ADD CONSTRAINT "_articles_v_parent_id_articles_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."articles"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_articles_v" ADD CONSTRAINT "_articles_v_version_hero_image_id_media_id_fk" FOREIGN KEY ("version_hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_articles_v" ADD CONSTRAINT "_articles_v_version_category_id_journal_categories_id_fk" FOREIGN KEY ("version_category_id") REFERENCES "public"."journal_categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_articles_v" ADD CONSTRAINT "_articles_v_version_author_id_specialists_id_fk" FOREIGN KEY ("version_author_id") REFERENCES "public"."specialists"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_articles_v" ADD CONSTRAINT "_articles_v_version_reviewer_id_specialists_id_fk" FOREIGN KEY ("version_reviewer_id") REFERENCES "public"."specialists"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_articles_v_locales" ADD CONSTRAINT "_articles_v_locales_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_articles_v_locales" ADD CONSTRAINT "_articles_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_articles_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_articles_v_rels" ADD CONSTRAINT "_articles_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_articles_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_articles_v_rels" ADD CONSTRAINT "_articles_v_rels_procedures_fk" FOREIGN KEY ("procedures_id") REFERENCES "public"."procedures"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_articles_v_rels" ADD CONSTRAINT "_articles_v_rels_programs_fk" FOREIGN KEY ("programs_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "journal_categories_locales" ADD CONSTRAINT "journal_categories_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."journal_categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "faqs_locales" ADD CONSTRAINT "faqs_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."faqs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_faqs_v" ADD CONSTRAINT "_faqs_v_parent_id_faqs_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."faqs"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_faqs_v_locales" ADD CONSTRAINT "_faqs_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_faqs_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "testimonials" ADD CONSTRAINT "testimonials_procedure_id_procedures_id_fk" FOREIGN KEY ("procedure_id") REFERENCES "public"."procedures"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "testimonials" ADD CONSTRAINT "testimonials_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "testimonials_locales" ADD CONSTRAINT "testimonials_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."testimonials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "legal_pages_locales" ADD CONSTRAINT "legal_pages_locales_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "legal_pages_locales" ADD CONSTRAINT "legal_pages_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."legal_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_legal_pages_v" ADD CONSTRAINT "_legal_pages_v_parent_id_legal_pages_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."legal_pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_legal_pages_v_locales" ADD CONSTRAINT "_legal_pages_v_locales_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_legal_pages_v_locales" ADD CONSTRAINT "_legal_pages_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_legal_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "media_locales" ADD CONSTRAINT "media_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "gift_denominations_locales" ADD CONSTRAINT "gift_denominations_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."gift_denominations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "invoices" ADD CONSTRAINT "invoices_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payment_attempts" ADD CONSTRAINT "payment_attempts_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payment_events" ADD CONSTRAINT "payment_events_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "enquiries_notes" ADD CONSTRAINT "enquiries_notes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."enquiries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "enquiries" ADD CONSTRAINT "enquiries_assignee_id_users_id_fk" FOREIGN KEY ("assignee_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "enquiries" ADD CONSTRAINT "enquiries_procedure_id_procedures_id_fk" FOREIGN KEY ("procedure_id") REFERENCES "public"."procedures"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "enquiries" ADD CONSTRAINT "enquiries_program_id_programs_id_fk" FOREIGN KEY ("program_id") REFERENCES "public"."programs"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "notifications" ADD CONSTRAINT "notifications_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "notifications" ADD CONSTRAINT "notifications_enquiry_id_enquiries_id_fk" FOREIGN KEY ("enquiry_id") REFERENCES "public"."enquiries"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "notifications" ADD CONSTRAINT "notifications_attach_invoice_id_invoices_id_fk" FOREIGN KEY ("attach_invoice_id") REFERENCES "public"."invoices"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "users_roles" ADD CONSTRAINT "users_roles_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_jobs_log" ADD CONSTRAINT "payload_jobs_log_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."payload_jobs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_procedures_fk" FOREIGN KEY ("procedures_id") REFERENCES "public"."procedures"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_procedure_categories_fk" FOREIGN KEY ("procedure_categories_id") REFERENCES "public"."procedure_categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_programs_fk" FOREIGN KEY ("programs_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_specialists_fk" FOREIGN KEY ("specialists_id") REFERENCES "public"."specialists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_articles_fk" FOREIGN KEY ("articles_id") REFERENCES "public"."articles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_journal_categories_fk" FOREIGN KEY ("journal_categories_id") REFERENCES "public"."journal_categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_faqs_fk" FOREIGN KEY ("faqs_id") REFERENCES "public"."faqs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_testimonials_fk" FOREIGN KEY ("testimonials_id") REFERENCES "public"."testimonials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_legal_pages_fk" FOREIGN KEY ("legal_pages_id") REFERENCES "public"."legal_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_gift_denominations_fk" FOREIGN KEY ("gift_denominations_id") REFERENCES "public"."gift_denominations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_orders_fk" FOREIGN KEY ("orders_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_invoices_fk" FOREIGN KEY ("invoices_id") REFERENCES "public"."invoices"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_payment_attempts_fk" FOREIGN KEY ("payment_attempts_id") REFERENCES "public"."payment_attempts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_payment_events_fk" FOREIGN KEY ("payment_events_id") REFERENCES "public"."payment_events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_enquiries_fk" FOREIGN KEY ("enquiries_id") REFERENCES "public"."enquiries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_newsletter_subscribers_fk" FOREIGN KEY ("newsletter_subscribers_id") REFERENCES "public"."newsletter_subscribers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_notifications_fk" FOREIGN KEY ("notifications_id") REFERENCES "public"."notifications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_consent_records_fk" FOREIGN KEY ("consent_records_id") REFERENCES "public"."consent_records"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_data_requests_fk" FOREIGN KEY ("data_requests_id") REFERENCES "public"."data_requests"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_redirects_fk" FOREIGN KEY ("redirects_id") REFERENCES "public"."redirects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_audit_events_fk" FOREIGN KEY ("audit_events_id") REFERENCES "public"."audit_events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_counters_fk" FOREIGN KEY ("counters_id") REFERENCES "public"."counters"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_opening_hours_days" ADD CONSTRAINT "site_settings_opening_hours_days_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."site_settings_opening_hours"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_opening_hours" ADD CONSTRAINT "site_settings_opening_hours_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_active_locales" ADD CONSTRAINT "site_settings_active_locales_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_default_share_image_id_media_id_fk" FOREIGN KEY ("default_share_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_settings_locales" ADD CONSTRAINT "site_settings_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_principles" ADD CONSTRAINT "home_page_principles_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_principles_locales" ADD CONSTRAINT "home_page_principles_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_principles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page" ADD CONSTRAINT "home_page_hero_poster_id_media_id_fk" FOREIGN KEY ("hero_poster_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_page" ADD CONSTRAINT "home_page_hero_video_id_media_id_fk" FOREIGN KEY ("hero_video_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_page" ADD CONSTRAINT "home_page_about_image_id_media_id_fk" FOREIGN KEY ("about_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_page_locales" ADD CONSTRAINT "home_page_locales_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_page_locales" ADD CONSTRAINT "home_page_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_page_v_version_principles" ADD CONSTRAINT "_home_page_v_version_principles_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_page_v_version_principles_locales" ADD CONSTRAINT "_home_page_v_version_principles_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_page_v_version_principles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_page_v" ADD CONSTRAINT "_home_page_v_version_hero_poster_id_media_id_fk" FOREIGN KEY ("version_hero_poster_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_page_v" ADD CONSTRAINT "_home_page_v_version_hero_video_id_media_id_fk" FOREIGN KEY ("version_hero_video_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_page_v" ADD CONSTRAINT "_home_page_v_version_about_image_id_media_id_fk" FOREIGN KEY ("version_about_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_page_v_locales" ADD CONSTRAINT "_home_page_v_locales_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_page_v_locales" ADD CONSTRAINT "_home_page_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_page_standards" ADD CONSTRAINT "about_page_standards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_page_standards_locales" ADD CONSTRAINT "about_page_standards_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about_page_standards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_page" ADD CONSTRAINT "about_page_founder_id_specialists_id_fk" FOREIGN KEY ("founder_id") REFERENCES "public"."specialists"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "about_page" ADD CONSTRAINT "about_page_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "about_page_locales" ADD CONSTRAINT "about_page_locales_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "about_page_locales" ADD CONSTRAINT "about_page_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_about_page_v_version_standards" ADD CONSTRAINT "_about_page_v_version_standards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_about_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_about_page_v_version_standards_locales" ADD CONSTRAINT "_about_page_v_version_standards_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_about_page_v_version_standards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_about_page_v" ADD CONSTRAINT "_about_page_v_version_founder_id_specialists_id_fk" FOREIGN KEY ("version_founder_id") REFERENCES "public"."specialists"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_about_page_v" ADD CONSTRAINT "_about_page_v_version_image_id_media_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_about_page_v_locales" ADD CONSTRAINT "_about_page_v_locales_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_about_page_v_locales" ADD CONSTRAINT "_about_page_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_about_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "corporate_page_offers" ADD CONSTRAINT "corporate_page_offers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."corporate_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "corporate_page_offers_locales" ADD CONSTRAINT "corporate_page_offers_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."corporate_page_offers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "corporate_page" ADD CONSTRAINT "corporate_page_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "corporate_page_locales" ADD CONSTRAINT "corporate_page_locales_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "corporate_page_locales" ADD CONSTRAINT "corporate_page_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."corporate_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_corporate_page_v_version_offers" ADD CONSTRAINT "_corporate_page_v_version_offers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_corporate_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_corporate_page_v_version_offers_locales" ADD CONSTRAINT "_corporate_page_v_version_offers_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_corporate_page_v_version_offers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_corporate_page_v" ADD CONSTRAINT "_corporate_page_v_version_image_id_media_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_corporate_page_v_locales" ADD CONSTRAINT "_corporate_page_v_locales_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_corporate_page_v_locales" ADD CONSTRAINT "_corporate_page_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_corporate_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "herbaura_page" ADD CONSTRAINT "herbaura_page_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "herbaura_page_locales" ADD CONSTRAINT "herbaura_page_locales_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "herbaura_page_locales" ADD CONSTRAINT "herbaura_page_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."herbaura_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_herbaura_page_v" ADD CONSTRAINT "_herbaura_page_v_version_image_id_media_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_herbaura_page_v_locales" ADD CONSTRAINT "_herbaura_page_v_locales_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_herbaura_page_v_locales" ADD CONSTRAINT "_herbaura_page_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_herbaura_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "gift_card_settings_methods" ADD CONSTRAINT "gift_card_settings_methods_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."gift_card_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "gift_card_settings" ADD CONSTRAINT "gift_card_settings_card_design_id_media_id_fk" FOREIGN KEY ("card_design_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "gift_card_settings_locales" ADD CONSTRAINT "gift_card_settings_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."gift_card_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "notification_settings_order_recipients" ADD CONSTRAINT "notification_settings_order_recipients_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."notification_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "notification_settings_enquiry_recipients" ADD CONSTRAINT "notification_settings_enquiry_recipients_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."notification_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "notification_settings_corporate_recipients" ADD CONSTRAINT "notification_settings_corporate_recipients_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."notification_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "notification_settings_privacy_recipients" ADD CONSTRAINT "notification_settings_privacy_recipients_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."notification_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "notification_settings_alert_recipients" ADD CONSTRAINT "notification_settings_alert_recipients_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."notification_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "notification_settings_locales" ADD CONSTRAINT "notification_settings_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."notification_settings"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "procedures_experience_order_idx" ON "procedures_experience" USING btree ("order");
  CREATE INDEX "procedures_experience_parent_idx" ON "procedures_experience" USING btree ("parent_id");
  CREATE INDEX "procedures_options_order_idx" ON "procedures_options" USING btree ("_order");
  CREATE INDEX "procedures_options_parent_id_idx" ON "procedures_options" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "procedures_options_locales_locale_parent_id_unique" ON "procedures_options_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "procedures_options_locales_parent_id_idx" ON "procedures_options_locales" USING btree ("_parent_id");
  CREATE INDEX "procedures_category_idx" ON "procedures" USING btree ("category_id");
  CREATE INDEX "procedures_hero_image_idx" ON "procedures" USING btree ("hero_image_id");
  CREATE INDEX "procedures_updated_at_idx" ON "procedures" USING btree ("updated_at");
  CREATE INDEX "procedures_created_at_idx" ON "procedures" USING btree ("created_at");
  CREATE INDEX "procedures__status_idx" ON "procedures" USING btree ("_status");
  CREATE INDEX "procedures_slug_idx" ON "procedures_locales" USING btree ("slug","_locale");
  CREATE INDEX "procedures_meta_meta_image_idx" ON "procedures_locales" USING btree ("meta_image_id","_locale");
  CREATE UNIQUE INDEX "procedures_locales_locale_parent_id_unique" ON "procedures_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "procedures_locales_parent_id_idx" ON "procedures_locales" USING btree ("_parent_id");
  CREATE INDEX "procedures_rels_order_idx" ON "procedures_rels" USING btree ("order");
  CREATE INDEX "procedures_rels_parent_idx" ON "procedures_rels" USING btree ("parent_id");
  CREATE INDEX "procedures_rels_path_idx" ON "procedures_rels" USING btree ("path");
  CREATE INDEX "procedures_rels_media_id_idx" ON "procedures_rels" USING btree ("media_id");
  CREATE INDEX "procedures_rels_specialists_id_idx" ON "procedures_rels" USING btree ("specialists_id");
  CREATE INDEX "procedures_rels_procedures_id_idx" ON "procedures_rels" USING btree ("procedures_id");
  CREATE INDEX "procedures_rels_faqs_id_idx" ON "procedures_rels" USING btree ("faqs_id");
  CREATE INDEX "_procedures_v_version_experience_order_idx" ON "_procedures_v_version_experience" USING btree ("order");
  CREATE INDEX "_procedures_v_version_experience_parent_idx" ON "_procedures_v_version_experience" USING btree ("parent_id");
  CREATE INDEX "_procedures_v_version_options_order_idx" ON "_procedures_v_version_options" USING btree ("_order");
  CREATE INDEX "_procedures_v_version_options_parent_id_idx" ON "_procedures_v_version_options" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_procedures_v_version_options_locales_locale_parent_id_uniqu" ON "_procedures_v_version_options_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_procedures_v_version_options_locales_parent_id_idx" ON "_procedures_v_version_options_locales" USING btree ("_parent_id");
  CREATE INDEX "_procedures_v_parent_idx" ON "_procedures_v" USING btree ("parent_id");
  CREATE INDEX "_procedures_v_version_version_category_idx" ON "_procedures_v" USING btree ("version_category_id");
  CREATE INDEX "_procedures_v_version_version_hero_image_idx" ON "_procedures_v" USING btree ("version_hero_image_id");
  CREATE INDEX "_procedures_v_version_version_updated_at_idx" ON "_procedures_v" USING btree ("version_updated_at");
  CREATE INDEX "_procedures_v_version_version_created_at_idx" ON "_procedures_v" USING btree ("version_created_at");
  CREATE INDEX "_procedures_v_version_version__status_idx" ON "_procedures_v" USING btree ("version__status");
  CREATE INDEX "_procedures_v_created_at_idx" ON "_procedures_v" USING btree ("created_at");
  CREATE INDEX "_procedures_v_updated_at_idx" ON "_procedures_v" USING btree ("updated_at");
  CREATE INDEX "_procedures_v_snapshot_idx" ON "_procedures_v" USING btree ("snapshot");
  CREATE INDEX "_procedures_v_published_locale_idx" ON "_procedures_v" USING btree ("published_locale");
  CREATE INDEX "_procedures_v_latest_idx" ON "_procedures_v" USING btree ("latest");
  CREATE INDEX "_procedures_v_version_version_slug_idx" ON "_procedures_v_locales" USING btree ("version_slug","_locale");
  CREATE INDEX "_procedures_v_version_meta_version_meta_image_idx" ON "_procedures_v_locales" USING btree ("version_meta_image_id","_locale");
  CREATE UNIQUE INDEX "_procedures_v_locales_locale_parent_id_unique" ON "_procedures_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_procedures_v_locales_parent_id_idx" ON "_procedures_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_procedures_v_rels_order_idx" ON "_procedures_v_rels" USING btree ("order");
  CREATE INDEX "_procedures_v_rels_parent_idx" ON "_procedures_v_rels" USING btree ("parent_id");
  CREATE INDEX "_procedures_v_rels_path_idx" ON "_procedures_v_rels" USING btree ("path");
  CREATE INDEX "_procedures_v_rels_media_id_idx" ON "_procedures_v_rels" USING btree ("media_id");
  CREATE INDEX "_procedures_v_rels_specialists_id_idx" ON "_procedures_v_rels" USING btree ("specialists_id");
  CREATE INDEX "_procedures_v_rels_procedures_id_idx" ON "_procedures_v_rels" USING btree ("procedures_id");
  CREATE INDEX "_procedures_v_rels_faqs_id_idx" ON "_procedures_v_rels" USING btree ("faqs_id");
  CREATE INDEX "procedure_categories_updated_at_idx" ON "procedure_categories" USING btree ("updated_at");
  CREATE INDEX "procedure_categories_created_at_idx" ON "procedure_categories" USING btree ("created_at");
  CREATE INDEX "procedure_categories_slug_idx" ON "procedure_categories_locales" USING btree ("slug","_locale");
  CREATE UNIQUE INDEX "procedure_categories_locales_locale_parent_id_unique" ON "procedure_categories_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "procedure_categories_locales_parent_id_idx" ON "procedure_categories_locales" USING btree ("_parent_id");
  CREATE INDEX "programs_itinerary_order_idx" ON "programs_itinerary" USING btree ("_order");
  CREATE INDEX "programs_itinerary_parent_id_idx" ON "programs_itinerary" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "programs_itinerary_locales_locale_parent_id_unique" ON "programs_itinerary_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "programs_itinerary_locales_parent_id_idx" ON "programs_itinerary_locales" USING btree ("_parent_id");
  CREATE INDEX "programs_inclusions_order_idx" ON "programs_inclusions" USING btree ("_order");
  CREATE INDEX "programs_inclusions_parent_id_idx" ON "programs_inclusions" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "programs_inclusions_locales_locale_parent_id_unique" ON "programs_inclusions_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "programs_inclusions_locales_parent_id_idx" ON "programs_inclusions_locales" USING btree ("_parent_id");
  CREATE INDEX "programs_exclusions_order_idx" ON "programs_exclusions" USING btree ("_order");
  CREATE INDEX "programs_exclusions_parent_id_idx" ON "programs_exclusions" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "programs_exclusions_locales_locale_parent_id_unique" ON "programs_exclusions_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "programs_exclusions_locales_parent_id_idx" ON "programs_exclusions_locales" USING btree ("_parent_id");
  CREATE INDEX "programs_hero_image_idx" ON "programs" USING btree ("hero_image_id");
  CREATE INDEX "programs_hero_video_idx" ON "programs" USING btree ("hero_video_id");
  CREATE INDEX "programs_updated_at_idx" ON "programs" USING btree ("updated_at");
  CREATE INDEX "programs_created_at_idx" ON "programs" USING btree ("created_at");
  CREATE INDEX "programs__status_idx" ON "programs" USING btree ("_status");
  CREATE INDEX "programs_slug_idx" ON "programs_locales" USING btree ("slug","_locale");
  CREATE INDEX "programs_meta_meta_image_idx" ON "programs_locales" USING btree ("meta_image_id","_locale");
  CREATE UNIQUE INDEX "programs_locales_locale_parent_id_unique" ON "programs_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "programs_locales_parent_id_idx" ON "programs_locales" USING btree ("_parent_id");
  CREATE INDEX "programs_rels_order_idx" ON "programs_rels" USING btree ("order");
  CREATE INDEX "programs_rels_parent_idx" ON "programs_rels" USING btree ("parent_id");
  CREATE INDEX "programs_rels_path_idx" ON "programs_rels" USING btree ("path");
  CREATE INDEX "programs_rels_procedures_id_idx" ON "programs_rels" USING btree ("procedures_id");
  CREATE INDEX "programs_rels_specialists_id_idx" ON "programs_rels" USING btree ("specialists_id");
  CREATE INDEX "programs_rels_faqs_id_idx" ON "programs_rels" USING btree ("faqs_id");
  CREATE INDEX "_programs_v_version_itinerary_order_idx" ON "_programs_v_version_itinerary" USING btree ("_order");
  CREATE INDEX "_programs_v_version_itinerary_parent_id_idx" ON "_programs_v_version_itinerary" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_programs_v_version_itinerary_locales_locale_parent_id_uniqu" ON "_programs_v_version_itinerary_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_programs_v_version_itinerary_locales_parent_id_idx" ON "_programs_v_version_itinerary_locales" USING btree ("_parent_id");
  CREATE INDEX "_programs_v_version_inclusions_order_idx" ON "_programs_v_version_inclusions" USING btree ("_order");
  CREATE INDEX "_programs_v_version_inclusions_parent_id_idx" ON "_programs_v_version_inclusions" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_programs_v_version_inclusions_locales_locale_parent_id_uniq" ON "_programs_v_version_inclusions_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_programs_v_version_inclusions_locales_parent_id_idx" ON "_programs_v_version_inclusions_locales" USING btree ("_parent_id");
  CREATE INDEX "_programs_v_version_exclusions_order_idx" ON "_programs_v_version_exclusions" USING btree ("_order");
  CREATE INDEX "_programs_v_version_exclusions_parent_id_idx" ON "_programs_v_version_exclusions" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_programs_v_version_exclusions_locales_locale_parent_id_uniq" ON "_programs_v_version_exclusions_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_programs_v_version_exclusions_locales_parent_id_idx" ON "_programs_v_version_exclusions_locales" USING btree ("_parent_id");
  CREATE INDEX "_programs_v_parent_idx" ON "_programs_v" USING btree ("parent_id");
  CREATE INDEX "_programs_v_version_version_hero_image_idx" ON "_programs_v" USING btree ("version_hero_image_id");
  CREATE INDEX "_programs_v_version_version_hero_video_idx" ON "_programs_v" USING btree ("version_hero_video_id");
  CREATE INDEX "_programs_v_version_version_updated_at_idx" ON "_programs_v" USING btree ("version_updated_at");
  CREATE INDEX "_programs_v_version_version_created_at_idx" ON "_programs_v" USING btree ("version_created_at");
  CREATE INDEX "_programs_v_version_version__status_idx" ON "_programs_v" USING btree ("version__status");
  CREATE INDEX "_programs_v_created_at_idx" ON "_programs_v" USING btree ("created_at");
  CREATE INDEX "_programs_v_updated_at_idx" ON "_programs_v" USING btree ("updated_at");
  CREATE INDEX "_programs_v_snapshot_idx" ON "_programs_v" USING btree ("snapshot");
  CREATE INDEX "_programs_v_published_locale_idx" ON "_programs_v" USING btree ("published_locale");
  CREATE INDEX "_programs_v_latest_idx" ON "_programs_v" USING btree ("latest");
  CREATE INDEX "_programs_v_version_version_slug_idx" ON "_programs_v_locales" USING btree ("version_slug","_locale");
  CREATE INDEX "_programs_v_version_meta_version_meta_image_idx" ON "_programs_v_locales" USING btree ("version_meta_image_id","_locale");
  CREATE UNIQUE INDEX "_programs_v_locales_locale_parent_id_unique" ON "_programs_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_programs_v_locales_parent_id_idx" ON "_programs_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_programs_v_rels_order_idx" ON "_programs_v_rels" USING btree ("order");
  CREATE INDEX "_programs_v_rels_parent_idx" ON "_programs_v_rels" USING btree ("parent_id");
  CREATE INDEX "_programs_v_rels_path_idx" ON "_programs_v_rels" USING btree ("path");
  CREATE INDEX "_programs_v_rels_procedures_id_idx" ON "_programs_v_rels" USING btree ("procedures_id");
  CREATE INDEX "_programs_v_rels_specialists_id_idx" ON "_programs_v_rels" USING btree ("specialists_id");
  CREATE INDEX "_programs_v_rels_faqs_id_idx" ON "_programs_v_rels" USING btree ("faqs_id");
  CREATE INDEX "specialists_credentials_order_idx" ON "specialists_credentials" USING btree ("_order");
  CREATE INDEX "specialists_credentials_parent_id_idx" ON "specialists_credentials" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "specialists_credentials_locales_locale_parent_id_unique" ON "specialists_credentials_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "specialists_credentials_locales_parent_id_idx" ON "specialists_credentials_locales" USING btree ("_parent_id");
  CREATE INDEX "specialists_photo_idx" ON "specialists" USING btree ("photo_id");
  CREATE INDEX "specialists_updated_at_idx" ON "specialists" USING btree ("updated_at");
  CREATE INDEX "specialists_created_at_idx" ON "specialists" USING btree ("created_at");
  CREATE INDEX "specialists__status_idx" ON "specialists" USING btree ("_status");
  CREATE INDEX "specialists_slug_idx" ON "specialists_locales" USING btree ("slug","_locale");
  CREATE INDEX "specialists_meta_meta_image_idx" ON "specialists_locales" USING btree ("meta_image_id","_locale");
  CREATE UNIQUE INDEX "specialists_locales_locale_parent_id_unique" ON "specialists_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "specialists_locales_parent_id_idx" ON "specialists_locales" USING btree ("_parent_id");
  CREATE INDEX "_specialists_v_version_credentials_order_idx" ON "_specialists_v_version_credentials" USING btree ("_order");
  CREATE INDEX "_specialists_v_version_credentials_parent_id_idx" ON "_specialists_v_version_credentials" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_specialists_v_version_credentials_locales_locale_parent_id_" ON "_specialists_v_version_credentials_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_specialists_v_version_credentials_locales_parent_id_idx" ON "_specialists_v_version_credentials_locales" USING btree ("_parent_id");
  CREATE INDEX "_specialists_v_parent_idx" ON "_specialists_v" USING btree ("parent_id");
  CREATE INDEX "_specialists_v_version_version_photo_idx" ON "_specialists_v" USING btree ("version_photo_id");
  CREATE INDEX "_specialists_v_version_version_updated_at_idx" ON "_specialists_v" USING btree ("version_updated_at");
  CREATE INDEX "_specialists_v_version_version_created_at_idx" ON "_specialists_v" USING btree ("version_created_at");
  CREATE INDEX "_specialists_v_version_version__status_idx" ON "_specialists_v" USING btree ("version__status");
  CREATE INDEX "_specialists_v_created_at_idx" ON "_specialists_v" USING btree ("created_at");
  CREATE INDEX "_specialists_v_updated_at_idx" ON "_specialists_v" USING btree ("updated_at");
  CREATE INDEX "_specialists_v_snapshot_idx" ON "_specialists_v" USING btree ("snapshot");
  CREATE INDEX "_specialists_v_published_locale_idx" ON "_specialists_v" USING btree ("published_locale");
  CREATE INDEX "_specialists_v_latest_idx" ON "_specialists_v" USING btree ("latest");
  CREATE INDEX "_specialists_v_version_version_slug_idx" ON "_specialists_v_locales" USING btree ("version_slug","_locale");
  CREATE INDEX "_specialists_v_version_meta_version_meta_image_idx" ON "_specialists_v_locales" USING btree ("version_meta_image_id","_locale");
  CREATE UNIQUE INDEX "_specialists_v_locales_locale_parent_id_unique" ON "_specialists_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_specialists_v_locales_parent_id_idx" ON "_specialists_v_locales" USING btree ("_parent_id");
  CREATE INDEX "articles_tags_order_idx" ON "articles_tags" USING btree ("_order");
  CREATE INDEX "articles_tags_parent_id_idx" ON "articles_tags" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "articles_tags_locales_locale_parent_id_unique" ON "articles_tags_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "articles_tags_locales_parent_id_idx" ON "articles_tags_locales" USING btree ("_parent_id");
  CREATE INDEX "articles_references_order_idx" ON "articles_references" USING btree ("_order");
  CREATE INDEX "articles_references_parent_id_idx" ON "articles_references" USING btree ("_parent_id");
  CREATE INDEX "articles_hero_image_idx" ON "articles" USING btree ("hero_image_id");
  CREATE INDEX "articles_category_idx" ON "articles" USING btree ("category_id");
  CREATE INDEX "articles_author_idx" ON "articles" USING btree ("author_id");
  CREATE INDEX "articles_reviewer_idx" ON "articles" USING btree ("reviewer_id");
  CREATE INDEX "articles_updated_at_idx" ON "articles" USING btree ("updated_at");
  CREATE INDEX "articles_created_at_idx" ON "articles" USING btree ("created_at");
  CREATE INDEX "articles__status_idx" ON "articles" USING btree ("_status");
  CREATE INDEX "articles_slug_idx" ON "articles_locales" USING btree ("slug","_locale");
  CREATE INDEX "articles_meta_meta_image_idx" ON "articles_locales" USING btree ("meta_image_id","_locale");
  CREATE UNIQUE INDEX "articles_locales_locale_parent_id_unique" ON "articles_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "articles_locales_parent_id_idx" ON "articles_locales" USING btree ("_parent_id");
  CREATE INDEX "articles_rels_order_idx" ON "articles_rels" USING btree ("order");
  CREATE INDEX "articles_rels_parent_idx" ON "articles_rels" USING btree ("parent_id");
  CREATE INDEX "articles_rels_path_idx" ON "articles_rels" USING btree ("path");
  CREATE INDEX "articles_rels_procedures_id_idx" ON "articles_rels" USING btree ("procedures_id");
  CREATE INDEX "articles_rels_programs_id_idx" ON "articles_rels" USING btree ("programs_id");
  CREATE INDEX "_articles_v_version_tags_order_idx" ON "_articles_v_version_tags" USING btree ("_order");
  CREATE INDEX "_articles_v_version_tags_parent_id_idx" ON "_articles_v_version_tags" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_articles_v_version_tags_locales_locale_parent_id_unique" ON "_articles_v_version_tags_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_articles_v_version_tags_locales_parent_id_idx" ON "_articles_v_version_tags_locales" USING btree ("_parent_id");
  CREATE INDEX "_articles_v_version_references_order_idx" ON "_articles_v_version_references" USING btree ("_order");
  CREATE INDEX "_articles_v_version_references_parent_id_idx" ON "_articles_v_version_references" USING btree ("_parent_id");
  CREATE INDEX "_articles_v_parent_idx" ON "_articles_v" USING btree ("parent_id");
  CREATE INDEX "_articles_v_version_version_hero_image_idx" ON "_articles_v" USING btree ("version_hero_image_id");
  CREATE INDEX "_articles_v_version_version_category_idx" ON "_articles_v" USING btree ("version_category_id");
  CREATE INDEX "_articles_v_version_version_author_idx" ON "_articles_v" USING btree ("version_author_id");
  CREATE INDEX "_articles_v_version_version_reviewer_idx" ON "_articles_v" USING btree ("version_reviewer_id");
  CREATE INDEX "_articles_v_version_version_updated_at_idx" ON "_articles_v" USING btree ("version_updated_at");
  CREATE INDEX "_articles_v_version_version_created_at_idx" ON "_articles_v" USING btree ("version_created_at");
  CREATE INDEX "_articles_v_version_version__status_idx" ON "_articles_v" USING btree ("version__status");
  CREATE INDEX "_articles_v_created_at_idx" ON "_articles_v" USING btree ("created_at");
  CREATE INDEX "_articles_v_updated_at_idx" ON "_articles_v" USING btree ("updated_at");
  CREATE INDEX "_articles_v_snapshot_idx" ON "_articles_v" USING btree ("snapshot");
  CREATE INDEX "_articles_v_published_locale_idx" ON "_articles_v" USING btree ("published_locale");
  CREATE INDEX "_articles_v_latest_idx" ON "_articles_v" USING btree ("latest");
  CREATE INDEX "_articles_v_version_version_slug_idx" ON "_articles_v_locales" USING btree ("version_slug","_locale");
  CREATE INDEX "_articles_v_version_meta_version_meta_image_idx" ON "_articles_v_locales" USING btree ("version_meta_image_id","_locale");
  CREATE UNIQUE INDEX "_articles_v_locales_locale_parent_id_unique" ON "_articles_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_articles_v_locales_parent_id_idx" ON "_articles_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_articles_v_rels_order_idx" ON "_articles_v_rels" USING btree ("order");
  CREATE INDEX "_articles_v_rels_parent_idx" ON "_articles_v_rels" USING btree ("parent_id");
  CREATE INDEX "_articles_v_rels_path_idx" ON "_articles_v_rels" USING btree ("path");
  CREATE INDEX "_articles_v_rels_procedures_id_idx" ON "_articles_v_rels" USING btree ("procedures_id");
  CREATE INDEX "_articles_v_rels_programs_id_idx" ON "_articles_v_rels" USING btree ("programs_id");
  CREATE INDEX "journal_categories_updated_at_idx" ON "journal_categories" USING btree ("updated_at");
  CREATE INDEX "journal_categories_created_at_idx" ON "journal_categories" USING btree ("created_at");
  CREATE INDEX "journal_categories_slug_idx" ON "journal_categories_locales" USING btree ("slug","_locale");
  CREATE UNIQUE INDEX "journal_categories_locales_locale_parent_id_unique" ON "journal_categories_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "journal_categories_locales_parent_id_idx" ON "journal_categories_locales" USING btree ("_parent_id");
  CREATE INDEX "faqs_updated_at_idx" ON "faqs" USING btree ("updated_at");
  CREATE INDEX "faqs_created_at_idx" ON "faqs" USING btree ("created_at");
  CREATE INDEX "faqs__status_idx" ON "faqs" USING btree ("_status");
  CREATE UNIQUE INDEX "faqs_locales_locale_parent_id_unique" ON "faqs_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "faqs_locales_parent_id_idx" ON "faqs_locales" USING btree ("_parent_id");
  CREATE INDEX "_faqs_v_parent_idx" ON "_faqs_v" USING btree ("parent_id");
  CREATE INDEX "_faqs_v_version_version_updated_at_idx" ON "_faqs_v" USING btree ("version_updated_at");
  CREATE INDEX "_faqs_v_version_version_created_at_idx" ON "_faqs_v" USING btree ("version_created_at");
  CREATE INDEX "_faqs_v_version_version__status_idx" ON "_faqs_v" USING btree ("version__status");
  CREATE INDEX "_faqs_v_created_at_idx" ON "_faqs_v" USING btree ("created_at");
  CREATE INDEX "_faqs_v_updated_at_idx" ON "_faqs_v" USING btree ("updated_at");
  CREATE INDEX "_faqs_v_snapshot_idx" ON "_faqs_v" USING btree ("snapshot");
  CREATE INDEX "_faqs_v_published_locale_idx" ON "_faqs_v" USING btree ("published_locale");
  CREATE INDEX "_faqs_v_latest_idx" ON "_faqs_v" USING btree ("latest");
  CREATE UNIQUE INDEX "_faqs_v_locales_locale_parent_id_unique" ON "_faqs_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_faqs_v_locales_parent_id_idx" ON "_faqs_v_locales" USING btree ("_parent_id");
  CREATE INDEX "testimonials_procedure_idx" ON "testimonials" USING btree ("procedure_id");
  CREATE INDEX "testimonials_photo_idx" ON "testimonials" USING btree ("photo_id");
  CREATE INDEX "testimonials_updated_at_idx" ON "testimonials" USING btree ("updated_at");
  CREATE INDEX "testimonials_created_at_idx" ON "testimonials" USING btree ("created_at");
  CREATE UNIQUE INDEX "testimonials_locales_locale_parent_id_unique" ON "testimonials_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "testimonials_locales_parent_id_idx" ON "testimonials_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "legal_pages_kind_idx" ON "legal_pages" USING btree ("kind");
  CREATE INDEX "legal_pages_updated_at_idx" ON "legal_pages" USING btree ("updated_at");
  CREATE INDEX "legal_pages_created_at_idx" ON "legal_pages" USING btree ("created_at");
  CREATE INDEX "legal_pages__status_idx" ON "legal_pages" USING btree ("_status");
  CREATE INDEX "legal_pages_slug_idx" ON "legal_pages_locales" USING btree ("slug","_locale");
  CREATE INDEX "legal_pages_meta_meta_image_idx" ON "legal_pages_locales" USING btree ("meta_image_id","_locale");
  CREATE UNIQUE INDEX "legal_pages_locales_locale_parent_id_unique" ON "legal_pages_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "legal_pages_locales_parent_id_idx" ON "legal_pages_locales" USING btree ("_parent_id");
  CREATE INDEX "_legal_pages_v_parent_idx" ON "_legal_pages_v" USING btree ("parent_id");
  CREATE INDEX "_legal_pages_v_version_version_kind_idx" ON "_legal_pages_v" USING btree ("version_kind");
  CREATE INDEX "_legal_pages_v_version_version_updated_at_idx" ON "_legal_pages_v" USING btree ("version_updated_at");
  CREATE INDEX "_legal_pages_v_version_version_created_at_idx" ON "_legal_pages_v" USING btree ("version_created_at");
  CREATE INDEX "_legal_pages_v_version_version__status_idx" ON "_legal_pages_v" USING btree ("version__status");
  CREATE INDEX "_legal_pages_v_created_at_idx" ON "_legal_pages_v" USING btree ("created_at");
  CREATE INDEX "_legal_pages_v_updated_at_idx" ON "_legal_pages_v" USING btree ("updated_at");
  CREATE INDEX "_legal_pages_v_snapshot_idx" ON "_legal_pages_v" USING btree ("snapshot");
  CREATE INDEX "_legal_pages_v_published_locale_idx" ON "_legal_pages_v" USING btree ("published_locale");
  CREATE INDEX "_legal_pages_v_latest_idx" ON "_legal_pages_v" USING btree ("latest");
  CREATE INDEX "_legal_pages_v_version_version_slug_idx" ON "_legal_pages_v_locales" USING btree ("version_slug","_locale");
  CREATE INDEX "_legal_pages_v_version_meta_version_meta_image_idx" ON "_legal_pages_v_locales" USING btree ("version_meta_image_id","_locale");
  CREATE UNIQUE INDEX "_legal_pages_v_locales_locale_parent_id_unique" ON "_legal_pages_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_legal_pages_v_locales_parent_id_idx" ON "_legal_pages_v_locales" USING btree ("_parent_id");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE INDEX "media_sizes_thumb_sizes_thumb_filename_idx" ON "media" USING btree ("sizes_thumb_filename");
  CREATE INDEX "media_sizes_card_sizes_card_filename_idx" ON "media" USING btree ("sizes_card_filename");
  CREATE INDEX "media_sizes_wide_sizes_wide_filename_idx" ON "media" USING btree ("sizes_wide_filename");
  CREATE INDEX "media_sizes_hero_sizes_hero_filename_idx" ON "media" USING btree ("sizes_hero_filename");
  CREATE UNIQUE INDEX "media_locales_locale_parent_id_unique" ON "media_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "media_locales_parent_id_idx" ON "media_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "gift_denominations_amount_minor_idx" ON "gift_denominations" USING btree ("amount_minor");
  CREATE INDEX "gift_denominations_updated_at_idx" ON "gift_denominations" USING btree ("updated_at");
  CREATE INDEX "gift_denominations_created_at_idx" ON "gift_denominations" USING btree ("created_at");
  CREATE UNIQUE INDEX "gift_denominations_locales_locale_parent_id_unique" ON "gift_denominations_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "gift_denominations_locales_parent_id_idx" ON "gift_denominations_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "orders_reference_idx" ON "orders" USING btree ("reference");
  CREATE INDEX "orders_invoice_number_idx" ON "orders" USING btree ("invoice_number");
  CREATE INDEX "orders_payment_status_idx" ON "orders" USING btree ("payment_status");
  CREATE INDEX "orders_fulfilment_status_idx" ON "orders" USING btree ("fulfilment_status");
  CREATE INDEX "orders_purchaser_email_idx" ON "orders" USING btree ("purchaser_email");
  CREATE UNIQUE INDEX "orders_idempotency_key_idx" ON "orders" USING btree ("idempotency_key");
  CREATE INDEX "orders_access_token_hash_idx" ON "orders" USING btree ("access_token_hash");
  CREATE INDEX "orders_updated_at_idx" ON "orders" USING btree ("updated_at");
  CREATE INDEX "orders_created_at_idx" ON "orders" USING btree ("created_at");
  CREATE UNIQUE INDEX "invoices_number_idx" ON "invoices" USING btree ("number");
  CREATE UNIQUE INDEX "invoices_order_idx" ON "invoices" USING btree ("order_id");
  CREATE INDEX "invoices_updated_at_idx" ON "invoices" USING btree ("updated_at");
  CREATE INDEX "invoices_created_at_idx" ON "invoices" USING btree ("created_at");
  CREATE INDEX "payment_attempts_order_idx" ON "payment_attempts" USING btree ("order_id");
  CREATE UNIQUE INDEX "payment_attempts_provider_order_id_idx" ON "payment_attempts" USING btree ("provider_order_id");
  CREATE INDEX "payment_attempts_updated_at_idx" ON "payment_attempts" USING btree ("updated_at");
  CREATE INDEX "payment_attempts_created_at_idx" ON "payment_attempts" USING btree ("created_at");
  CREATE UNIQUE INDEX "payment_events_dedupe_key_idx" ON "payment_events" USING btree ("dedupe_key");
  CREATE INDEX "payment_events_provider_order_id_idx" ON "payment_events" USING btree ("provider_order_id");
  CREATE INDEX "payment_events_order_idx" ON "payment_events" USING btree ("order_id");
  CREATE INDEX "payment_events_updated_at_idx" ON "payment_events" USING btree ("updated_at");
  CREATE INDEX "payment_events_created_at_idx" ON "payment_events" USING btree ("created_at");
  CREATE INDEX "enquiries_notes_order_idx" ON "enquiries_notes" USING btree ("_order");
  CREATE INDEX "enquiries_notes_parent_id_idx" ON "enquiries_notes" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "enquiries_reference_idx" ON "enquiries" USING btree ("reference");
  CREATE INDEX "enquiries_kind_idx" ON "enquiries" USING btree ("kind");
  CREATE INDEX "enquiries_status_idx" ON "enquiries" USING btree ("status");
  CREATE INDEX "enquiries_assignee_idx" ON "enquiries" USING btree ("assignee_id");
  CREATE INDEX "enquiries_procedure_idx" ON "enquiries" USING btree ("procedure_id");
  CREATE INDEX "enquiries_program_idx" ON "enquiries" USING btree ("program_id");
  CREATE INDEX "enquiries_updated_at_idx" ON "enquiries" USING btree ("updated_at");
  CREATE INDEX "enquiries_created_at_idx" ON "enquiries" USING btree ("created_at");
  CREATE UNIQUE INDEX "newsletter_subscribers_email_idx" ON "newsletter_subscribers" USING btree ("email");
  CREATE INDEX "newsletter_subscribers_status_idx" ON "newsletter_subscribers" USING btree ("status");
  CREATE INDEX "newsletter_subscribers_confirm_token_hash_idx" ON "newsletter_subscribers" USING btree ("confirm_token_hash");
  CREATE INDEX "newsletter_subscribers_unsubscribe_token_hash_idx" ON "newsletter_subscribers" USING btree ("unsubscribe_token_hash");
  CREATE INDEX "newsletter_subscribers_updated_at_idx" ON "newsletter_subscribers" USING btree ("updated_at");
  CREATE INDEX "newsletter_subscribers_created_at_idx" ON "newsletter_subscribers" USING btree ("created_at");
  CREATE INDEX "notifications_template_idx" ON "notifications" USING btree ("template");
  CREATE INDEX "notifications_status_idx" ON "notifications" USING btree ("status");
  CREATE INDEX "notifications_order_idx" ON "notifications" USING btree ("order_id");
  CREATE INDEX "notifications_enquiry_idx" ON "notifications" USING btree ("enquiry_id");
  CREATE UNIQUE INDEX "notifications_dedupe_key_idx" ON "notifications" USING btree ("dedupe_key");
  CREATE INDEX "notifications_attach_invoice_idx" ON "notifications" USING btree ("attach_invoice_id");
  CREATE INDEX "notifications_updated_at_idx" ON "notifications" USING btree ("updated_at");
  CREATE INDEX "notifications_created_at_idx" ON "notifications" USING btree ("created_at");
  CREATE INDEX "consent_records_consent_id_idx" ON "consent_records" USING btree ("consent_id");
  CREATE INDEX "consent_records_updated_at_idx" ON "consent_records" USING btree ("updated_at");
  CREATE INDEX "consent_records_created_at_idx" ON "consent_records" USING btree ("created_at");
  CREATE UNIQUE INDEX "data_requests_reference_idx" ON "data_requests" USING btree ("reference");
  CREATE INDEX "data_requests_updated_at_idx" ON "data_requests" USING btree ("updated_at");
  CREATE INDEX "data_requests_created_at_idx" ON "data_requests" USING btree ("created_at");
  CREATE UNIQUE INDEX "redirects_from_idx" ON "redirects" USING btree ("from");
  CREATE INDEX "redirects_updated_at_idx" ON "redirects" USING btree ("updated_at");
  CREATE INDEX "redirects_created_at_idx" ON "redirects" USING btree ("created_at");
  CREATE INDEX "users_roles_order_idx" ON "users_roles" USING btree ("order");
  CREATE INDEX "users_roles_parent_idx" ON "users_roles" USING btree ("parent_id");
  CREATE INDEX "users_sessions_order_idx" ON "users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE INDEX "audit_events_action_idx" ON "audit_events" USING btree ("action");
  CREATE INDEX "audit_events_entity_idx" ON "audit_events" USING btree ("entity");
  CREATE INDEX "audit_events_entity_id_idx" ON "audit_events" USING btree ("entity_id");
  CREATE INDEX "audit_events_updated_at_idx" ON "audit_events" USING btree ("updated_at");
  CREATE INDEX "audit_events_created_at_idx" ON "audit_events" USING btree ("created_at");
  CREATE UNIQUE INDEX "counters_key_idx" ON "counters" USING btree ("key");
  CREATE INDEX "counters_updated_at_idx" ON "counters" USING btree ("updated_at");
  CREATE INDEX "counters_created_at_idx" ON "counters" USING btree ("created_at");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_jobs_log_order_idx" ON "payload_jobs_log" USING btree ("_order");
  CREATE INDEX "payload_jobs_log_parent_id_idx" ON "payload_jobs_log" USING btree ("_parent_id");
  CREATE INDEX "payload_jobs_completed_at_idx" ON "payload_jobs" USING btree ("completed_at");
  CREATE INDEX "payload_jobs_total_tried_idx" ON "payload_jobs" USING btree ("total_tried");
  CREATE INDEX "payload_jobs_has_error_idx" ON "payload_jobs" USING btree ("has_error");
  CREATE INDEX "payload_jobs_task_slug_idx" ON "payload_jobs" USING btree ("task_slug");
  CREATE INDEX "payload_jobs_queue_idx" ON "payload_jobs" USING btree ("queue");
  CREATE INDEX "payload_jobs_wait_until_idx" ON "payload_jobs" USING btree ("wait_until");
  CREATE INDEX "payload_jobs_processing_idx" ON "payload_jobs" USING btree ("processing");
  CREATE INDEX "payload_jobs_updated_at_idx" ON "payload_jobs" USING btree ("updated_at");
  CREATE INDEX "payload_jobs_created_at_idx" ON "payload_jobs" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_procedures_id_idx" ON "payload_locked_documents_rels" USING btree ("procedures_id");
  CREATE INDEX "payload_locked_documents_rels_procedure_categories_id_idx" ON "payload_locked_documents_rels" USING btree ("procedure_categories_id");
  CREATE INDEX "payload_locked_documents_rels_programs_id_idx" ON "payload_locked_documents_rels" USING btree ("programs_id");
  CREATE INDEX "payload_locked_documents_rels_specialists_id_idx" ON "payload_locked_documents_rels" USING btree ("specialists_id");
  CREATE INDEX "payload_locked_documents_rels_articles_id_idx" ON "payload_locked_documents_rels" USING btree ("articles_id");
  CREATE INDEX "payload_locked_documents_rels_journal_categories_id_idx" ON "payload_locked_documents_rels" USING btree ("journal_categories_id");
  CREATE INDEX "payload_locked_documents_rels_faqs_id_idx" ON "payload_locked_documents_rels" USING btree ("faqs_id");
  CREATE INDEX "payload_locked_documents_rels_testimonials_id_idx" ON "payload_locked_documents_rels" USING btree ("testimonials_id");
  CREATE INDEX "payload_locked_documents_rels_legal_pages_id_idx" ON "payload_locked_documents_rels" USING btree ("legal_pages_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_gift_denominations_id_idx" ON "payload_locked_documents_rels" USING btree ("gift_denominations_id");
  CREATE INDEX "payload_locked_documents_rels_orders_id_idx" ON "payload_locked_documents_rels" USING btree ("orders_id");
  CREATE INDEX "payload_locked_documents_rels_invoices_id_idx" ON "payload_locked_documents_rels" USING btree ("invoices_id");
  CREATE INDEX "payload_locked_documents_rels_payment_attempts_id_idx" ON "payload_locked_documents_rels" USING btree ("payment_attempts_id");
  CREATE INDEX "payload_locked_documents_rels_payment_events_id_idx" ON "payload_locked_documents_rels" USING btree ("payment_events_id");
  CREATE INDEX "payload_locked_documents_rels_enquiries_id_idx" ON "payload_locked_documents_rels" USING btree ("enquiries_id");
  CREATE INDEX "payload_locked_documents_rels_newsletter_subscribers_id_idx" ON "payload_locked_documents_rels" USING btree ("newsletter_subscribers_id");
  CREATE INDEX "payload_locked_documents_rels_notifications_id_idx" ON "payload_locked_documents_rels" USING btree ("notifications_id");
  CREATE INDEX "payload_locked_documents_rels_consent_records_id_idx" ON "payload_locked_documents_rels" USING btree ("consent_records_id");
  CREATE INDEX "payload_locked_documents_rels_data_requests_id_idx" ON "payload_locked_documents_rels" USING btree ("data_requests_id");
  CREATE INDEX "payload_locked_documents_rels_redirects_id_idx" ON "payload_locked_documents_rels" USING btree ("redirects_id");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_locked_documents_rels_audit_events_id_idx" ON "payload_locked_documents_rels" USING btree ("audit_events_id");
  CREATE INDEX "payload_locked_documents_rels_counters_id_idx" ON "payload_locked_documents_rels" USING btree ("counters_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");
  CREATE INDEX "site_settings_opening_hours_days_order_idx" ON "site_settings_opening_hours_days" USING btree ("order");
  CREATE INDEX "site_settings_opening_hours_days_parent_idx" ON "site_settings_opening_hours_days" USING btree ("parent_id");
  CREATE INDEX "site_settings_opening_hours_order_idx" ON "site_settings_opening_hours" USING btree ("_order");
  CREATE INDEX "site_settings_opening_hours_parent_id_idx" ON "site_settings_opening_hours" USING btree ("_parent_id");
  CREATE INDEX "site_settings_active_locales_order_idx" ON "site_settings_active_locales" USING btree ("order");
  CREATE INDEX "site_settings_active_locales_parent_idx" ON "site_settings_active_locales" USING btree ("parent_id");
  CREATE INDEX "site_settings_logo_idx" ON "site_settings" USING btree ("logo_id");
  CREATE INDEX "site_settings_default_share_image_idx" ON "site_settings" USING btree ("default_share_image_id");
  CREATE UNIQUE INDEX "site_settings_locales_locale_parent_id_unique" ON "site_settings_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "site_settings_locales_parent_id_idx" ON "site_settings_locales" USING btree ("_parent_id");
  CREATE INDEX "home_page_principles_order_idx" ON "home_page_principles" USING btree ("_order");
  CREATE INDEX "home_page_principles_parent_id_idx" ON "home_page_principles" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "home_page_principles_locales_locale_parent_id_unique" ON "home_page_principles_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "home_page_principles_locales_parent_id_idx" ON "home_page_principles_locales" USING btree ("_parent_id");
  CREATE INDEX "home_page_hero_poster_idx" ON "home_page" USING btree ("hero_poster_id");
  CREATE INDEX "home_page_hero_video_idx" ON "home_page" USING btree ("hero_video_id");
  CREATE INDEX "home_page_about_image_idx" ON "home_page" USING btree ("about_image_id");
  CREATE INDEX "home_page__status_idx" ON "home_page" USING btree ("_status");
  CREATE INDEX "home_page_meta_meta_image_idx" ON "home_page_locales" USING btree ("meta_image_id","_locale");
  CREATE UNIQUE INDEX "home_page_locales_locale_parent_id_unique" ON "home_page_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "home_page_locales_parent_id_idx" ON "home_page_locales" USING btree ("_parent_id");
  CREATE INDEX "_home_page_v_version_principles_order_idx" ON "_home_page_v_version_principles" USING btree ("_order");
  CREATE INDEX "_home_page_v_version_principles_parent_id_idx" ON "_home_page_v_version_principles" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_home_page_v_version_principles_locales_locale_parent_id_uni" ON "_home_page_v_version_principles_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_home_page_v_version_principles_locales_parent_id_idx" ON "_home_page_v_version_principles_locales" USING btree ("_parent_id");
  CREATE INDEX "_home_page_v_version_version_hero_poster_idx" ON "_home_page_v" USING btree ("version_hero_poster_id");
  CREATE INDEX "_home_page_v_version_version_hero_video_idx" ON "_home_page_v" USING btree ("version_hero_video_id");
  CREATE INDEX "_home_page_v_version_version_about_image_idx" ON "_home_page_v" USING btree ("version_about_image_id");
  CREATE INDEX "_home_page_v_version_version__status_idx" ON "_home_page_v" USING btree ("version__status");
  CREATE INDEX "_home_page_v_created_at_idx" ON "_home_page_v" USING btree ("created_at");
  CREATE INDEX "_home_page_v_updated_at_idx" ON "_home_page_v" USING btree ("updated_at");
  CREATE INDEX "_home_page_v_snapshot_idx" ON "_home_page_v" USING btree ("snapshot");
  CREATE INDEX "_home_page_v_published_locale_idx" ON "_home_page_v" USING btree ("published_locale");
  CREATE INDEX "_home_page_v_latest_idx" ON "_home_page_v" USING btree ("latest");
  CREATE INDEX "_home_page_v_version_meta_version_meta_image_idx" ON "_home_page_v_locales" USING btree ("version_meta_image_id","_locale");
  CREATE UNIQUE INDEX "_home_page_v_locales_locale_parent_id_unique" ON "_home_page_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_home_page_v_locales_parent_id_idx" ON "_home_page_v_locales" USING btree ("_parent_id");
  CREATE INDEX "about_page_standards_order_idx" ON "about_page_standards" USING btree ("_order");
  CREATE INDEX "about_page_standards_parent_id_idx" ON "about_page_standards" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "about_page_standards_locales_locale_parent_id_unique" ON "about_page_standards_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "about_page_standards_locales_parent_id_idx" ON "about_page_standards_locales" USING btree ("_parent_id");
  CREATE INDEX "about_page_founder_idx" ON "about_page" USING btree ("founder_id");
  CREATE INDEX "about_page_image_idx" ON "about_page" USING btree ("image_id");
  CREATE INDEX "about_page__status_idx" ON "about_page" USING btree ("_status");
  CREATE INDEX "about_page_meta_meta_image_idx" ON "about_page_locales" USING btree ("meta_image_id","_locale");
  CREATE UNIQUE INDEX "about_page_locales_locale_parent_id_unique" ON "about_page_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "about_page_locales_parent_id_idx" ON "about_page_locales" USING btree ("_parent_id");
  CREATE INDEX "_about_page_v_version_standards_order_idx" ON "_about_page_v_version_standards" USING btree ("_order");
  CREATE INDEX "_about_page_v_version_standards_parent_id_idx" ON "_about_page_v_version_standards" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_about_page_v_version_standards_locales_locale_parent_id_uni" ON "_about_page_v_version_standards_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_about_page_v_version_standards_locales_parent_id_idx" ON "_about_page_v_version_standards_locales" USING btree ("_parent_id");
  CREATE INDEX "_about_page_v_version_version_founder_idx" ON "_about_page_v" USING btree ("version_founder_id");
  CREATE INDEX "_about_page_v_version_version_image_idx" ON "_about_page_v" USING btree ("version_image_id");
  CREATE INDEX "_about_page_v_version_version__status_idx" ON "_about_page_v" USING btree ("version__status");
  CREATE INDEX "_about_page_v_created_at_idx" ON "_about_page_v" USING btree ("created_at");
  CREATE INDEX "_about_page_v_updated_at_idx" ON "_about_page_v" USING btree ("updated_at");
  CREATE INDEX "_about_page_v_snapshot_idx" ON "_about_page_v" USING btree ("snapshot");
  CREATE INDEX "_about_page_v_published_locale_idx" ON "_about_page_v" USING btree ("published_locale");
  CREATE INDEX "_about_page_v_latest_idx" ON "_about_page_v" USING btree ("latest");
  CREATE INDEX "_about_page_v_version_meta_version_meta_image_idx" ON "_about_page_v_locales" USING btree ("version_meta_image_id","_locale");
  CREATE UNIQUE INDEX "_about_page_v_locales_locale_parent_id_unique" ON "_about_page_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_about_page_v_locales_parent_id_idx" ON "_about_page_v_locales" USING btree ("_parent_id");
  CREATE INDEX "corporate_page_offers_order_idx" ON "corporate_page_offers" USING btree ("_order");
  CREATE INDEX "corporate_page_offers_parent_id_idx" ON "corporate_page_offers" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "corporate_page_offers_locales_locale_parent_id_unique" ON "corporate_page_offers_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "corporate_page_offers_locales_parent_id_idx" ON "corporate_page_offers_locales" USING btree ("_parent_id");
  CREATE INDEX "corporate_page_image_idx" ON "corporate_page" USING btree ("image_id");
  CREATE INDEX "corporate_page__status_idx" ON "corporate_page" USING btree ("_status");
  CREATE INDEX "corporate_page_meta_meta_image_idx" ON "corporate_page_locales" USING btree ("meta_image_id","_locale");
  CREATE UNIQUE INDEX "corporate_page_locales_locale_parent_id_unique" ON "corporate_page_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "corporate_page_locales_parent_id_idx" ON "corporate_page_locales" USING btree ("_parent_id");
  CREATE INDEX "_corporate_page_v_version_offers_order_idx" ON "_corporate_page_v_version_offers" USING btree ("_order");
  CREATE INDEX "_corporate_page_v_version_offers_parent_id_idx" ON "_corporate_page_v_version_offers" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_corporate_page_v_version_offers_locales_locale_parent_id_un" ON "_corporate_page_v_version_offers_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_corporate_page_v_version_offers_locales_parent_id_idx" ON "_corporate_page_v_version_offers_locales" USING btree ("_parent_id");
  CREATE INDEX "_corporate_page_v_version_version_image_idx" ON "_corporate_page_v" USING btree ("version_image_id");
  CREATE INDEX "_corporate_page_v_version_version__status_idx" ON "_corporate_page_v" USING btree ("version__status");
  CREATE INDEX "_corporate_page_v_created_at_idx" ON "_corporate_page_v" USING btree ("created_at");
  CREATE INDEX "_corporate_page_v_updated_at_idx" ON "_corporate_page_v" USING btree ("updated_at");
  CREATE INDEX "_corporate_page_v_snapshot_idx" ON "_corporate_page_v" USING btree ("snapshot");
  CREATE INDEX "_corporate_page_v_published_locale_idx" ON "_corporate_page_v" USING btree ("published_locale");
  CREATE INDEX "_corporate_page_v_latest_idx" ON "_corporate_page_v" USING btree ("latest");
  CREATE INDEX "_corporate_page_v_version_meta_version_meta_image_idx" ON "_corporate_page_v_locales" USING btree ("version_meta_image_id","_locale");
  CREATE UNIQUE INDEX "_corporate_page_v_locales_locale_parent_id_unique" ON "_corporate_page_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_corporate_page_v_locales_parent_id_idx" ON "_corporate_page_v_locales" USING btree ("_parent_id");
  CREATE INDEX "herbaura_page_image_idx" ON "herbaura_page" USING btree ("image_id");
  CREATE INDEX "herbaura_page__status_idx" ON "herbaura_page" USING btree ("_status");
  CREATE INDEX "herbaura_page_meta_meta_image_idx" ON "herbaura_page_locales" USING btree ("meta_image_id","_locale");
  CREATE UNIQUE INDEX "herbaura_page_locales_locale_parent_id_unique" ON "herbaura_page_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "herbaura_page_locales_parent_id_idx" ON "herbaura_page_locales" USING btree ("_parent_id");
  CREATE INDEX "_herbaura_page_v_version_version_image_idx" ON "_herbaura_page_v" USING btree ("version_image_id");
  CREATE INDEX "_herbaura_page_v_version_version__status_idx" ON "_herbaura_page_v" USING btree ("version__status");
  CREATE INDEX "_herbaura_page_v_created_at_idx" ON "_herbaura_page_v" USING btree ("created_at");
  CREATE INDEX "_herbaura_page_v_updated_at_idx" ON "_herbaura_page_v" USING btree ("updated_at");
  CREATE INDEX "_herbaura_page_v_snapshot_idx" ON "_herbaura_page_v" USING btree ("snapshot");
  CREATE INDEX "_herbaura_page_v_published_locale_idx" ON "_herbaura_page_v" USING btree ("published_locale");
  CREATE INDEX "_herbaura_page_v_latest_idx" ON "_herbaura_page_v" USING btree ("latest");
  CREATE INDEX "_herbaura_page_v_version_meta_version_meta_image_idx" ON "_herbaura_page_v_locales" USING btree ("version_meta_image_id","_locale");
  CREATE UNIQUE INDEX "_herbaura_page_v_locales_locale_parent_id_unique" ON "_herbaura_page_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_herbaura_page_v_locales_parent_id_idx" ON "_herbaura_page_v_locales" USING btree ("_parent_id");
  CREATE INDEX "gift_card_settings_methods_order_idx" ON "gift_card_settings_methods" USING btree ("order");
  CREATE INDEX "gift_card_settings_methods_parent_idx" ON "gift_card_settings_methods" USING btree ("parent_id");
  CREATE INDEX "gift_card_settings_card_design_idx" ON "gift_card_settings" USING btree ("card_design_id");
  CREATE UNIQUE INDEX "gift_card_settings_locales_locale_parent_id_unique" ON "gift_card_settings_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "gift_card_settings_locales_parent_id_idx" ON "gift_card_settings_locales" USING btree ("_parent_id");
  CREATE INDEX "notification_settings_order_recipients_order_idx" ON "notification_settings_order_recipients" USING btree ("_order");
  CREATE INDEX "notification_settings_order_recipients_parent_id_idx" ON "notification_settings_order_recipients" USING btree ("_parent_id");
  CREATE INDEX "notification_settings_enquiry_recipients_order_idx" ON "notification_settings_enquiry_recipients" USING btree ("_order");
  CREATE INDEX "notification_settings_enquiry_recipients_parent_id_idx" ON "notification_settings_enquiry_recipients" USING btree ("_parent_id");
  CREATE INDEX "notification_settings_corporate_recipients_order_idx" ON "notification_settings_corporate_recipients" USING btree ("_order");
  CREATE INDEX "notification_settings_corporate_recipients_parent_id_idx" ON "notification_settings_corporate_recipients" USING btree ("_parent_id");
  CREATE INDEX "notification_settings_privacy_recipients_order_idx" ON "notification_settings_privacy_recipients" USING btree ("_order");
  CREATE INDEX "notification_settings_privacy_recipients_parent_id_idx" ON "notification_settings_privacy_recipients" USING btree ("_parent_id");
  CREATE INDEX "notification_settings_alert_recipients_order_idx" ON "notification_settings_alert_recipients" USING btree ("_order");
  CREATE INDEX "notification_settings_alert_recipients_parent_id_idx" ON "notification_settings_alert_recipients" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "notification_settings_locales_locale_parent_id_unique" ON "notification_settings_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "notification_settings_locales_parent_id_idx" ON "notification_settings_locales" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "procedures_experience" CASCADE;
  DROP TABLE "procedures_options" CASCADE;
  DROP TABLE "procedures_options_locales" CASCADE;
  DROP TABLE "procedures" CASCADE;
  DROP TABLE "procedures_locales" CASCADE;
  DROP TABLE "procedures_rels" CASCADE;
  DROP TABLE "_procedures_v_version_experience" CASCADE;
  DROP TABLE "_procedures_v_version_options" CASCADE;
  DROP TABLE "_procedures_v_version_options_locales" CASCADE;
  DROP TABLE "_procedures_v" CASCADE;
  DROP TABLE "_procedures_v_locales" CASCADE;
  DROP TABLE "_procedures_v_rels" CASCADE;
  DROP TABLE "procedure_categories" CASCADE;
  DROP TABLE "procedure_categories_locales" CASCADE;
  DROP TABLE "programs_itinerary" CASCADE;
  DROP TABLE "programs_itinerary_locales" CASCADE;
  DROP TABLE "programs_inclusions" CASCADE;
  DROP TABLE "programs_inclusions_locales" CASCADE;
  DROP TABLE "programs_exclusions" CASCADE;
  DROP TABLE "programs_exclusions_locales" CASCADE;
  DROP TABLE "programs" CASCADE;
  DROP TABLE "programs_locales" CASCADE;
  DROP TABLE "programs_rels" CASCADE;
  DROP TABLE "_programs_v_version_itinerary" CASCADE;
  DROP TABLE "_programs_v_version_itinerary_locales" CASCADE;
  DROP TABLE "_programs_v_version_inclusions" CASCADE;
  DROP TABLE "_programs_v_version_inclusions_locales" CASCADE;
  DROP TABLE "_programs_v_version_exclusions" CASCADE;
  DROP TABLE "_programs_v_version_exclusions_locales" CASCADE;
  DROP TABLE "_programs_v" CASCADE;
  DROP TABLE "_programs_v_locales" CASCADE;
  DROP TABLE "_programs_v_rels" CASCADE;
  DROP TABLE "specialists_credentials" CASCADE;
  DROP TABLE "specialists_credentials_locales" CASCADE;
  DROP TABLE "specialists" CASCADE;
  DROP TABLE "specialists_locales" CASCADE;
  DROP TABLE "_specialists_v_version_credentials" CASCADE;
  DROP TABLE "_specialists_v_version_credentials_locales" CASCADE;
  DROP TABLE "_specialists_v" CASCADE;
  DROP TABLE "_specialists_v_locales" CASCADE;
  DROP TABLE "articles_tags" CASCADE;
  DROP TABLE "articles_tags_locales" CASCADE;
  DROP TABLE "articles_references" CASCADE;
  DROP TABLE "articles" CASCADE;
  DROP TABLE "articles_locales" CASCADE;
  DROP TABLE "articles_rels" CASCADE;
  DROP TABLE "_articles_v_version_tags" CASCADE;
  DROP TABLE "_articles_v_version_tags_locales" CASCADE;
  DROP TABLE "_articles_v_version_references" CASCADE;
  DROP TABLE "_articles_v" CASCADE;
  DROP TABLE "_articles_v_locales" CASCADE;
  DROP TABLE "_articles_v_rels" CASCADE;
  DROP TABLE "journal_categories" CASCADE;
  DROP TABLE "journal_categories_locales" CASCADE;
  DROP TABLE "faqs" CASCADE;
  DROP TABLE "faqs_locales" CASCADE;
  DROP TABLE "_faqs_v" CASCADE;
  DROP TABLE "_faqs_v_locales" CASCADE;
  DROP TABLE "testimonials" CASCADE;
  DROP TABLE "testimonials_locales" CASCADE;
  DROP TABLE "legal_pages" CASCADE;
  DROP TABLE "legal_pages_locales" CASCADE;
  DROP TABLE "_legal_pages_v" CASCADE;
  DROP TABLE "_legal_pages_v_locales" CASCADE;
  DROP TABLE "media" CASCADE;
  DROP TABLE "media_locales" CASCADE;
  DROP TABLE "gift_denominations" CASCADE;
  DROP TABLE "gift_denominations_locales" CASCADE;
  DROP TABLE "orders" CASCADE;
  DROP TABLE "invoices" CASCADE;
  DROP TABLE "payment_attempts" CASCADE;
  DROP TABLE "payment_events" CASCADE;
  DROP TABLE "enquiries_notes" CASCADE;
  DROP TABLE "enquiries" CASCADE;
  DROP TABLE "newsletter_subscribers" CASCADE;
  DROP TABLE "notifications" CASCADE;
  DROP TABLE "consent_records" CASCADE;
  DROP TABLE "data_requests" CASCADE;
  DROP TABLE "redirects" CASCADE;
  DROP TABLE "users_roles" CASCADE;
  DROP TABLE "users_sessions" CASCADE;
  DROP TABLE "users" CASCADE;
  DROP TABLE "audit_events" CASCADE;
  DROP TABLE "counters" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_jobs_log" CASCADE;
  DROP TABLE "payload_jobs" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TABLE "site_settings_opening_hours_days" CASCADE;
  DROP TABLE "site_settings_opening_hours" CASCADE;
  DROP TABLE "site_settings_active_locales" CASCADE;
  DROP TABLE "site_settings" CASCADE;
  DROP TABLE "site_settings_locales" CASCADE;
  DROP TABLE "home_page_principles" CASCADE;
  DROP TABLE "home_page_principles_locales" CASCADE;
  DROP TABLE "home_page" CASCADE;
  DROP TABLE "home_page_locales" CASCADE;
  DROP TABLE "_home_page_v_version_principles" CASCADE;
  DROP TABLE "_home_page_v_version_principles_locales" CASCADE;
  DROP TABLE "_home_page_v" CASCADE;
  DROP TABLE "_home_page_v_locales" CASCADE;
  DROP TABLE "about_page_standards" CASCADE;
  DROP TABLE "about_page_standards_locales" CASCADE;
  DROP TABLE "about_page" CASCADE;
  DROP TABLE "about_page_locales" CASCADE;
  DROP TABLE "_about_page_v_version_standards" CASCADE;
  DROP TABLE "_about_page_v_version_standards_locales" CASCADE;
  DROP TABLE "_about_page_v" CASCADE;
  DROP TABLE "_about_page_v_locales" CASCADE;
  DROP TABLE "corporate_page_offers" CASCADE;
  DROP TABLE "corporate_page_offers_locales" CASCADE;
  DROP TABLE "corporate_page" CASCADE;
  DROP TABLE "corporate_page_locales" CASCADE;
  DROP TABLE "_corporate_page_v_version_offers" CASCADE;
  DROP TABLE "_corporate_page_v_version_offers_locales" CASCADE;
  DROP TABLE "_corporate_page_v" CASCADE;
  DROP TABLE "_corporate_page_v_locales" CASCADE;
  DROP TABLE "herbaura_page" CASCADE;
  DROP TABLE "herbaura_page_locales" CASCADE;
  DROP TABLE "_herbaura_page_v" CASCADE;
  DROP TABLE "_herbaura_page_v_locales" CASCADE;
  DROP TABLE "gift_card_settings_methods" CASCADE;
  DROP TABLE "gift_card_settings" CASCADE;
  DROP TABLE "gift_card_settings_locales" CASCADE;
  DROP TABLE "notification_settings_order_recipients" CASCADE;
  DROP TABLE "notification_settings_enquiry_recipients" CASCADE;
  DROP TABLE "notification_settings_corporate_recipients" CASCADE;
  DROP TABLE "notification_settings_privacy_recipients" CASCADE;
  DROP TABLE "notification_settings_alert_recipients" CASCADE;
  DROP TABLE "notification_settings" CASCADE;
  DROP TABLE "notification_settings_locales" CASCADE;
  DROP TABLE "payload_jobs_stats" CASCADE;
  DROP TYPE "public"."_locales";
  DROP TYPE "public"."enum_procedures_experience";
  DROP TYPE "public"."enum_procedures_currency";
  DROP TYPE "public"."enum_procedures_status";
  DROP TYPE "public"."enum__procedures_v_version_experience";
  DROP TYPE "public"."enum__procedures_v_version_currency";
  DROP TYPE "public"."enum__procedures_v_version_status";
  DROP TYPE "public"."enum__procedures_v_published_locale";
  DROP TYPE "public"."enum_programs_goal";
  DROP TYPE "public"."enum_programs_status";
  DROP TYPE "public"."enum__programs_v_version_goal";
  DROP TYPE "public"."enum__programs_v_version_status";
  DROP TYPE "public"."enum__programs_v_published_locale";
  DROP TYPE "public"."enum_specialists_status";
  DROP TYPE "public"."enum__specialists_v_version_status";
  DROP TYPE "public"."enum__specialists_v_published_locale";
  DROP TYPE "public"."enum_articles_status";
  DROP TYPE "public"."enum__articles_v_version_status";
  DROP TYPE "public"."enum__articles_v_published_locale";
  DROP TYPE "public"."enum_faqs_topic";
  DROP TYPE "public"."enum_faqs_status";
  DROP TYPE "public"."enum__faqs_v_version_topic";
  DROP TYPE "public"."enum__faqs_v_version_status";
  DROP TYPE "public"."enum__faqs_v_published_locale";
  DROP TYPE "public"."enum_testimonials_moderation";
  DROP TYPE "public"."enum_legal_pages_kind";
  DROP TYPE "public"."enum_legal_pages_status";
  DROP TYPE "public"."enum__legal_pages_v_version_kind";
  DROP TYPE "public"."enum__legal_pages_v_version_status";
  DROP TYPE "public"."enum__legal_pages_v_published_locale";
  DROP TYPE "public"."enum_media_licence";
  DROP TYPE "public"."enum_gift_denominations_currency";
  DROP TYPE "public"."enum_orders_payment_status";
  DROP TYPE "public"."enum_orders_fulfilment_status";
  DROP TYPE "public"."enum_orders_purpose";
  DROP TYPE "public"."enum_orders_payment_confirmed_by";
  DROP TYPE "public"."enum_invoices_status";
  DROP TYPE "public"."enum_payment_attempts_status";
  DROP TYPE "public"."enum_payment_events_kind";
  DROP TYPE "public"."enum_enquiries_kind";
  DROP TYPE "public"."enum_enquiries_status";
  DROP TYPE "public"."enum_newsletter_subscribers_status";
  DROP TYPE "public"."enum_notifications_status";
  DROP TYPE "public"."enum_consent_records_action";
  DROP TYPE "public"."enum_data_requests_kind";
  DROP TYPE "public"."enum_data_requests_status";
  DROP TYPE "public"."enum_redirects_status_code";
  DROP TYPE "public"."enum_users_roles";
  DROP TYPE "public"."enum_audit_events_actor_type";
  DROP TYPE "public"."enum_payload_jobs_log_task_slug";
  DROP TYPE "public"."enum_payload_jobs_log_state";
  DROP TYPE "public"."enum_payload_jobs_task_slug";
  DROP TYPE "public"."enum_site_settings_opening_hours_days";
  DROP TYPE "public"."enum_site_settings_active_locales";
  DROP TYPE "public"."enum_site_settings_business_type";
  DROP TYPE "public"."enum_site_settings_herbaura_mode";
  DROP TYPE "public"."enum_home_page_status";
  DROP TYPE "public"."enum__home_page_v_version_status";
  DROP TYPE "public"."enum__home_page_v_published_locale";
  DROP TYPE "public"."enum_about_page_status";
  DROP TYPE "public"."enum__about_page_v_version_status";
  DROP TYPE "public"."enum__about_page_v_published_locale";
  DROP TYPE "public"."enum_corporate_page_status";
  DROP TYPE "public"."enum__corporate_page_v_version_status";
  DROP TYPE "public"."enum__corporate_page_v_published_locale";
  DROP TYPE "public"."enum_herbaura_page_status";
  DROP TYPE "public"."enum__herbaura_page_v_version_status";
  DROP TYPE "public"."enum__herbaura_page_v_published_locale";
  DROP TYPE "public"."enum_gift_card_settings_methods";`)
}

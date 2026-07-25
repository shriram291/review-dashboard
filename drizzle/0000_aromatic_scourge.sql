CREATE TABLE "ingest_runs" (
	"id" serial PRIMARY KEY NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"finished_at" timestamp with time zone,
	"status" text DEFAULT 'success' NOT NULL,
	"trigger" text DEFAULT 'manual' NOT NULL,
	"fetched" integer DEFAULT 0 NOT NULL,
	"inserted" integer DEFAULT 0 NOT NULL,
	"updated" integer DEFAULT 0 NOT NULL,
	"skipped" integer DEFAULT 0 NOT NULL,
	"errors" jsonb
);
--> statement-breakpoint
CREATE TABLE "products" (
	"id" serial PRIMARY KEY NOT NULL,
	"asin" text NOT NULL,
	"title" text NOT NULL,
	"source" text DEFAULT 'amazon.in' NOT NULL,
	"source_url" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "reviews" (
	"id" serial PRIMARY KEY NOT NULL,
	"external_id" text NOT NULL,
	"product_id" integer NOT NULL,
	"source" text DEFAULT 'amazon.in' NOT NULL,
	"rating" integer,
	"title" text,
	"body" text,
	"author" text,
	"country" text,
	"reviewed_at" timestamp with time zone,
	"raw_date" text,
	"verified_purchase" boolean DEFAULT false NOT NULL,
	"review_url" text,
	"first_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_seen_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "products_source_asin_unq" ON "products" USING btree ("source","asin");--> statement-breakpoint
CREATE UNIQUE INDEX "reviews_source_external_id_unq" ON "reviews" USING btree ("source","external_id");--> statement-breakpoint
CREATE INDEX "reviews_reviewed_at_idx" ON "reviews" USING btree ("reviewed_at");
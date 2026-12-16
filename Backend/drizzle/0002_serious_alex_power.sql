CREATE TYPE "public"."billing_cycle" AS ENUM('Monthly', 'Quarterly', 'Half-Yearly', 'Yearly');--> statement-breakpoint
CREATE TYPE "public"."subscription_category" AS ENUM('Productivity Software', 'Cloud Infrastructure', 'Artificial Intelligence', 'Developer Tools', 'Security', 'Domain and Hosting', 'Communication', 'Other');--> statement-breakpoint
CREATE TYPE "public"."subscription_status" AS ENUM('Active', 'Expired', 'Cancelled');--> statement-breakpoint
CREATE TABLE "subscriptions" (
	"id" serial PRIMARY KEY NOT NULL,
	"subscription_name" varchar(255) NOT NULL,
	"service_provider" varchar(255) NOT NULL,
	"subscription_category" "subscription_category" NOT NULL,
	"subscription_cost" numeric(12, 2) NOT NULL,
	"billing_cycle" "billing_cycle" NOT NULL,
	"subscription_start_date" date NOT NULL,
	"next_renewal_date" date NOT NULL,
	"total_licenses" integer NOT NULL,
	"used_licenses" integer NOT NULL,
	"subscription_status" "subscription_status" DEFAULT 'Active' NOT NULL,
	"auto_renewal" boolean DEFAULT false NOT NULL,
	"notes" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "subscriptions_status_idx" ON "subscriptions" USING btree ("subscription_status");--> statement-breakpoint
CREATE INDEX "subscriptions_billing_cycle_idx" ON "subscriptions" USING btree ("billing_cycle");--> statement-breakpoint
CREATE INDEX "subscriptions_category_idx" ON "subscriptions" USING btree ("subscription_category");--> statement-breakpoint
CREATE INDEX "subscriptions_next_renewal_idx" ON "subscriptions" USING btree ("next_renewal_date");
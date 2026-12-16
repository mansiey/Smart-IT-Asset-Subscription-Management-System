CREATE TYPE "public"."asset_category" AS ENUM('Laptop', 'Desktop', 'Mobile Phone', 'Monitor', 'Networking Equipment', 'Accessories', 'Other');--> statement-breakpoint
CREATE TYPE "public"."asset_status" AS ENUM('Available', 'Assigned', 'Under Maintenance', 'Retired');--> statement-breakpoint
CREATE TABLE "assets" (
	"id" serial PRIMARY KEY NOT NULL,
	"asset_code" varchar(255) NOT NULL,
	"asset_name" varchar(255) NOT NULL,
	"asset_category" "asset_category" NOT NULL,
	"brand" varchar(255) NOT NULL,
	"model" varchar(255) NOT NULL,
	"serial_number" varchar(255) NOT NULL,
	"purchase_date" date NOT NULL,
	"purchase_price" numeric(12, 2) NOT NULL,
	"warranty_expiry_date" date NOT NULL,
	"asset_status" "asset_status" DEFAULT 'Available' NOT NULL,
	"assigned_employee_id" integer,
	"notes" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "assets_asset_code_unique" UNIQUE("asset_code")
);
--> statement-breakpoint
ALTER TABLE "assets" ADD CONSTRAINT "assets_assigned_employee_id_employees_id_fk" FOREIGN KEY ("assigned_employee_id") REFERENCES "public"."employees"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "assets_category_idx" ON "assets" USING btree ("asset_category");--> statement-breakpoint
CREATE INDEX "assets_status_idx" ON "assets" USING btree ("asset_status");--> statement-breakpoint
CREATE INDEX "assets_assigned_employee_idx" ON "assets" USING btree ("assigned_employee_id");
import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_backfills_status" AS ENUM('pending', 'running', 'succeeded', 'skipped', 'failed');
  CREATE TABLE "backfills" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"status" "enum_backfills_status" DEFAULT 'pending' NOT NULL,
  	"attempts" numeric DEFAULT 0 NOT NULL,
  	"error" varchar,
  	"skip_reason" varchar,
  	"cursor" jsonb,
  	"started_at" timestamp(3) with time zone,
  	"finished_at" timestamp(3) with time zone,
  	"locked_until" timestamp(3) with time zone,
  	"run_id" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "backfills_id" integer;
  CREATE UNIQUE INDEX "backfills_name_idx" ON "backfills" USING btree ("name");
  CREATE INDEX "backfills_updated_at_idx" ON "backfills" USING btree ("updated_at");
  CREATE INDEX "backfills_created_at_idx" ON "backfills" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_backfills_fk" FOREIGN KEY ("backfills_id") REFERENCES "public"."backfills"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_backfills_id_idx" ON "payload_locked_documents_rels" USING btree ("backfills_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_backfills_fk";
  DROP INDEX "payload_locked_documents_rels_backfills_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "backfills_id";
  ALTER TABLE "backfills" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "backfills" CASCADE;
  DROP TYPE "public"."enum_backfills_status";`)
}

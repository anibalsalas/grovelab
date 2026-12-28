import type { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'
import { sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "medios" ADD COLUMN "sizes_miniatura_url" varchar;
  ALTER TABLE "medios" ADD COLUMN "sizes_miniatura_width" numeric;
  ALTER TABLE "medios" ADD COLUMN "sizes_miniatura_height" numeric;
  ALTER TABLE "medios" ADD COLUMN "sizes_miniatura_mime_type" varchar;
  ALTER TABLE "medios" ADD COLUMN "sizes_miniatura_filesize" numeric;
  ALTER TABLE "medios" ADD COLUMN "sizes_miniatura_filename" varchar;
  CREATE INDEX "medios_sizes_miniatura_sizes_miniatura_filename_idx" ON "medios" USING btree ("sizes_miniatura_filename");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP INDEX "medios_sizes_miniatura_sizes_miniatura_filename_idx";
  ALTER TABLE "medios" DROP COLUMN "sizes_miniatura_url";
  ALTER TABLE "medios" DROP COLUMN "sizes_miniatura_width";
  ALTER TABLE "medios" DROP COLUMN "sizes_miniatura_height";
  ALTER TABLE "medios" DROP COLUMN "sizes_miniatura_mime_type";
  ALTER TABLE "medios" DROP COLUMN "sizes_miniatura_filesize";
  ALTER TABLE "medios" DROP COLUMN "sizes_miniatura_filename";`)
}

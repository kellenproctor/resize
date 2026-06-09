import { sql } from "drizzle-orm"
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core"

// export const todos = sqliteTable("todos", {
//   id: integer({ mode: "number" }).primaryKey({
//     autoIncrement: true,
//   }),
//   title: text().notNull(),
//   createdAt: integer("created_at", { mode: "timestamp" }).default(
//     sql`(unixepoch())`
//   ),
// })

export const imageSets = sqliteTable("image_sets", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  createdAt: text("created_at").notNull().default(sql`(datetime('now'))`),
})

export const images = sqliteTable(
  "images",
  {
    id: text("id").primaryKey(),
    setId: text("set_id")
      .notNull()
      .references(() => imageSets.id, {
        onDelete: "cascade",
      }),
    r2Key: text("r2_key").notNull(),
    fileName: text("file_name").notNull(),
    fileType: text("file_type").notNull(),
    fileSize: integer("file_size").notNull(),
    width: integer("width").notNull(),
    height: integer("height").notNull(),
    isOriginal: integer("is_original", { mode: "boolean" })
      .notNull()
      .default(false),
    createdAt: text("created_at").notNull().default(sql`(datetime('now'))`),
  },
  (table) => [
    index("idx_images_set_id").on(table.setId),
    index("idx_images_is_original").on(table.isOriginal),
  ]
)

export type ImageSet = typeof imageSets.$inferSelect
export type NewImageSet = typeof imageSets.$inferInsert
export type Image = typeof images.$inferSelect
export type NewImage = typeof images.$inferInsert

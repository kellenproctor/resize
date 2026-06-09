import { env } from "cloudflare:workers"
import { createServerFn } from "@tanstack/react-start"
import { count, desc, eq, sql } from "drizzle-orm"
import type { Database } from "@/db"
import { createDb, schema } from "@/db"

const { imageSets, images } = schema

function getDb(): { db: Database; env: typeof env } {
  const db = createDb(env.RESIZER_DB)
  return { db, env }
}

// ── Image Set Queries ──

export const getImageSets = createServerFn({ method: "GET" })
  .inputValidator((data: { page: number; limit: number }) => data)
  .handler(async ({ data }) => {
    const { db } = getDb()
    const { page, limit } = data
    const offset = (page - 1) * limit

    const [countResult] = await db.select({ total: count() }).from(imageSets)

    const total = countResult?.total ?? 0

    const sets = await db
      .select({
        id: imageSets.id,
        name: imageSets.name,
        createdAt: imageSets.createdAt,
        thumbnailKey: images.r2Key,
        thumbnailWidth: images.width,
        thumbnailHeight: images.height,
        thumbnailType: images.fileType,
        thumbnailSize: images.fileSize,
        imageCount: sql<number>`(
              SELECT COUNT(*) FROM ${images}
              WHERE ${images.setId} = ${imageSets.id}
            )`,
      })
      .from(imageSets)
      .leftJoin(
        images,
        sql`${images.setId} = ${imageSets.id} AND ${images.isOriginal} = 1`
      )
      .orderBy(desc(imageSets.createdAt))
      .limit(limit)
      .offset(offset)

    return {
      sets,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    }
  })

export const getImageSet = createServerFn({ method: "GET" })
  .inputValidator((data: { setId: string }) => data)
  .handler(async ({ data }) => {
    const { db } = getDb()

    const set = await db.query.imageSets.findFirst({
      where: eq(imageSets.id, data.setId),
    })

    if (!set) {
      throw new Error("Image set not found")
    }

    const setImages = await db
      .select()
      .from(images)
      .where(eq(images.setId, data.setId))
      .orderBy(desc(images.isOriginal), desc(images.width), images.fileType)

    return {
      set,
      images: setImages,
    }
  })

export const deleteImageSet = createServerFn({
  method: "POST",
})
  .inputValidator((data: { setId: string }) => data)
  .handler(async () => {
    throw new Error("Image set deletion requires owner authorization")
  })

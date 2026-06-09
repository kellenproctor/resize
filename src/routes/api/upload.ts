import { env } from "cloudflare:workers"
import { createFileRoute } from "@tanstack/react-router"
import { createDb, schema } from "@/db"

const { imageSets, images } = schema

function sanitizePathPart(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9._-]+/g, "-") || "image"
}

export const Route = createFileRoute("/api/upload")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const db = createDb(env.RESIZER_DB)

        const formData = await request.formData()
        const file = formData.get("file") as File | null
        const setId = formData.get("setId") as string
        const setName = formData.get("setName") as string | null
        const isOriginal = formData.get("isOriginal") === "true"
        const width = Number(formData.get("width"))
        const height = Number(formData.get("height"))
        const formatKey = formData.get("formatKey") as string | null

        if (!file || !setId) {
          return new Response(
            JSON.stringify({ error: "Missing required fields" }),
            {
              status: 400,
              headers: { "Content-Type": "application/json" },
            }
          )
        }

        try {
          // Create the image set if this is the original
          if (isOriginal && setName) {
            await db
              .insert(imageSets)
              .values({ id: setId, name: setName })
              .onConflictDoNothing()
          }

          const imageId = crypto.randomUUID()
          const ext = sanitizePathPart(file.name.split(".").pop() ?? "png")
          const variantFormat = sanitizePathPart(formatKey ?? file.type)
          const r2Key = isOriginal
            ? `${setId}/original.${ext}`
            : `${setId}/${width}x${height}/${variantFormat}-${imageId}.${ext}`

          const arrayBuffer = await file.arrayBuffer()
          await env.RESIZER_BUCKET.put(r2Key, arrayBuffer, {
            httpMetadata: { contentType: file.type },
          })

          await db.insert(images).values({
            id: imageId,
            setId,
            r2Key,
            fileName: file.name,
            fileType: file.type,
            fileSize: arrayBuffer.byteLength,
            width,
            height,
            isOriginal,
          })

          return new Response(
            JSON.stringify({
              id: imageId,
              setId,
              r2Key,
              fileName: file.name,
              fileType: file.type,
              fileSize: arrayBuffer.byteLength,
              width,
              height,
              isOriginal,
            }),
            {
              status: 200,
              headers: { "Content-Type": "application/json" },
            }
          )
        } catch (err) {
          console.error("Upload error:", err)
          return new Response(
            JSON.stringify({
              error: err instanceof Error ? err.message : "Upload failed",
            }),
            {
              status: 500,
              headers: { "Content-Type": "application/json" },
            }
          )
        }
      },
    },
  },
})

import { env } from "cloudflare:workers"
import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/api/images/$")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url)
        const key = url.pathname.replace("/api/images/", "")

        if (!key) {
          return new Response("Missing key", { status: 400 })
        }

        try {
          const object = await env.RESIZER_BUCKET.get(key)
          if (!object) {
            return new Response("Not found", { status: 404 })
          }

          const headers = new Headers()
          headers.set(
            "Content-Type",
            object.httpMetadata?.contentType ?? "application/octet-stream"
          )
          headers.set("Cache-Control", "public, max-age=31536000")

          return new Response(object.body as ReadableStream, {
            headers,
          })
        } catch (err) {
          console.error("Image fetch error:", err)
          return new Response("Error fetching image", {
            status: 500,
          })
        }
      },
    },
  },
})

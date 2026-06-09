import { createFileRoute, Link } from "@tanstack/react-router"
import { useCallback } from "react"
import { ImageCard } from "@/components/ImageCard"
import type { Image, ImageSet } from "@/db/schema"
import { getImageSet } from "@/lib/server/functions"

export const Route = createFileRoute("/image/$setId")({
  component: ImageSetPage,
  loader: async ({ params }) => {
    return getImageSet({ data: { setId: params.setId } })
  },
})

function ImageSetPage() {
  const { set, images } = Route.useLoaderData() as {
    set: ImageSet
    images: Image[]
  }

  const handleDownloadOne = useCallback(async (image: Image) => {
    const res = await fetch(`/api/images/${image.r2Key}`)
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = image.fileName
    a.click()
    URL.revokeObjectURL(url)
  }, [])

  const handleDownloadAll = useCallback(async () => {
    const { default: JSZip } = await import("jszip")
    const zip = new JSZip()

    for (const image of images) {
      const res = await fetch(`/api/images/${image.r2Key}`)
      const blob = await res.blob()
      zip.file(image.fileName, blob)
    }

    const content = await zip.generateAsync({
      type: "blob",
    })
    const url = URL.createObjectURL(content)
    const a = document.createElement("a")
    a.href = url
    a.download = `${set.name.replace(/\.[^.]+$/, "")}-all.zip`
    a.click()
    URL.revokeObjectURL(url)
  }, [images, set.name])

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <Link
          from="/image/$setId"
          to="/gallery"
          search={{
            page: 1,
          }}
          className="rounded-lg border border-border p-2 text-gray-400 transition-colors hover:bg-surface-lighter hover:text-white"
        >
          <svg
            className="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <title>Go to Gallery</title>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-white">{set.name}</h1>
          <p className="text-sm text-gray-500">
            {images.length} image
            {images.length !== 1 ? "s" : ""} ·{" "}
            {new Date(set.createdAt).toLocaleDateString()}
          </p>
        </div>
        <button
          type="button"
          onClick={handleDownloadAll}
          className="flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm text-gray-300 transition-colors hover:bg-surface-lighter"
        >
          <svg
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <title>Download All</title>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
            />
          </svg>
          Download All
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {images.map((image) => (
          <ImageCard
            key={image.id}
            r2Key={image.r2Key}
            fileName={image.fileName}
            fileType={image.fileType}
            fileSize={image.fileSize}
            width={image.width}
            height={image.height}
            isOriginal={!!image.isOriginal}
            onDownload={() => handleDownloadOne(image)}
          />
        ))}
      </div>
    </div>
  )
}

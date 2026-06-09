import { createFileRoute, Link } from "@tanstack/react-router"
import { useCallback } from "react"
import { Pagination } from "@/components/Pagination"
import { getImageSets } from "@/lib/server/functions"

export const Route = createFileRoute("/gallery")({
  component: GalleryPage,
  loaderDeps: ({ search }) => ({
    page: search.page ?? 1,
  }),
  loader: async ({ deps }) => {
    return getImageSets({
      data: { page: deps.page, limit: 24 },
    })
  },
  validateSearch: (search: Record<string, unknown>) => ({
    page: Number(search.page) || 1,
  }),
})

function GalleryPage() {
  const data = Route.useLoaderData()
  const { page } = Route.useSearch()
  const navigate = Route.useNavigate()

  const handlePageChange = useCallback(
    (newPage: number) => {
      navigate({ search: { page: newPage } })
    },
    [navigate]
  )

  if (!data.sets || data.sets.length === 0) {
    return (
      <div className="space-y-8">
        <h1 className="text-3xl font-bold text-white">Gallery</h1>
        <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-surface-light py-20 text-center">
          <p className="mb-2 text-lg text-gray-400">No images uploaded yet</p>
          <Link
            to="/"
            className="mt-4 rounded-lg bg-primary px-6 py-2.5 font-medium text-white transition-colors hover:bg-primary-hover"
          >
            Upload an image
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">Gallery</h1>
        <p className="text-sm text-gray-500">
          {data.total} image set
          {data.total !== 1 ? "s" : ""}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {data.sets.map((set) => (
          <Link
            key={set.id}
            to="/image/$setId"
            params={{ setId: set.id }}
            className="group overflow-hidden rounded-xl border border-border bg-surface-light transition-colors hover:border-gray-500"
          >
            <div className="relative aspect-square overflow-hidden bg-black/20">
              {set.thumbnailKey ? (
                <img
                  src={`/api/images/${set.thumbnailKey}`}
                  alt={set.name}
                  loading="lazy"
                  className="h-full w-full object-contain transition-transform group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-gray-600">
                  No preview
                </div>
              )}
              <span className="absolute bottom-2 right-2 rounded bg-black/60 px-2 py-0.5 text-xs text-gray-300 backdrop-blur-sm">
                {set.imageCount} image
                {set.imageCount !== 1 ? "s" : ""}
              </span>
            </div>
            <div className="p-3">
              <p
                className="truncate text-sm font-medium text-gray-200"
                title={set.name}
              >
                {set.name}
              </p>
              <p className="text-xs text-gray-500">
                {new Date(set.createdAt).toLocaleDateString()}
              </p>
            </div>
          </Link>
        ))}
      </div>

      <Pagination
        page={page}
        totalPages={data.totalPages}
        onPageChange={handlePageChange}
      />
    </div>
  )
}

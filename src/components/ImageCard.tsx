import { formatBytes } from "@/lib/image-processing"

interface ImageCardProps {
  r2Key: string
  fileName: string
  fileType: string
  fileSize: number
  width: number
  height: number
  isOriginal?: boolean
  onDownload?: () => void
}

export function ImageCard({
  r2Key,
  fileName,
  fileType,
  fileSize,
  width,
  height,
  isOriginal,
  onDownload,
}: ImageCardProps) {
  const src = `/api/images/${r2Key}`

  return (
    <div className="group relative overflow-hidden rounded-xl border border-border bg-surface-light transition-colors hover:border-gray-500">
      <div className="relative aspect-square overflow-hidden bg-black/20">
        <img
          src={src}
          alt={fileName}
          loading="lazy"
          className="h-full w-full object-contain"
        />
        {isOriginal && (
          <span className="absolute left-2 top-2 rounded bg-primary px-2 py-0.5 text-xs font-medium text-white">
            Original
          </span>
        )}
        {onDownload && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onDownload()
            }}
            className="absolute right-2 top-2 rounded-lg bg-black/60 p-2 text-white opacity-0 backdrop-blur-sm transition-opacity hover:bg-black/80 group-hover:opacity-100"
            title="Download"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
              />
            </svg>
          </button>
        )}
      </div>
      <div className="space-y-1 p-3">
        <p
          className="truncate text-sm font-medium text-gray-200"
          title={fileName}
        >
          {fileName}
        </p>
        <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-gray-500">
          <span>
            {width} × {height}
          </span>
          <span>{formatBytes(fileSize)}</span>
          <span className="uppercase">{fileType.replace("image/", "")}</span>
        </div>
      </div>
    </div>
  )
}

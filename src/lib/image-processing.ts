export interface ResizeOption {
  width: number
  label: string
  enabled: boolean
}

export interface FormatOption {
  format: "original" | "image/webp" | "image/jpeg" | "image/png" | "image/avif"
  label: string
  extension: string
  enabled: boolean
  quality: number
}

export const DEFAULT_SIZES: ResizeOption[] = [
  { width: 1920, label: "1920px (Full HD)", enabled: true },
  { width: 1200, label: "1200px (Large)", enabled: true },
  { width: 1024, label: "1024px (Medium-Large)", enabled: false },
  { width: 768, label: "768px (Tablet)", enabled: true },
  { width: 640, label: "640px (Small)", enabled: false },
  { width: 480, label: "480px (Mobile)", enabled: true },
  { width: 320, label: "320px (Thumbnail)", enabled: false },
  { width: 128, label: "128px (Icon)", enabled: false },
]

export const DEFAULT_FORMATS: FormatOption[] = [
  {
    format: "original",
    label: "Original",
    extension: "",
    enabled: true,
    quality: 1,
  },
  {
    format: "image/webp",
    label: "WebP",
    extension: "webp",
    enabled: true,
    quality: 0.85,
  },
  {
    format: "image/avif",
    label: "AVIF",
    extension: "avif",
    enabled: false,
    quality: 0.7,
  },
  {
    format: "image/jpeg",
    label: "JPEG",
    extension: "jpg",
    enabled: false,
    quality: 0.85,
  },
  {
    format: "image/png",
    label: "PNG",
    extension: "png",
    enabled: false,
    quality: 1,
  },
]

function getExtensionFromMime(mime: string): string {
  const map: Record<string, string> = {
    "image/png": "png",
    "image/jpeg": "jpg",
    "image/webp": "webp",
    "image/avif": "avif",
    "image/gif": "gif",
    "image/bmp": "bmp",
  }
  return map[mime] ?? "png"
}

export interface ProcessedImage {
  blob: Blob
  width: number
  height: number
  format: string
  formatKey: string
  extension: string
  fileName: string
}

export function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = URL.createObjectURL(file)
  })
}

export async function resizeImage(
  img: HTMLImageElement,
  targetWidth: number,
  format: string,
  quality: number,
  originalName: string,
  originalType: string
): Promise<ProcessedImage> {
  const aspectRatio = img.naturalHeight / img.naturalWidth
  const targetHeight = Math.round(targetWidth * aspectRatio)

  const canvas = document.createElement("canvas")
  canvas.width = targetWidth
  canvas.height = targetHeight

  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Failed to get canvas context")

  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = "high"
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight)

  const outputFormat = format === "original" ? originalType : format
  const formatKey =
    format === "original" ? "original" : outputFormat.replace("image/", "")
  const ext =
    format === "original"
      ? getExtensionFromMime(originalType)
      : getExtensionFromMime(outputFormat)

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => {
        if (b) resolve(b)
        else reject(new Error("Failed to create blob"))
      },
      outputFormat,
      quality
    )
  })

  const baseName = originalName.replace(/\.[^.]+$/, "")
  const fileName = `${baseName}_${targetWidth}x${targetHeight}_${formatKey}.${ext}`

  return {
    blob,
    width: targetWidth,
    height: targetHeight,
    format: outputFormat,
    formatKey,
    extension: ext,
    fileName,
  }
}

export async function processAllVariants(
  file: File,
  sizes: ResizeOption[],
  formats: FormatOption[]
): Promise<ProcessedImage[]> {
  const img = await loadImage(file)
  const originalWidth = img.naturalWidth

  const enabledSizes = sizes.filter((s) => s.enabled && s.width < originalWidth)
  const enabledFormats = formats.filter((f) => f.enabled)

  const tasks: Promise<ProcessedImage>[] = []

  for (const size of enabledSizes) {
    for (const fmt of enabledFormats) {
      tasks.push(
        resizeImage(
          img,
          size.width,
          fmt.format,
          fmt.quality,
          file.name,
          file.type
        )
      )
    }
  }

  const results = await Promise.allSettled(tasks)
  return results
    .filter(
      (r): r is PromiseFulfilledResult<ProcessedImage> =>
        r.status === "fulfilled"
    )
    .map((r) => r.value)
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B"
  const k = 1024
  const sizes = ["B", "KB", "MB", "GB"]
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${(bytes / k ** i).toFixed(1)} ${sizes[i]}`
}

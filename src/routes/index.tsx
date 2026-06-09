import { createFileRoute } from "@tanstack/react-router"
import { useCallback, useState } from "react"
import { ImageCard } from "@/components/ImageCard"
import { ResizeConfig } from "@/components/ResizeConfig"
import { UploadZone } from "@/components/UploadZone"
import {
  DEFAULT_FORMATS,
  DEFAULT_SIZES,
  type FormatOption,
  formatBytes,
  loadImage,
  processAllVariants,
  type ResizeOption,
} from "@/lib/image-processing"

export const Route = createFileRoute("/")({
  component: HomePage,
})

interface UploadedImage {
  fileName: string
  fileType: string
  fileSize: number
  width: number
  height: number
  r2Key: string
  isOriginal: boolean
}

function HomePage() {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [originalDimensions, setOriginalDimensions] = useState<{
    width: number
    height: number
  } | null>(null)

  const [sizes, setSizes] = useState<ResizeOption[]>(DEFAULT_SIZES)
  const [formats, setFormats] = useState<FormatOption[]>(DEFAULT_FORMATS)

  const [isProcessing, setIsProcessing] = useState(false)
  const [progress, setProgress] = useState("")
  const [uploadedImages, setUploadedImages] = useState<UploadedImage[]>([])

  const handleFileSelected = useCallback(async (selectedFile: File) => {
    setFile(selectedFile)
    setUploadedImages([])

    const url = URL.createObjectURL(selectedFile)
    setPreview(url)

    const img = await loadImage(selectedFile)
    setOriginalDimensions({
      width: img.naturalWidth,
      height: img.naturalHeight,
    })
  }, [])

  const handleProcess = useCallback(async () => {
    if (!file || !originalDimensions) return

    setIsProcessing(true)
    setUploadedImages([])
    const setId = crypto.randomUUID()

    try {
      // Upload original
      setProgress("Uploading original...")
      const originalForm = new FormData()
      originalForm.append("file", file)
      originalForm.append("setId", setId)
      originalForm.append("setName", file.name)
      originalForm.append("isOriginal", "true")
      originalForm.append("width", String(originalDimensions.width))
      originalForm.append("height", String(originalDimensions.height))

      const originalRes = await fetch("/api/upload", {
        method: "POST",
        body: originalForm,
      })
      const originalData = await originalRes.json<UploadedImage>()
      setUploadedImages((prev) => [...prev, originalData])

      // Process variants
      setProgress("Resizing images...")
      const variants = await processAllVariants(file, sizes, formats)

      // Upload each variant
      for (let i = 0; i < variants.length; i++) {
        const variant = variants[i]
        setProgress(`Uploading ${i + 1} of ${variants.length}...`)

        const variantFile = new File([variant.blob], variant.fileName, {
          type: variant.format,
        })

        const form = new FormData()
        form.append("file", variantFile)
        form.append("setId", setId)
        form.append("isOriginal", "false")
        form.append("width", String(variant.width))
        form.append("height", String(variant.height))
        form.append("formatKey", variant.formatKey)

        const res = await fetch("/api/upload", {
          method: "POST",
          body: form,
        })
        const data = await res.json<UploadedImage>()
        setUploadedImages((prev) => [...prev, data])
      }

      setProgress("Done!")
    } catch (err) {
      console.error("Processing error:", err)
      setProgress(
        `Error: ${err instanceof Error ? err.message : "Processing failed"}`
      )
    } finally {
      setIsProcessing(false)
    }
  }, [file, originalDimensions, sizes, formats])

  const handleDownloadOne = useCallback(async (image: UploadedImage) => {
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

    for (const image of uploadedImages) {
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
    a.download = "resized-images.zip"
    a.click()
    URL.revokeObjectURL(url)
  }, [uploadedImages])

  const enabledSizes = sizes.filter(
    (s) =>
      s.enabled && (!originalDimensions || s.width < originalDimensions.width)
  )
  const enabledFormats = formats.filter((f) => f.enabled)
  const variantCount = enabledSizes.length * enabledFormats.length

  return (
    <div className="space-y-8">
      <div>
        <h1 className="mb-2 text-3xl font-bold text-white">
          Upload &amp; Resize
        </h1>
        <p className="text-gray-400">
          Upload an image, configure your resize options, and generate optimized
          variants.
        </p>
      </div>

      <UploadZone onFileSelected={handleFileSelected} disabled={isProcessing} />

      {file && originalDimensions && (
        <>
          {/* File info */}
          <div className="flex items-center gap-6 rounded-xl border border-border bg-surface-light p-4">
            {preview && (
              <img
                src={preview}
                alt="Preview"
                className="h-20 w-20 rounded-lg object-cover"
              />
            )}
            <div>
              <p className="font-medium text-white">{file.name}</p>
              <p className="text-sm text-gray-400">
                {originalDimensions.width} × {originalDimensions.height} ·{" "}
                {formatBytes(file.size)} ·{" "}
                {file.type.replace("image/", "").toUpperCase()}
              </p>
            </div>
          </div>

          {/* Resize config */}
          <div className="rounded-xl border border-border bg-surface-light p-6">
            <ResizeConfig
              sizes={sizes}
              formats={formats}
              onSizesChange={setSizes}
              onFormatsChange={setFormats}
              originalWidth={originalDimensions.width}
            />
          </div>

          {/* Process button */}
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={handleProcess}
              disabled={isProcessing || variantCount === 0}
              className="rounded-lg bg-primary px-8 py-3 font-semibold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isProcessing
                ? progress
                : `Generate ${variantCount} variant${variantCount !== 1 ? "s" : ""}`}
            </button>
          </div>
        </>
      )}

      {/* Results */}
      {uploadedImages.length > 0 && (
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-bold text-white">Generated Images</h2>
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
                <title>Download All Images</title>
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
            {uploadedImages.map((img) => (
              <ImageCard
                key={img.r2Key}
                r2Key={img.r2Key}
                fileName={img.fileName}
                fileType={img.fileType}
                fileSize={img.fileSize}
                width={img.width}
                height={img.height}
                isOriginal={img.isOriginal}
                onDownload={() => handleDownloadOne(img)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

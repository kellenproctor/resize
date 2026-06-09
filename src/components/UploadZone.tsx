import { useCallback, useState } from "react"

interface UploadZoneProps {
  onFileSelected: (file: File) => void
  disabled?: boolean
}

export function UploadZone({ onFileSelected, disabled }: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false)

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragging(false)
      if (disabled) return
      const file = e.dataTransfer.files[0]
      if (file?.type.startsWith("image/")) {
        onFileSelected(file)
      }
    },
    [onFileSelected, disabled]
  )

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file) onFileSelected(file)
    },
    [onFileSelected]
  )

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault()
        if (!disabled) setIsDragging(true)
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-12 text-center transition-colors ${
        isDragging
          ? "border-primary bg-primary/10"
          : "border-border hover:border-gray-500"
      } ${disabled ? "pointer-events-none opacity-50" : ""}`}
    >
      <svg
        className="mb-4 h-12 w-12 text-gray-500"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
        />
      </svg>
      <p className="mb-2 text-lg text-gray-300">Drag and drop an image here</p>
      <p className="mb-4 text-sm text-gray-500">or click to browse</p>
      <label className="cursor-pointer rounded-lg bg-primary px-6 py-2.5 font-medium text-white transition-colors hover:bg-primary-hover">
        Choose File
        <input
          type="file"
          accept="image/*"
          onChange={handleFileInput}
          className="hidden"
          disabled={disabled}
        />
      </label>
    </div>
  )
}

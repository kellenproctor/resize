import type { FormatOption, ResizeOption } from "@/lib/image-processing"

interface ResizeConfigProps {
  sizes: ResizeOption[]
  formats: FormatOption[]
  onSizesChange: (sizes: ResizeOption[]) => void
  onFormatsChange: (formats: FormatOption[]) => void
  originalWidth: number
}

export function ResizeConfig({
  sizes,
  formats,
  onSizesChange,
  onFormatsChange,
  originalWidth,
}: ResizeConfigProps) {
  const toggleSize = (index: number) => {
    const updated = [...sizes]
    updated[index] = {
      ...updated[index],
      enabled: !updated[index].enabled,
    }
    onSizesChange(updated)
  }

  const toggleFormat = (index: number) => {
    const updated = [...formats]
    updated[index] = {
      ...updated[index],
      enabled: !updated[index].enabled,
    }
    onFormatsChange(updated)
  }

  const updateQuality = (index: number, quality: number) => {
    const updated = [...formats]
    updated[index] = { ...updated[index], quality }
    onFormatsChange(updated)
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div>
        <h3 className="mb-3 text-lg font-semibold text-white">Sizes</h3>
        <div className="space-y-2">
          {sizes.map((size, i) => {
            const tooLarge = size.width >= originalWidth
            return (
              <label
                key={size.width}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-colors ${
                  tooLarge
                    ? "cursor-not-allowed opacity-40"
                    : "cursor-pointer hover:bg-surface-lighter"
                }`}
              >
                <input
                  type="checkbox"
                  checked={size.enabled && !tooLarge}
                  onChange={() => toggleSize(i)}
                  disabled={tooLarge}
                  className="h-4 w-4 rounded accent-primary"
                />
                <span className="text-sm text-gray-300">{size.label}</span>
                {tooLarge && (
                  <span className="text-xs text-gray-600">
                    (larger than original)
                  </span>
                )}
              </label>
            )
          })}
        </div>
      </div>

      <div>
        <h3 className="mb-3 text-lg font-semibold text-white">Formats</h3>
        <div className="space-y-3">
          {formats.map((fmt, i) => (
            <div
              key={fmt.format}
              className="rounded-lg px-3 py-2 hover:bg-surface-lighter"
            >
              <label className="flex cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={fmt.enabled}
                  onChange={() => toggleFormat(i)}
                  className="h-4 w-4 rounded accent-primary"
                />
                <span className="text-sm text-gray-300">{fmt.label}</span>
              </label>
              {fmt.enabled &&
                fmt.format !== "original" &&
                fmt.format !== "image/png" && (
                  <div className="mt-2 flex items-center gap-3 pl-7">
                    <span className="text-xs text-gray-500">Quality:</span>
                    <input
                      type="range"
                      min={0.1}
                      max={1}
                      step={0.05}
                      value={fmt.quality}
                      onChange={(e) =>
                        updateQuality(i, Number.parseFloat(e.target.value))
                      }
                      className="flex-1 accent-primary"
                    />
                    <span className="w-10 text-right text-xs text-gray-400">
                      {Math.round(fmt.quality * 100)}%
                    </span>
                  </div>
                )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

import { decode } from "blurhash"
import sharp from "sharp"

async function blurhashToDataUrl(
  hash: string,
  width = 32,
  height = 32
): Promise<string> {
  const pixels = decode(hash, width, height)
  const buffer = Buffer.from(pixels)

  const png = await sharp(buffer, {
    raw: { width, height, channels: 4 },
  })
    .png()
    .toBuffer()

  return `data:image/png;base64,${png.toString("base64")}`
}

const [hash, widthArg, heightArg] = process.argv.slice(2)

if (!hash) {
  console.error("Usage: bun blurhash.ts <hash> [width] [height]")
  process.exit(1)
}

const width = widthArg ? parseInt(widthArg) : 32
const height = heightArg ? parseInt(heightArg) : 32

const dataURL = await blurhashToDataUrl(hash, width, height)
console.log(dataURL)

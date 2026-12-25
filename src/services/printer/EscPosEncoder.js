/**
 * ESC/POS Byte Encoder for 58mm (32 chars) and 80mm (48 chars) thermal printers.
 */
export class EscPosEncoder {
  constructor(paperWidth = '58mm') {
    this.paperWidth = paperWidth
    this.maxChars = paperWidth === '80mm' ? 48 : 32
    this.buffer = []
    this.encoder = new TextEncoder()
  }

  init() {
    this.buffer.push(0x1b, 0x40) // ESC @
    return this
  }

  align(mode = 'left') {
    const map = { left: 0, center: 1, right: 2 }
    this.buffer.push(0x1b, 0x61, map[mode] ?? 0)
    return this
  }

  bold(enabled = true) {
    this.buffer.push(0x1b, 0x45, enabled ? 1 : 0)
    return this
  }

  size(doubleWidth = false, doubleHeight = false) {
    let n = 0
    if (doubleWidth) n |= 0x10
    if (doubleHeight) n |= 0x01
    this.buffer.push(0x1d, 0x21, n)
    return this
  }

  line(text = '') {
    const bytes = this.encoder.encode(String(text) + '\n')
    this.buffer.push(...bytes)
    return this
  }

  divider(char = '-') {
    return this.line(char.repeat(this.maxChars))
  }

  twoColumns(left, right) {
    const l = String(left)
    const r = String(right)
    const space = Math.max(1, this.maxChars - l.length - r.length)
    if (l.length + r.length + 1 > this.maxChars) {
      return this.line(l).align('right').line(r).align('left')
    }
    return this.line(l + ' '.repeat(space) + r)
  }

  feed(lines = 3) {
    this.buffer.push(0x1b, 0x64, lines)
    return this
  }

  rasterImage(rgbaData, width, height) {
    const bytesPerRow = Math.ceil(width / 8)
    const xL = bytesPerRow & 0xff
    const xH = (bytesPerRow >> 8) & 0xff
    const yL = height & 0xff
    const yH = (height >> 8) & 0xff

    // GS v 0 m xL xH yL yH d1...dk
    this.buffer.push(0x1d, 0x76, 0x30, 0x00, xL, xH, yL, yH)
    for (let y = 0; y < height; y += 1) {
      for (let byteIdx = 0; byteIdx < bytesPerRow; byteIdx += 1) {
        let byte = 0
        for (let bit = 0; bit < 8; bit += 1) {
          const x = byteIdx * 8 + bit
          if (x < width) {
            const offset = (y * width + x) * 4
            const alpha = rgbaData[offset + 3]
            const lum = 0.299 * rgbaData[offset] + 0.587 * rgbaData[offset + 1] + 0.114 * rgbaData[offset + 2]
            if (alpha > 128 && lum < 165) {
              byte |= 1 << (7 - bit)
            }
          }
        }
        this.buffer.push(byte)
      }
    }
    return this
  }

  cut() {
    this.buffer.push(0x1d, 0x56, 0x41, 0x03)
    return this
  }

  encode() {
    return new Uint8Array(this.buffer)
  }
}

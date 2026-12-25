import { EscPosEncoder } from './EscPosEncoder'
import { WebBluetoothAdapter } from './WebBluetoothAdapter'
import { BrowserPrintFallbackAdapter } from './BrowserPrintFallbackAdapter'

class PrinterManager {
  constructor() {
    this.paperWidth = '58mm'
    this.bluetoothAdapter = new WebBluetoothAdapter()
    this.fallbackAdapter = new BrowserPrintFallbackAdapter()
  }

  isBluetoothSupported() {
    return this.bluetoothAdapter.isSupported()
  }

  setPaperWidth(width) {
    this.paperWidth = width === '80mm' ? '80mm' : '58mm'
  }

  async connectBluetooth() {
    return this.bluetoothAdapter.connect()
  }

  async reconnect() {
    return this.bluetoothAdapter.reconnect()
  }

  formatCurrency(val) {
    return 'Rp ' + Number(val || 0).toLocaleString('id-ID')
  }

  loadLogoImageData(dataUrl, maxWidth) {
    return new Promise((resolve, reject) => {
      const img = new Image()
      img.crossOrigin = 'anonymous'
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width)
        const w = Math.max(8, Math.floor((img.width * scale) / 8) * 8)
        const h = Math.max(8, Math.round(img.height * (w / img.width)))
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d')
        ctx.fillStyle = '#FFFFFF'
        ctx.fillRect(0, 0, w, h)
        ctx.drawImage(img, 0, 0, w, h)
        resolve({ data: ctx.getImageData(0, 0, w, h).data, width: w, height: h })
      }
      img.onerror = () => reject(new Error('Gagal memuat gambar logo.'))
      img.src = dataUrl
    })
  }

  async buildReceiptBytes(transaction, options = {}) {
    const width = options.paperWidth || this.paperWidth
    const enc = new EscPosEncoder(width).init().align('center')

    if (options.headerType === 'logo' && options.headerLogo) {
      try {
        const maxLogoWidth = width === '80mm' ? 320 : 224
        const imgData = await this.loadLogoImageData(options.headerLogo, maxLogoWidth)
        enc.rasterImage(imgData.data, imgData.width, imgData.height).line('')
      } catch {
        // fallback ke teks header di bawah
      }
    }

    enc
      .bold(true)
      .size(true, false)
      .line(options.headerText || 'KELARAGA ARENA')
      .size(false, false)
      .bold(false)

    enc
      .line(transaction.branch?.name || '')
      .divider()
      .align('left')
      .line(`No: ${transaction.invoice_number || '-'}`)
      .line(`Tgl: ${new Date(transaction.created_at || Date.now()).toLocaleString('id-ID')}`)
      .line(`Plg: ${transaction.customer?.full_name || 'Umum'}`)
      .divider()

    for (const item of transaction.items || []) {
      enc.twoColumns(`${item.item_name} x${item.quantity}`, this.formatCurrency(item.subtotal))
    }

    enc
      .divider()
      .bold(true)
      .twoColumns('TOTAL', this.formatCurrency(transaction.total_amount))
      .bold(false)
      .twoColumns('DIBAYAR', this.formatCurrency(transaction.paid_amount))
      .divider()
      .align('center')

    const footerLines = String(options.footerText || 'Terima kasih atas kunjungan Anda!').split(/\r?\n/)
    for (const line of footerLines) {
      enc.line(line)
    }

    enc.feed(3).cut()
    return enc.encode()
  }

  async testPrint(options = {}) {
    const sample = {
      invoice_number: 'TEST-PRINT-001',
      created_at: new Date().toISOString(),
      branch: { name: 'Test Printer Cabang' },
      customer: { full_name: 'Pelanggan Demo' },
      items: [{ item_name: 'Test Item 58/80mm', quantity: 1, subtotal: 50000 }],
      total_amount: 50000,
      paid_amount: 50000
    }
    return this.printReceipt(sample, options)
  }

  async printReceipt(transaction, options = {}) {
    if (this.bluetoothAdapter.characteristic) {
      const bytes = await this.buildReceiptBytes(transaction, options)
      await this.bluetoothAdapter.write(bytes)
      return { method: 'bluetooth' }
    }

    this.fallbackAdapter.printHtmlReceipt(transaction, options)
    return { method: 'browser_fallback' }
  }
}

export default new PrinterManager()

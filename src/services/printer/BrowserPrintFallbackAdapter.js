export class BrowserPrintFallbackAdapter {
  escapeHtml(text) {
    return String(text ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
  }

  printHtmlReceipt(receiptData, options = {}) {
    const widthMm = options.paperWidth === '80mm' ? '80mm' : '58mm'
    const win = window.open('', '_blank', 'width=420,height=640')
    if (!win) {
      throw new Error('Popup diblokir browser. Izinkan popup untuk mencetak struk.')
    }

    const itemsHtml = (receiptData.items || [])
      .map(
        (item) => `
        <div class="row">
          <span>${this.escapeHtml(item.item_name)} x${item.quantity}</span>
          <span>${Number(item.subtotal).toLocaleString('id-ID')}</span>
        </div>`
      )
      .join('')

    const logoHtml =
      options.headerType === 'logo' && options.headerLogo
        ? `<div class="center"><img src="${options.headerLogo}" alt="Logo" class="logo" /></div>`
        : ''
    const headerTextHtml = `<div class="center bold">${this.escapeHtml(options.headerText || 'KELARAGA ARENA')}</div>`
    const headerHtml = `${logoHtml}${headerTextHtml}`

    const footerText = this.escapeHtml(options.footerText || 'Terima kasih!')

    win.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8" />
        <title>Struk ${this.escapeHtml(receiptData.invoice_number || 'Kelaraga')}</title>
        <style>
          @page { margin: 4mm; size: ${widthMm} auto; }
          body {
            font-family: 'Courier New', monospace;
            width: ${widthMm};
            margin: 0 auto;
            font-size: 12px;
            color: #000;
          }
          .center { text-align: center; }
          .bold { font-weight: bold; }
          .logo { max-width: 75%; max-height: 70px; object-fit: contain; margin-bottom: 4px; }
          .divider { border-top: 1px dashed #000; margin: 6px 0; }
          .row { display: flex; justify-content: space-between; margin: 3px 0; }
          .footer { white-space: pre-line; }
        </style>
      </head>
      <body>
        ${headerHtml}
        <div class="center">${this.escapeHtml(receiptData.branch?.name || '')}</div>
        <div class="divider"></div>
        <div>No: ${this.escapeHtml(receiptData.invoice_number || '-')}</div>
        <div>Tgl: ${new Date(receiptData.created_at || Date.now()).toLocaleString('id-ID')}</div>
        <div>Pelanggan: ${this.escapeHtml(receiptData.customer?.full_name || 'Umum')}</div>
        <div class="divider"></div>
        ${itemsHtml}
        <div class="divider"></div>
        <div class="row bold">
          <span>TOTAL</span>
          <span>Rp ${Number(receiptData.total_amount || 0).toLocaleString('id-ID')}</span>
        </div>
        <div class="row">
          <span>DIBAYAR</span>
          <span>Rp ${Number(receiptData.paid_amount || 0).toLocaleString('id-ID')}</span>
        </div>
        <div class="divider"></div>
        <div class="center footer">${footerText}</div>
      </body>
      </html>
    `)
    win.document.close()
    win.focus()

    const triggerPrint = () => {
      if (win.closed) return
      win.print()
      win.close()
    }

    const logoImg = win.document.querySelector('img.logo')
    if (logoImg && !logoImg.complete) {
      let printed = false
      const done = () => {
        if (printed) return
        printed = true
        setTimeout(triggerPrint, 100)
      }
      logoImg.addEventListener('load', done, { once: true })
      logoImg.addEventListener('error', done, { once: true })
      setTimeout(done, 2000)
    } else {
      setTimeout(triggerPrint, 250)
    }
  }
}

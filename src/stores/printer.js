import { defineStore } from 'pinia'
import printerManager from 'src/services/printer/PrinterManager'
import { useBusinessStore } from './business'

export const usePrinterStore = defineStore('printer', {
  state: () => ({
    paperWidth: localStorage.getItem('kr_printer_width') || '58mm',
    useProfileLogo: localStorage.getItem('kr_printer_use_profile_logo') === 'true',
    headerText: localStorage.getItem('kr_printer_header') || 'KELARAGA ARENA',
    footerText: localStorage.getItem('kr_printer_footer') || 'Terima kasih atas kunjungan Anda!',
    connected: false,
    deviceName: null,
    mode: printerManager.isBluetoothSupported() ? 'bluetooth' : 'browser_fallback',
    lastError: null
  }),

  actions: {
    setPaperWidth(width) {
      this.paperWidth = width
      localStorage.setItem('kr_printer_width', width)
      printerManager.setPaperWidth(width)
    },

    setTemplate({ useProfileLogo, headerText, footerText }) {
      this.useProfileLogo = Boolean(useProfileLogo)
      this.headerText = headerText ?? ''
      this.footerText = footerText ?? ''
      localStorage.setItem('kr_printer_use_profile_logo', String(this.useProfileLogo))
      localStorage.setItem('kr_printer_header', this.headerText)
      localStorage.setItem('kr_printer_footer', this.footerText)
    },

    async connectBluetooth() {
      this.lastError = null
      try {
        const info = await printerManager.connectBluetooth()
        this.connected = true
        this.deviceName = info.name || 'Bluetooth Printer'
        this.mode = 'bluetooth'
        return info
      } catch (err) {
        this.lastError = err.message
        throw err
      }
    },

    async reconnect() {
      this.lastError = null
      try {
        const info = await printerManager.reconnect()
        this.connected = info.connected
        this.deviceName = info.name
        return info
      } catch (err) {
        this.lastError = err.message
        throw err
      }
    },

    getTemplateOptions() {
      const businessStore = useBusinessStore()
      const profileLogo = businessStore.currentBusiness?.logo_url || ''
      return {
        paperWidth: this.paperWidth,
        headerType: this.useProfileLogo && profileLogo ? 'logo' : 'text',
        headerText: this.headerText,
        headerLogo: this.useProfileLogo ? profileLogo : '',
        footerText: this.footerText
      }
    },

    async testPrint() {
      this.lastError = null
      try {
        await printerManager.testPrint(this.getTemplateOptions())
      } catch (err) {
        this.lastError = err.message
        throw err
      }
    },

    async printReceipt(transaction) {
      this.lastError = null
      try {
        await printerManager.printReceipt(transaction, this.getTemplateOptions())
      } catch (err) {
        this.lastError = err.message
        throw err
      }
    }
  }
})

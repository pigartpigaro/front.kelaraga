const PRINTER_SERVICES = [
  '000018f0-0000-1000-8000-00805f9b34fb',
  'e7810a71-73ae-499d-8c15-faa9aef0c3f2',
  '49535343-fe7d-4ae5-8fa9-9fafd205e455'
]

export class WebBluetoothAdapter {
  constructor() {
    this.device = null
    this.characteristic = null
  }

  isSupported() {
    return typeof navigator !== 'undefined' && 'bluetooth' in navigator
  }

  async connect() {
    if (!this.isSupported()) {
      throw new Error('Web Bluetooth tidak didukung oleh browser ini. Gunakan Chrome/Edge/Android Chrome melalui HTTPS.')
    }

    const device = await navigator.bluetooth.requestDevice({
      acceptAllDevices: true,
      optionalServices: PRINTER_SERVICES
    })

    this.device = device
    return this.establishGatt(device)
  }

  async reconnect() {
    if (!this.device) {
      throw new Error('Belum ada perangkat printer yang terhubung sebelumnya.')
    }
    return this.establishGatt(this.device)
  }

  async establishGatt(device) {
    const server = await device.gatt.connect()
    const services = await server.getPrimaryServices()

    for (const service of services) {
      const chars = await service.getCharacteristics()
      const writable = chars.find((c) => c.properties.write || c.properties.writeWithoutResponse)
      if (writable) {
        this.characteristic = writable
        return {
          connected: true,
          name: device.name || 'Bluetooth Printer'
        }
      }
    }

    throw new Error('Karakteristik tulis ESC/POS tidak ditemukan pada perangkat Bluetooth ini.')
  }

  async write(uint8Array) {
    if (!this.characteristic) {
      throw new Error('Printer Bluetooth belum terhubung.')
    }

    const chunkSize = 20
    for (let i = 0; i < uint8Array.length; i += chunkSize) {
      const chunk = uint8Array.slice(i, i + chunkSize)
      if (this.characteristic.properties.writeWithoutResponse) {
        await this.characteristic.writeValueWithoutResponse(chunk)
      } else {
        await this.characteristic.writeValue(chunk)
      }
    }
  }
}

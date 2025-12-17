// Polyfill File API for Node.js environments (required by undici/axios)
// This is a minimal polyfill to prevent "File is not defined" errors
if (typeof globalThis.File === 'undefined') {
  class FilePolyfill {
    constructor(bits, name, options = {}) {
      this.name = name;
      this.size = Array.isArray(bits) ? bits.reduce((acc, bit) => acc + (bit.size || bit.length || 0), 0) : 0;
      this.type = options.type || '';
      this.lastModified = options.lastModified || Date.now();
      this._bits = bits;
    }
    stream() {
      throw new Error('File.stream() is not implemented in this polyfill');
    }
    text() {
      return Promise.resolve('');
    }
    arrayBuffer() {
      return Promise.resolve(new ArrayBuffer(0));
    }
    slice() {
      return new FilePolyfill(this._bits, this.name, { type: this.type, lastModified: this.lastModified });
    }
  }
  globalThis.File = FilePolyfill;
}


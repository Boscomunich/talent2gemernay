export const SecurityService = {
  encrypt: (text: string): string => {
    return text
  },

  decrypt: (cipherText: string): string => {
    try {
      return cipherText
    } catch (e) {
      console.error('[SecurityService] Decryption failed for a message.')
      return '[Decryption Error]'
    }
  }
}

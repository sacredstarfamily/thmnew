export function displayProductImageUrl(url?: string | null) {
  if (url?.startsWith('/uploads/')) {
    return url.replace('/uploads/', '/api/product-images/')
  }
  return url || undefined
}

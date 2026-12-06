const longestSide = 1800

export async function prepareGalleryImage(file) {
  if (!file?.size) throw new Error('Choose a photo to upload.')
  if (file.size > 35_000_000) throw new Error('Choose an image smaller than 35 MB.')
  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = url
    await image.decode().catch(() => { throw new Error('This photo could not be opened. Try a JPEG, PNG, or WebP image.') })
    const scale = Math.min(1, longestSide / Math.max(image.naturalWidth, image.naturalHeight))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
    const context = canvas.getContext('2d')
    if (!context) throw new Error('This browser could not prepare the photo.')
    context.fillStyle = 'white'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    let data = canvas.toDataURL('image/webp', .83)
    if (!data.startsWith('data:image/webp;')) data = canvas.toDataURL('image/jpeg', .82)
    const [header, encoded] = data.split(',')
    return { image: encoded, contentType: header.includes('webp') ? 'image/webp' : 'image/jpeg',
      width: canvas.width, height: canvas.height }
  } finally {
    URL.revokeObjectURL(url)
  }
}

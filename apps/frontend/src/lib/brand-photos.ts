/**
 * Fotos de prueba de Unsplash para la portada, enlazadas sin descargarlas.
 * Deben reemplazarse por fotos propias en Cloudinary antes de publicar.
 */
function buildPhotoUrl(photoIdentifier: string): string {
  return `https://images.unsplash.com/photo-${photoIdentifier}?auto=format&fit=crop&w=2400&q=80`;
}

export const brandPhotos = {
  coast: buildPhotoUrl("1660521844005-015733ce411e"),
  valley: buildPhotoUrl("1559160543-5367440e945b"),
  house: buildPhotoUrl("1600585154340-be6161a56a0c"),
  apartment: buildPhotoUrl("1615874959474-d609969a20ed"),
  office: buildPhotoUrl("1497366811353-6870744d04b2"),
  land: buildPhotoUrl("1559160671-9b96f0e622d6"),
} as const;

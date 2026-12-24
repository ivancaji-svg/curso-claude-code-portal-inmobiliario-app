/**
 * Fotos de prueba de Unsplash, enlazadas sin descargarlas. La primera de cada
 * propiedad es la principal. La propiedad sin publicar no tiene fotos.
 */
const photoIdentifiersByPropertyId: Record<string, string[]> = {
  "5eed0000-0000-4000-8000-000000000001": [
    "1560448204-e02f11c3d0e2",
    "1484154218962-a197022b5858",
    "1505693416388-ac5ce068fe85",
  ],
  "5eed0000-0000-4000-8000-000000000002": [
    "1522708323590-d24dbb6b0267",
    "1552321554-5fefe8c9ef14",
  ],
  "5eed0000-0000-4000-8000-000000000003": [
    "1600607687939-ce8a6c25118c",
    "1507089947368-19c1da9775ae",
    "1584622650111-993a426fbf0a",
  ],
  "5eed0000-0000-4000-8000-000000000004": [
    "1497366811353-6870744d04b2",
    "1497366216548-37526070297c",
  ],
  "5eed0000-0000-4000-8000-000000000005": [
    "1600596542815-ffad4c1539a9",
    "1600566753086-00f18fb6b3ea",
    "1540518614846-7eded433c457",
  ],
  "5eed0000-0000-4000-8000-000000000006": [
    "1600047509807-ba8f99d2cdde",
    "1560185007-cde436f6a4d0",
    "1615874959474-d609969a20ed",
  ],
  "5eed0000-0000-4000-8000-000000000007": [
    "1600607687920-4e2a09cf159d",
    "1502005229762-cf1b2da7c5d6",
    "1618221195710-dd6b41faaea6",
  ],
  "5eed0000-0000-4000-8000-000000000008": [
    "1493809842364-78817add7ffb",
    "1545324418-cc1a3fa10c00",
  ],
  "5eed0000-0000-4000-8000-000000000009": [
    "1502672260266-1c1ef2d93688",
    "1580216643062-cf460548a66a",
  ],
  "5eed0000-0000-4000-8000-000000000010": [
    "1568729670692-0d2de9a3c027",
  ],
  "5eed0000-0000-4000-8000-000000000011": [
    "1441986300917-64674bd600d8",
  ],
  "5eed0000-0000-4000-8000-000000000012": [
    "1523217582562-09d0def993a6",
    "1600210492486-724fe5c67fb0",
  ],
  "5eed0000-0000-4000-8000-000000000013": [
    "1497366754035-f200968a6e72",
    "1524758631624-e2822e304c36",
  ],
  "5eed0000-0000-4000-8000-000000000014": [
    "1763762626519-e096aa376ba9",
    "1764582329312-60420c2da268",
  ],
  "5eed0000-0000-4000-8000-000000000015": [
    "1559160671-9b96f0e622d6",
  ],
  "5eed0000-0000-4000-8000-000000000016": [
    "1600566753190-17f0baa2a6c3",
    "1536376072261-38c75010e6c9",
  ],
  "5eed0000-0000-4000-8000-000000000017": [
    "1500382017468-9049fed747ef",
  ],
};

export const seedImages = Object.entries(photoIdentifiersByPropertyId).flatMap(
  ([propertyId, photoIdentifiers]) =>
    photoIdentifiers.map((photoIdentifier, position) => ({
      propertyId,
      url: `https://images.unsplash.com/photo-${photoIdentifier}?auto=format&fit=crop&w=2000&q=80`,
      // No existe en Cloudinary: el prefijo identifica las fotos de prueba.
      publicId: `seed/${propertyId}/${position}`,
      position,
      isPrimary: position === 0,
    })),
);

type ProjectWithCover = {
  slug: string;
  cover_image_url: string;
  cover_image_alt: string;
};

const localProjectPosters: Record<string, { src: string; alt: string }> = {
  "ai-travel-itinerary": {
    src: "/projects/posters/ai-travel-itinerary-poster.jpg",
    alt: "AI Travel Itinerary poster showing connected destination photographs across a travel map with measured cost reduction and automated test coverage",
  },
  katamata: {
    src: "/projects/posters/katamata-poster-v5.png",
    alt: "KataMata poster showing how everyday signs, menus, and labels become saved vocabulary through the scan, translation, and recent-word interfaces",
  },
  "ai-home-companion": {
    src: "/projects/posters/ai-home-companion-poster-v6.png",
    alt: "AI Home Companion backend architecture poster showing chat and voice requests routed through FastAPI, Gemini, feature tools, and real-time WebSockets",
  },
  "australian-company-profile-website": {
    src: "/projects/posters/cutting-edge-correction-poster-v3.jpg",
    alt: "Cutting Edge Correction poster showing the official logo, vehicle detailing, and the live website",
  },
  "ai-yoga-instructor": {
    src: "/projects/posters/yogain-poster-v2.jpg",
    alt: "Yogain poster showing camera-based recognition for five yoga poses",
  },
  "rice-leaf-disease-classification": {
    src: "/projects/posters/rice-leaf-disease-poster-v2.jpg",
    alt: "Rice leaf disease classification poster comparing VGG16 and EfficientNet-B7 across three disease classes",
  },
  "ai-transaction-tracker": {
    src: "/projects/posters/ai-transaction-tracker-poster-v2.jpg",
    alt: "AI Transaction Tracker poster showing bank text transformed into structured transaction categories",
  },
};

/**
 * Use the portfolio's local poster artwork while preserving the database as the
 * source of truth for every other project field. Projects without a local
 * poster (currently Sendy) keep their existing database image.
 */
export function withLocalProjectPoster<T extends ProjectWithCover>(
  project: T
): T {
  const poster = localProjectPosters[project.slug];

  return poster
    ? {
        ...project,
        cover_image_url: poster.src,
        cover_image_alt: poster.alt,
      }
    : project;
}

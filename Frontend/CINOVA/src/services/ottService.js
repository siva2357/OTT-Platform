import { CONTENT_CATALOG, STUDIO_HUBS, SUBSCRIPTION_PLANS } from '../data/catalog';

/**
 * CINOVA Frontend API Service Layer
 * ---------------------------------
 * Designed for seamless migration from local mock catalog to your
 * full-stack OTT microservices backend (API Gateway -> Catalog / Playback / RecSys).
 *
 * Flip USE_MOCK = false and configure VITE_API_BASE_URL when connecting your backend.
 */
const USE_MOCK = true;
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1';

export const ottService = {
  /** GET /api/v1/catalog?kidsMode={boolean} */
  getCatalog({ kidsMode = false } = {}) {
    if (!USE_MOCK) {
      return fetch(`${API_BASE_URL}/catalog?kidsMode=${kidsMode}`).then((r) => r.json());
    }
    return kidsMode
      ? CONTENT_CATALOG.filter((item) => item.isKidsSafe)
      : CONTENT_CATALOG;
  },

  /** GET /api/v1/home/hero */
  getHeroTitles({ kidsMode = false } = {}) {
    const pool = this.getCatalog({ kidsMode });
    if (kidsMode) {
      return pool.slice(0, 3);
    }
    return pool.filter((item) => item.isHero);
  },

  /** GET /api/v1/catalog/:id */
  getTitleById(id) {
    return CONTENT_CATALOG.find((item) => item.id === id) || null;
  },

  /** GET /api/v1/recommendations/:id */
  getSimilarTitles(title, { kidsMode = false } = {}) {
    if (!title) return [];
    const pool = this.getCatalog({ kidsMode }).filter((item) => item.id !== title.id);
    const scored = pool.map((item) => {
      const sharedGenres = item.genres.filter((g) => title.genres.includes(g)).length;
      const sameType = item.type === title.type ? 1 : 0;
      return { item, score: sharedGenres * 2 + sameType };
    });
    return scored
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
      .map((s) => s.item);
  },

  /** GET /api/v1/search?q=&genre=&language=&type= */
  searchCatalog({ query = '', genre = 'All', language = 'All', type = 'All', kidsMode = false } = {}) {
    const q = query.trim().toLowerCase();
    return this.getCatalog({ kidsMode }).filter((item) => {
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.genres.some((g) => g.toLowerCase().includes(q)) ||
        item.languages.some((l) => l.toLowerCase().includes(q)) ||
        item.cast?.some((c) => c.name.toLowerCase().includes(q));

      const matchesGenre =
        genre === 'All' ||
        item.genres.some((g) => g.toLowerCase().includes(genre.toLowerCase()));

      const matchesLanguage =
        language === 'All' || item.languages.includes(language);

      const matchesType =
        type === 'All' ||
        (type === 'originals' ? item.isOriginal : item.type === type);

      return matchesQuery && matchesGenre && matchesLanguage && matchesType;
    });
  },

  getStudioHubs() {
    return STUDIO_HUBS;
  },

  getSubscriptionPlans() {
    return SUBSCRIPTION_PLANS;
  },

  getHomeShelves({ kidsMode = false } = {}) {
    const items = this.getCatalog({ kidsMode });
    if (kidsMode) {
      return [
        {
          id: 'kids-featured',
          title: 'Sparkle Originals & Magic',
          subtitle: 'Handpicked U-rated adventures',
          items: items.filter((i) => i.type === 'kids'),
          variant: 'poster',
        },
        {
          id: 'kids-family',
          title: 'Family Movies & Live Arena',
          subtitle: 'Safe for everyone in the living room',
          items,
          variant: 'landscape',
        },
      ];
    }

    return [
      {
        id: 'trending-originals',
        title: 'CINOVA Originals',
        subtitle: 'Exclusive 4K Dolby Vision premieres',
        items: items.filter((i) => i.isOriginal),
        variant: 'poster',
      },
      {
        id: 'live-sports-action',
        title: 'Live Sports & High-Octane Action',
        subtitle: 'Zero-latency arenas & blockbuster thrills',
        items: items.filter(
          (i) => i.type === 'sports' || i.genres.includes('Action') || i.genres.includes('Thriller')
        ),
        variant: 'landscape',
      },
      {
        id: 'indian-multilingual',
        title: 'Indian Stories & Multilingual Hits',
        subtitle: 'Hindi • Tamil • Telugu • Marathi • Malayalam',
        items: items.filter((i) => i.languages.includes('Hindi')),
        variant: 'poster',
      },
      {
        id: 'scifi-fantasy',
        title: 'Sci-Fi, Space & Mystery Worlds',
        subtitle: 'Mind-bending journeys in IMAX Enhanced',
        items: items.filter(
          (i) =>
            i.genres.includes('Sci-Fi') ||
            i.genres.includes('Epic Fantasy') ||
            i.genres.includes('Mystery')
        ),
        variant: 'poster',
      },
      {
        id: 'kids-family-row',
        title: 'Kids & Family Corner',
        subtitle: 'Animated worlds & heartwarming stories',
        items: items.filter((i) => i.isKidsSafe),
        variant: 'poster',
      },
    ];
  },
};

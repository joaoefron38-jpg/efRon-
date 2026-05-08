const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
// Fallback token provided by user
const DEFAULT_TOKEN = 'eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiJkMjE5ZTJmMGZlMzRkYzhjMjNkNmE4ZWNjZTU3NWY5NCIsIm5iZiI6MTc3ODAwNDk5MC45NjQsInN1YiI6IjY5ZmEzM2ZlOGE1ZTNlZDgyZDM1ZmQ3NyIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.ArBev3K2VIhSzWP-eXQtnWTFoVrVrAc1aLoyuNwusHE';

const TMDB_TOKEN = (typeof process !== 'undefined' && process.env.VITE_TMDB_TOKEN) || DEFAULT_TOKEN;

async function fetchTMDB(endpoint: string) {
  try {
    const separator = endpoint.includes('?') ? '&' : '?';
    const response = await fetch(`${TMDB_BASE_URL}${endpoint}${separator}language=pt-BR`, {
      headers: {
        Authorization: `Bearer ${TMDB_TOKEN}`,
        'Content-Type': 'application/json;charset=utf-8',
      },
    });

    if (!response.ok) {
      let errorDetail = '';
      try {
        const body = await response.json();
        errorDetail = body.status_message || JSON.stringify(body);
      } catch {
        errorDetail = response.statusText || 'Unknown Error';
      }
      throw new Error(`TMDB API Error (${response.status}): ${errorDetail}`);
    }

    return response.json();
  } catch (error) {
    console.error('TMDb Fetch Error:', error);
    throw error;
  }
}

export const tmdbService = {
  getTrending: () => fetchTMDB('/trending/all/week'),
  getPopularMovies: () => fetchTMDB('/movie/popular'),
  getPopularTV: () => fetchTMDB('/tv/popular'),
  getDetails: (type: 'movie' | 'tv', id: string) => fetchTMDB(`/${type}/${id}`),
  getCredits: (type: 'movie' | 'tv', id: string) => fetchTMDB(`/${type}/${id}/credits`),
  getRecommendations: (type: 'movie' | 'tv', id: string) => fetchTMDB(`/${type}/${id}/recommendations`),
  getVideos: (type: 'movie' | 'tv', id: string) => fetchTMDB(`/${type}/${id}/videos`),
  search: (query: string) => fetchTMDB(`/search/multi?query=${encodeURIComponent(query)}`),
  getImageUrl: (path: string, size: string = 'w500') => path ? `https://image.tmdb.org/t/p/${size}${path}` : null,
  getStreamUrl: (type: 'movie' | 'tv', id: string, serverIndex: number = 0, season?: number, episode?: number) => {
    const category = type === 'movie' ? 'filme' : 'serie';
    
    // Server URLs
    const servers = [
      // Server 1 (VIP)
      type === 'tv' && season !== undefined && episode !== undefined 
        ? `https://myembed.biz/serie/${id}/${season}/${episode}`
        : `https://myembed.biz/${category}/${id}`,
      
      // Server 2 (Vidsrc)
      type === 'tv' && season !== undefined && episode !== undefined
        ? `https://vidsrc.to/embed/tv/${id}/${season}/${episode}`
        : `https://vidsrc.to/embed/movie/${id}`,
        
      // Server 3 (SuperEmbed/Alternative)
      type === 'tv' && season !== undefined && episode !== undefined
        ? `https://vidsrc.me/embed/tv?tmdb=${id}&sea=${season}&epi=${episode}`
        : `https://vidsrc.me/embed/movie?tmdb=${id}`
    ];

    return servers[serverIndex] || servers[0];
  }
};

import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { Search, Home as HomeIcon, Play, Info, ChevronRight, ChevronLeft, LogOut, Volume2, VolumeX, Maximize, Pause } from 'lucide-react';
import { tmdbService } from './services/tmdb';
import { cn } from './lib/utils';
import ReactPlayer from 'react-player';
const AnyPlayer = ReactPlayer as any;

// --- Splash Activity ---
function Splash() {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate('/home');
    }, 2000);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black flex items-center justify-center z-50"
    >
      <motion.h1
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="text-netflix-red text-6xl font-bold tracking-tighter"
      >
        efRon CinE
      </motion.h1>
    </motion.div>
  );
}

// --- Components ---

function VideoPlayer({ url, onClose, title }: { url: string; onClose: () => void; title: string }) {
  const [playing, setPlaying] = useState(true);
  const [volume, setVolume] = useState(0.8);
  const [muted, setMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleFullscreen = () => {
    const elem = document.getElementById('player-container');
    if (!isFullscreen) {
      if (elem?.requestFullscreen) {
        elem.requestFullscreen();
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
    setIsFullscreen(!isFullscreen);
  };

  const isEmbed = !url.includes('youtube.com') && !url.includes('vimeo.com') && !url.includes('youtu.be');

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      id="player-container"
      className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center"
    >
      {/* Upper Controls */}
      <div className="absolute top-0 w-full p-4 md:p-8 flex items-center justify-between bg-gradient-to-b from-black/80 to-transparent z-20 transition-opacity duration-300">
        <div className="flex items-center gap-4">
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <ChevronLeft size={32} />
          </button>
          <h2 className="text-xl md:text-2xl font-bold line-clamp-1">{title}</h2>
        </div>
      </div>

      {/* Actual Player */}
      <div className="w-full h-full relative group flex items-center justify-center">
        {!isEmbed ? (
          <AnyPlayer
            url={url}
            playing={playing}
            volume={volume}
            muted={muted}
            width="100%"
            height="100%"
            onEnded={onClose}
          />
        ) : (
          <iframe
            src={url}
            className="w-full h-full border-none"
            allow="autoplay; fullscreen"
          />
        )}

        {/* Overlay Controls (for ReactPlayer sources / Trailers) */}
        {!isEmbed && (
          <div className="absolute inset-x-0 bottom-0 p-4 md:p-12 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col gap-4 z-20">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-6">
                <button 
                  onClick={() => setPlaying(!playing)} 
                  className="p-2 hover:text-netflix-red transition-all transform active:scale-90"
                >
                  {playing ? <Pause size={36} fill="currentColor" /> : <Play size={36} fill="currentColor" />}
                </button>
                <div className="flex items-center gap-4">
                  <button onClick={() => setMuted(!muted)} className="hover:text-netflix-red transition-colors">
                    {muted || volume === 0 ? <VolumeX size={28} /> : <Volume2 size={28} />}
                  </button>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={volume}
                    onChange={(e) => {
                      setVolume(parseFloat(e.target.value));
                      if(parseFloat(e.target.value) > 0) setMuted(false);
                    }}
                    className="w-24 md:w-32 h-1.5 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-netflix-red"
                  />
                </div>
              </div>
              <button 
                onClick={toggleFullscreen} 
                className="p-2 hover:text-netflix-red transition-all transform active:scale-90"
              >
                <Maximize size={28} />
              </button>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
function Navbar() {
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 0);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={cn(
      "fixed top-0 w-full z-40 transition-colors duration-300 flex items-center justify-between px-4 md:px-12 py-4",
      isScrolled ? "bg-netflix-black" : "bg-transparent bg-gradient-to-b from-black/80 to-transparent"
    )}>
      <div className="flex items-center gap-8">
        <h1
          onClick={() => navigate('/home')}
          className="text-netflix-red text-2xl md:text-3xl font-bold cursor-pointer tracking-tighter"
        >
          efRon CinE
        </h1>
        <div className="hidden md:flex items-center gap-6 text-sm text-gray-200">
          <span className="cursor-pointer hover:text-white transition-colors" onClick={() => navigate('/home')}>Início</span>
          <span className="cursor-pointer hover:text-white transition-colors">Filmes</span>
          <span>Séries</span>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <Search
          className="w-6 h-6 cursor-pointer hover:text-gray-300"
          onClick={() => navigate('/search')}
        />
        <div className="w-8 h-8 bg-netflix-red rounded-sm flex items-center justify-center text-xs font-bold">
          E
        </div>
      </div>
    </nav>
  );
}

function MovieRow({ title, fetcher, type = 'movie' }: { title: string; fetcher: () => Promise<any>; type?: 'movie' | 'tv' }) {
  const [data, setData] = useState<any[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetcher().then(res => setData(res.results || []));
  }, [fetcher]);

  return (
    <div className="space-y-4 py-4 px-4 md:px-12">
      <h2 className="text-xl md:text-2xl font-semibold text-white/90">{title}</h2>
      <div className="flex gap-3 overflow-x-auto no-scrollbar scroll-smooth pb-4">
        {data.map((item) => (
          <motion.div
            key={item.id}
            whileHover={{ scale: 1.05 }}
            onClick={() => navigate(`/details/${item.media_type || type}/${item.id}`)}
            className="flex-none w-32 md:w-48 cursor-pointer group"
          >
            <div className="aspect-[2/3] relative rounded-md overflow-hidden bg-netflix-dark">
              <img
                src={tmdbService.getImageUrl(item.poster_path) || ''}
                alt={item.title || item.name}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Play className="fill-white" />
              </div>
            </div>
            <p className="mt-2 text-sm text-gray-400 font-medium line-clamp-1 group-hover:text-white transition-colors">
              {item.title || item.name}
            </p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

// --- MainActivity (Home) ---
function Home() {
  const [hero, setHero] = useState<any>(null);
  const [favorites, setFavorites] = useState<any[]>([]);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    tmdbService.getTrending().then(res => {
      if (res.results && res.results.length > 0) {
        setHero(res.results[0]);
      }
    });
  }, []);

  useEffect(() => {
    // Refresh favorites whenever we land on home
    const favs = JSON.parse(localStorage.getItem('efron_favorites') || '[]');
    setFavorites(favs);
  }, [location.key]);

  return (
    <div className="pb-24">
      <Navbar />

      {/* Hero Section */}
      <section className="relative h-[80vh] md:h-[90vh] w-full">
        {hero && (
          <>
            <div className="absolute inset-0">
              <img
                src={tmdbService.getImageUrl(hero.backdrop_path, 'original') || ''}
                alt={hero.title || hero.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-netflix-black via-netflix-black/40 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-r from-netflix-black/80 via-transparent to-transparent" />
            </div>

            <div className="absolute bottom-1/4 left-4 md:left-12 space-y-6 max-w-2xl">
              <motion.h1
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="text-4xl md:text-7xl font-bold leading-tight"
              >
                {hero.title || hero.name}
              </motion.h1>
              <motion.p
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.1 }}
                className="text-sm md:text-lg text-gray-300 line-clamp-3 md:line-clamp-4 font-medium"
              >
                {hero.overview}
              </motion.p>
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="flex items-center gap-4 pt-4"
              >
                <button
                  onClick={() => navigate(`/details/${hero.media_type || 'movie'}/${hero.id}`)}
                  className="bg-white text-black px-8 py-2 md:px-10 md:py-3 rounded flex items-center gap-2 font-bold hover:bg-white/80 transition-colors shadow-lg"
                >
                  <Play className="fill-black" size={24} /> Assistir
                </button>
                <button
                  onClick={() => navigate(`/details/${hero.media_type || 'movie'}/${hero.id}`)}
                  className="bg-gray-500/40 text-white px-8 py-2 md:px-10 md:py-3 rounded flex items-center gap-2 font-bold hover:bg-gray-500/30 transition-colors backdrop-blur-md border border-white/5"
                >
                  <Info size={24} /> Mais Informações
                </button>
              </motion.div>
            </div>
          </>
        )}
      </section>

      {/* Movie Rows */}
      <div className="-mt-32 relative z-20 space-y-8">
        {favorites.length > 0 && (
          <div className="space-y-4 py-4 px-4 md:px-12">
            <h2 className="text-xl md:text-2xl font-semibold text-white/90">Minha Lista</h2>
            <div className="flex gap-3 overflow-x-auto no-scrollbar scroll-smooth pb-4">
              {favorites.map((item) => (
                <motion.div
                  key={item.id}
                  whileHover={{ scale: 1.05 }}
                  onClick={() => navigate(`/details/${item.type}/${item.id}`)}
                  className="flex-none w-32 md:w-48 cursor-pointer group"
                >
                  <div className="aspect-[2/3] relative rounded-md overflow-hidden bg-netflix-dark shadow-xl">
                    <img
                      src={tmdbService.getImageUrl(item.poster_path) || ''}
                      alt={item.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <Play className="fill-white" />
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}
        <MovieRow title="Tendências da Semana" fetcher={tmdbService.getTrending} />
        <MovieRow title="Filmes Populares" fetcher={tmdbService.getPopularMovies} type="movie" />
        <MovieRow title="Séries Populares" fetcher={tmdbService.getPopularTV} type="tv" />
      </div>
    </div>
  );
}

// --- DetailsActivity ---
function Details() {
  const { type, id } = useLocation().pathname.split('/').slice(-2).reduce((acc, _, i, arr) => {
    return { type: arr[0] as 'movie' | 'tv', id: arr[1] };
  }, {} as { type: 'movie' | 'tv'; id: string });

  const [movie, setMovie] = useState<any>(null);
  const [trailers, setTrailers] = useState<any[]>([]);
  const [cast, setCast] = useState<any[]>([]);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [serverIndex, setServerIndex] = useState(0);
  const [showPlayer, setShowPlayer] = useState(false);
  const [playerUrl, setPlayerUrl] = useState('');
  const [season, setSeason] = useState(1);
  const [episode, setEpisode] = useState(1);
  const [isFavorite, setIsFavorite] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if favorite
    const favorites = JSON.parse(localStorage.getItem('efron_favorites') || '[]');
    setIsFavorite(favorites.some((f: any) => f.id === id));

    tmdbService.getDetails(type, id).then(setMovie);
    tmdbService.getCredits(type, id).then(res => setCast(res.cast?.slice(0, 10) || []));
    tmdbService.getRecommendations(type, id).then(res => setRecommendations(res.results?.slice(0, 10) || []));
    tmdbService.getVideos(type, id).then(res => {
      const youtubeTrailers = res.results?.filter((v: any) => v.site === 'YouTube' && (v.type === 'Trailer' || v.type === 'Teaser' || v.type === 'Clip')) || [];
      setTrailers(youtubeTrailers);
    });
    window.scrollTo(0, 0);
  }, [type, id]);

  const toggleFavorite = () => {
    const favorites = JSON.parse(localStorage.getItem('efron_favorites') || '[]');
    if (isFavorite) {
      const newFavs = favorites.filter((f: any) => f.id !== id);
      localStorage.setItem('efron_favorites', JSON.stringify(newFavs));
    } else {
      favorites.push({ id, type, title: movie.title || movie.name, poster_path: movie.poster_path });
      localStorage.setItem('efron_favorites', JSON.stringify(favorites));
    }
    setIsFavorite(!isFavorite);
  };

  if (!movie) return <div className="h-screen bg-black" />;

  const streamUrl = tmdbService.getStreamUrl(type, id, serverIndex, season, episode);
  const trailerUrl = trailers.length > 0 ? `https://www.youtube.com/watch?v=${trailers[0].key}` : '';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-netflix-black"
    >
      <Navbar />
      
      <AnimatePresence>
        {showPlayer && (
          <VideoPlayer 
            url={playerUrl} 
            onClose={() => setShowPlayer(false)} 
            title={movie.title || movie.name} 
          />
        )}
      </AnimatePresence>

      <div className="absolute top-20 left-4 md:left-12 z-30">
        <button 
          onClick={() => navigate(-1)} 
          className="flex items-center gap-2 bg-black/40 hover:bg-black/60 text-white px-3 py-1.5 rounded-full backdrop-blur-md border border-white/10 transition-all active:scale-95 group"
        >
          <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
          <span className="text-sm font-bold pr-1">Voltar</span>
        </button>
      </div>

      <div className="relative h-[60vh] md:h-[75vh]">
        <img
          src={tmdbService.getImageUrl(movie.backdrop_path, 'original') || ''}
          alt={movie.title || movie.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-netflix-black via-netflix-black/20 to-transparent" />
      </div>

      <div className="px-4 md:px-24 -mt-32 relative z-10 grid grid-cols-1 md:grid-cols-[300px_1fr] gap-12 pb-24 text-white">
        <div className="hidden md:block shadow-2xl rounded-lg overflow-hidden border border-white/10">
          <img
            src={tmdbService.getImageUrl(movie.poster_path) || ''}
            alt={movie.title || movie.name}
            className="w-full"
          />
        </div>

        <div className="space-y-6">
          <h1 className="text-4xl md:text-6xl font-bold">{movie.title || movie.name}</h1>
          <div className="flex flex-wrap items-center gap-4 text-sm font-semibold text-gray-400">
            <span className="text-green-500">{(movie.vote_average * 10).toFixed(0)}% Relevante</span>
            <span>{movie.release_date?.split('-')[0] || movie.first_air_date?.split('-')[0]}</span>
            {movie.runtime && <span>{movie.runtime}m</span>}
            {movie.number_of_seasons && <span>{movie.number_of_seasons} Temporadas</span>}
            <span className="border border-gray-500 px-2 rounded text-[10px]">HD</span>
          </div>
          <p className="text-lg md:text-xl text-gray-200 leading-relaxed max-w-3xl">
            {movie.overview}
          </p>

          {type === 'tv' && (
            <div className="flex items-center gap-6 bg-netflix-dark/50 p-4 rounded-lg border border-white/10 w-fit backdrop-blur-sm">
              <div className="flex flex-col gap-1">
                <label className="text-[10px] uppercase text-gray-500 font-bold tracking-widest">Temporada</label>
                <div className="flex items-center gap-2">
                  <button onClick={() => setSeason(Math.max(1, season - 1))} className="p-1 hover:bg-white/10 rounded transition-colors text-gray-400"><ChevronLeft size={16} /></button>
                  <span className="text-xl font-bold min-w-[1.5rem] text-center">{season}</span>
                  <button onClick={() => setSeason(season + 1)} className="p-1 hover:bg-white/10 rounded transition-colors text-gray-400"><ChevronRight size={16} /></button>
                </div>
              </div>
              <div className="w-px h-8 bg-white/10 mx-2" />
              <div className="flex flex-col gap-1">
                <label className="text-[10px] uppercase text-gray-500 font-bold tracking-widest">Episódio</label>
                <div className="flex items-center gap-2">
                  <button onClick={() => setEpisode(Math.max(1, episode - 1))} className="p-1 hover:bg-white/10 rounded transition-colors text-gray-400"><ChevronLeft size={16} /></button>
                  <span className="text-xl font-bold min-w-[1.5rem] text-center">{episode}</span>
                  <button onClick={() => setEpisode(episode + 1)} className="p-1 hover:bg-white/10 rounded transition-colors text-gray-400"><ChevronRight size={16} /></button>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-4">
            <h3 className="text-[10px] uppercase text-gray-500 font-bold tracking-widest pl-1">Escolha o Servidor</h3>
            <div className="flex flex-wrap gap-2">
              {['VIP Player', 'Servidor 2', 'Servidor 3'].map((name, idx) => (
                <button
                  key={name}
                  onClick={() => setServerIndex(idx)}
                  className={cn(
                    "px-4 py-2 rounded-md text-sm font-bold border transition-all active:scale-95",
                    serverIndex === idx 
                      ? "bg-netflix-red border-netflix-red text-white shadow-lg shadow-netflix-red/20" 
                      : "bg-white/5 border-white/10 text-gray-400 hover:bg-white/10"
                  )}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-4">
            <button 
              onClick={() => {
                setPlayerUrl(streamUrl);
                setShowPlayer(true);
              }}
              className="bg-netflix-red text-white flex items-center gap-2 px-8 py-3 rounded-md font-bold hover:opacity-90 active:scale-95 transition-all shadow-lg"
            >
              <Play className="fill-white" /> Assistir Agora
            </button>
            <button 
              onClick={toggleFavorite}
              className="bg-gray-500/50 text-white flex items-center gap-2 px-8 py-3 rounded-md font-bold hover:bg-gray-500/30 active:scale-95 transition-all backdrop-blur-md border border-white/10"
            >
              {isFavorite ? 'Remover da Lista' : '+ Minha Lista'}
            </button>
            {trailerUrl && (
              <button 
                onClick={() => {
                  setPlayerUrl(trailerUrl);
                  setShowPlayer(true);
                }}
                className="bg-white/10 text-white flex items-center gap-2 px-8 py-3 rounded-md font-bold hover:bg-white/20 active:scale-95 transition-all"
              >
                Trailer
              </button>
            )}
          </div>

          <div className="pt-8 border-t border-white/10 space-y-8">
            <div className="space-y-2 text-sm">
              <p><span className="text-gray-500">Gêneros:</span> {movie.genres?.map((g: any) => g.name).join(', ')}</p>
              <p><span className="text-gray-500">Status:</span> {movie.status}</p>
            </div>

            {cast.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-xl font-bold border-l-4 border-netflix-red pl-4">Elenco Principal</h3>
                <div className="flex gap-4 overflow-x-auto no-scrollbar pb-4">
                  {cast.map((person) => (
                    <div key={person.id} className="flex-none w-24 text-center space-y-2">
                       <div className="aspect-square rounded-full overflow-hidden border-2 border-white/5 bg-netflix-dark">
                          {person.profile_path ? (
                            <img src={tmdbService.getImageUrl(person.profile_path, 'w185') || ''} className="w-full h-full object-cover" alt={person.name} />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-xs font-bold text-gray-500">N/A</div>
                          )}
                       </div>
                       <p className="text-[10px] font-bold line-clamp-1">{person.name}</p>
                       <p className="text-[9px] text-gray-500 line-clamp-1">{person.character}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {recommendations.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-xl font-bold border-l-4 border-netflix-red pl-4">Títulos Semelhantes</h3>
                <div className="flex gap-3 overflow-x-auto no-scrollbar pb-4">
                  {recommendations.map((item) => (
                    <motion.div
                      key={item.id}
                      whileHover={{ scale: 1.05 }}
                      onClick={() => navigate(`/details/${item.media_type || type}/${item.id}`)}
                      className="flex-none w-32 md:w-40 cursor-pointer"
                    >
                      <div className="aspect-[2/3] rounded-md overflow-hidden bg-netflix-dark">
                        <img src={tmdbService.getImageUrl(item.poster_path) || ''} className="w-full h-full object-cover" alt={item.title || item.name} />
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {trailers.length > 0 && (
              <div className="space-y-4 pt-4">
                <h3 className="text-xl font-bold border-l-4 border-netflix-red pl-4">Vídeos e Trailers (YouTube)</h3>
                <div className="flex gap-4 overflow-x-auto no-scrollbar pb-4">
                  {trailers.map((video) => (
                    <motion.div
                      key={video.id}
                      whileHover={{ scale: 1.05 }}
                      onClick={() => {
                        setPlayerUrl(`https://www.youtube.com/watch?v=${video.key}`);
                        setShowPlayer(true);
                      }}
                      className="flex-none w-64 cursor-pointer group"
                    >
                      <div className="aspect-video relative rounded-md overflow-hidden bg-netflix-dark shadow-lg">
                        <img
                          src={`https://img.youtube.com/vi/${video.key}/mqdefault.jpg`}
                          alt={video.name}
                          className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                        />
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/20">
                          <Play size={40} className="fill-white" />
                        </div>
                        <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black to-transparent">
                          <span className="text-xs font-bold bg-netflix-red px-1 rounded uppercase tracking-tighter">
                            {video.type}
                          </span>
                        </div>
                      </div>
                      <p className="mt-2 text-xs font-medium text-gray-400 line-clamp-2 group-hover:text-white transition-colors">
                        {video.name}
                      </p>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// --- SearchActivity ---
function SearchPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const navigate = useNavigate();

  const handleSearch = async (val: string) => {
    setQuery(val);
    if (val.length > 2) {
      const res = await tmdbService.search(val);
      setResults(res.results || []);
    } else {
      setResults([]);
    }
  };

  return (
    <div className="min-h-screen bg-netflix-black pt-24 px-4 md:px-12">
      <Navbar />
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex items-center gap-4">
           <button onClick={() => navigate(-1)} className="p-2 bg-white/5 hover:bg-white/10 rounded-full transition-all border border-white/10 active:scale-90">
              <ChevronLeft size={24} />
           </button>
           <h2 className="text-2xl font-bold tracking-tight">Pesquisar</h2>
        </div>
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Pesquisar filmes, séries..."
            className="w-full bg-netflix-dark py-4 pl-12 pr-4 rounded-md border-none focus:ring-2 focus:ring-netflix-red text-lg outline-none"
          />
        </div>

        <div className="grid grid-cols-3 md:grid-cols-5 lg:grid-cols-6 gap-4">
          {results.filter(r => r.poster_path).map((item) => (
            <motion.div
              layout
              key={item.id}
              whileHover={{ scale: 1.05 }}
              onClick={() => navigate(`/details/${item.media_type}/${item.id}`)}
              className="cursor-pointer space-y-2"
            >
              <div className="aspect-[2/3] rounded overflow-hidden">
                <img
                  src={tmdbService.getImageUrl(item.poster_path) || ''}
                  alt={item.title || item.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="text-xs font-medium truncate text-gray-400">
                {item.title || item.name}
              </p>
            </motion.div>
          ))}
        </div>

        {query.length > 2 && results.length === 0 && (
          <div className="text-center py-24 text-gray-500">
            Nenhum resultado encontrado para "{query}"
          </div>
        )}
      </div>
    </div>
  );
}

// --- App Router ---
export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Splash />} />
        <Route path="/home" element={<Home />} />
        <Route path="/details/:type/:id" element={<Details />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

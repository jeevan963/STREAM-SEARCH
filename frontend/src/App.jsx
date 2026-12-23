
import { useEffect, useState } from 'react'
import CommunityPage from './CommunityPage.jsx'
const API_BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");

import './App.css'

// Reusable movie section
function MovieSection({ title, label, movies, onMovieClick }) {
  return (
    <section className="discoveries">
      <div className="section-heading">
        <div>
          <p className="section-label">{label}</p>
          <h2>{title}</h2>
        </div>
      </div>

      <div className="movie-grid">
        {movies.slice(0, 10).map((movie) => (
          <article
            className="movie-card"
            key={movie.id}
            onClick={() => onMovieClick(movie)}
            role="button"
            tabIndex={0}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                onMovieClick(movie)
              }
            }}
          >
            <div className="poster-wrapper">
              {movie.poster_path ? (
                <img
                  src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                  alt={`${movie.title} poster`}
                  className="movie-poster"
                  loading="lazy"
                />
              ) : (
                <div className="poster-placeholder">
  <div className="poster-placeholder-content">
    <span className="poster-placeholder-icon">🎬</span>
    <span className="poster-placeholder-brand">STREAM SEARCH</span>
    <span className="poster-placeholder-title">POSTER UNAVAILABLE</span>
    <span className="poster-placeholder-subtitle">
      Oops! Picture not available
    </span>
  </div>
                </div>
              )}

              <div className="poster-overlay">
                <span className="play-button">▶</span>
                <span>Explore</span>
              </div>
            </div>

            <h3>{movie.title}</h3>

            <p>
              {movie.release_date
                ? movie.release_date.slice(0, 4)
                : 'Release date unavailable'}
            </p>
          </article>
        ))}
      </div>
    </section>
  )
}


function SearchResults({ title, items, isTV = false, onItemClick }) {
  return (
    <section className="discoveries">
      <div className="section-heading">
        <div>
          <p className="section-label">
            SEARCH RESULTS
          </p>
          <h2>{title}</h2>
        </div>
      </div>

      {items.length > 0 ? (
        <div className="movie-grid">
          {items.slice(0, 10).map((item) => (
            <article
              className="movie-card"
              key={item.id}
              onClick={() => onItemClick?.(item)}
              role={onItemClick ? "button" : undefined}
              tabIndex={onItemClick ? 0 : undefined}
            >
              <div className="poster-wrapper">
                {item.poster_path ? (
                  <img
                    src={`https://image.tmdb.org/t/p/w500${item.poster_path}`}
                    alt={`${isTV ? item.name : item.title} poster`}
                    className="movie-poster"
                    loading="lazy"
                  />
                ) : (
                  <div className="poster-placeholder">
  <div className="poster-placeholder-content">
    <span className="poster-placeholder-icon">🎬</span>
    <span className="poster-placeholder-brand">STREAM SEARCH</span>
    <span className="poster-placeholder-title">POSTER UNAVAILABLE</span>
    <span className="poster-placeholder-subtitle">
      Oops ! Picture not available
    </span>
  </div>
</div>
                )}
              </div>

              <h3>{isTV ? item.name : item.title}</h3>

              <p>
                {(isTV
                  ? item.first_air_date
                  : item.release_date
                )?.slice(0, 4) || 'Year unavailable'}
              </p>
            </article>
          ))}
        </div>
      ) : (
        <p>No results found.</p>
      )}
    </section>
  )
}


function OTTPlansSection({
  plans,
  selectedProvider,
  onProviderChange,
  search,
  onSearchChange
}) {
  // Get unique providers from the plans
  const providers = [
    ...new Map(
      plans.map((plan) => [
        plan.provider.slug,
        plan.provider
      ])
    ).values()
  ]

  // Filter plans by provider and search text
  const filteredPlans = plans.filter((plan) => {
    const matchesProvider =
      selectedProvider === 'all' ||
      plan.provider.slug === selectedProvider

    const matchesSearch =
      plan.name.toLowerCase().includes(search.toLowerCase()) ||
      plan.provider.name.toLowerCase().includes(search.toLowerCase())

    return matchesProvider && matchesSearch
  })

  return (
    <section className="ott-plans-section" id="ott">

      <div className="section-heading">
        <div>
          <p className="section-label">SUBSCRIPTION GUIDE</p>
          <h2>Explore OTT Plans</h2>
          <p>Find the right streaming subscription for you.</p>
        </div>
      </div>

      {/* Search */}
      <div className="ott-search-box">
        <span>⌕</span>
        <input
          type="text"
          placeholder="Search OTT providers or plans..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      {/* Provider filters */}
      <div className="ott-provider-filters">

        <button
          className={selectedProvider === 'all' ? 'active' : ''}
          onClick={() => onProviderChange('all')}
        >
          All Providers
        </button>

        {providers.map((provider) => (
          <button
            key={provider.slug}
            className={
              selectedProvider === provider.slug ? 'active' : ''
            }
            onClick={() => onProviderChange(provider.slug)}
          >
            {provider.name}
          </button>
        ))}

      </div>

      {/* Plan count */}
      <p className="ott-results-count">
        Showing {filteredPlans.length} subscription plans
      </p>

      {/* Plans grid */}
      {filteredPlans.length > 0 ? (
        <div className="ott-plans-grid">

          {filteredPlans.map((plan) => (

          <article className="ott-plan-card" key={plan.id}>

            <div className="ott-card-top">
              <div className="ott-card-provider">
                {plan.provider.logoUrl && (
                  <img
                    src={plan.provider.logoUrl}
                    alt={plan.provider.name}
                  />
                )}
                <span>{plan.provider.name}</span>
              </div>

              <span className="ott-plan-tag">SUBSCRIPTION</span>
            </div>

            <h3>{plan.name}</h3>

            <div className="ott-price-row">
              <div className="ott-plan-price">
                <span>₹</span>
                {Number(plan.price).toLocaleString('en-IN')}
              </div>
              <span className="ott-billing-period">
                {plan.billingPeriod}
              </span>
            </div>

            <div className="ott-plan-features">

              {plan.durationDays && (
                <p>
                  <span>Validity</span>
                  <strong>{plan.durationDays} days</strong>
                </p>
              )}

              {plan.videoQuality && (
                <p>
                  <span>Video Quality</span>
                  <strong>{plan.videoQuality}</strong>
                </p>
              )}

              {plan.maxScreens != null && (
                <p>
                  <span>Maximum Screens</span>
                  <strong>{plan.maxScreens}</strong>
                </p>
              )}

              <p>
                <span>Device Access</span>
                <strong>
                  {plan.mobileOnly ? 'Mobile Only' : 'See plan details'}
                </strong>
              </p>

            </div>

            {plan.notes && (
              <p className="ott-plan-notes">
                {plan.notes}
              </p>
            )}

          </article>

          ))}

        </div>
      ) : (
        <p className="no-providers">
          No matching OTT plans found.
        </p>
      )}

    </section>
  )
}

function normalizeProviderName(name = '') {
  return name.toLowerCase().replace(/[^a-z0-9]/g, '')
}

function isIndependentOTT(provider) {
  const name = normalizeProviderName(
    typeof provider === 'string'
      ? provider
      : provider?.provider_name || provider?.name || ''
  )

  return name !== 'vimoviesandtv'
}

function App() {
  // Trending movies
  const [trendingMovies, setTrendingMovies] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Selected movie
  const [selectedMovie, setSelectedMovie] = useState(null)
  // NAVIGATE BACK TO MAIN PAGE
const handleMainNavigation = () => {
  // Clear selected movie details
  setSelectedMovie(null);
  setMovieDetails(null);
  setWatchProviders(null);
  setDetailsError('');

  // Clear previous search results
  setSearchQuery('');
  setSearchMovies([]);
  setSearchTVShows([]);
  setSearchError('');
  setHasSearched(false);

  // Navigate to home
  setActivePage("home");
};

  // Movie details and OTT providers
  const [movieDetails, setMovieDetails] = useState(null)
  const [watchProviders, setWatchProviders] = useState(null)

  const [detailsLoading, setDetailsLoading] = useState(false)
  const [detailsError, setDetailsError] = useState('')

  // search state
  const [searchQuery, setSearchQuery] = useState('')
  const [searchMovies, setSearchMovies] = useState([])
  const [searchTVShows, setSearchTVShows] = useState([])
  const [searchLoading, setSearchLoading] = useState(false)
  const [searchError, setSearchError] = useState('')
  const [hasSearched, setHasSearched] = useState(false)


  // OTT Plans
  const [ottPlans, setOttPlans] = useState([])
  const [ottLoading, setOttLoading] = useState(true)
  const [ottError, setOttError] = useState('')
  const [selectedProvider, setSelectedProvider] = useState('all')
  const [ottSearch, setOttSearch] = useState('')

  // Telecom offers for selected OTT providers
const [telecomPlansByProvider, setTelecomPlansByProvider] = useState({})
const [telecomLoading, setTelecomLoading] = useState(false)
const [telecomError, setTelecomError] = useState('')

// Interactive OTT and telecom plan selection
const [expandedOTTPlans, setExpandedOTTPlans] = useState({})
const [selectedTelecomOperator, setSelectedTelecomOperator] = useState({})
const [activePage, setActivePage] = useState('home')



  async function handleSearch(event) {
    event.preventDefault()

    const query = searchQuery.trim()

    if (!query) {
      setSearchError('Please enter a movie or TV show name.')
      setHasSearched(false)
      return
    }

    try {
      setSearchLoading(true)
      setSearchError('')
      setHasSearched(true)

      setSearchMovies([])
      setSearchTVShows([])

      const response = await fetch(
        `${API_BASE}/api/search?query=${encodeURIComponent(query)}`
      )

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Search failed')
      }

      setSearchMovies(data.movies || [])
      setSearchTVShows(data.tvShows || [])

    } catch (err) {
      console.error('Search Error:', err)
      setSearchError(err.message)
    } finally {
      setSearchLoading(false)
    }
  }



  // Fetch trending movies
  useEffect(() => {
    async function fetchTrendingMovies() {
      try {
        const response = await fetch(`${API_BASE}/api/trending/movies`)

        if (!response.ok) {
          throw new Error('Failed to fetch trending movies')
        }

        const data = await response.json()

        if (!data.success) {
          throw new Error(data.message || 'Unable to load movies')
        }

        setTrendingMovies(data.results || [])
      } catch (err) {
        console.error('Trending Movies Error:', err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchTrendingMovies()
  }, [])


  // Fetch all OTT subscription plans
  useEffect(() => {
    async function fetchOTTPlans() {
      try {
        setOttLoading(true)
        setOttError('')

        const response = await fetch(`${API_BASE}/api/ott/plans`)

        if (!response.ok) {
          throw new Error('Failed to fetch OTT plans')
        }

        const data = await response.json()

        if (!data.success) {
          throw new Error(data.message || 'Unable to load OTT plans')
        }

        setOttPlans(data.plans || [])

      } catch (err) {
        console.error('OTT Plans Error:', err)
        setOttError(err.message)
      } finally {
        setOttLoading(false)
      }
    }

    fetchOTTPlans()
  }, [])

// Fetch telecom offers for OTT providers
useEffect(() => {
  let cancelled = false

  async function fetchTelecomOffers() {
    const providers = watchProviders?.availability?.flatrate || []

    if (!watchProviders || providers.length === 0) {
      setTelecomPlansByProvider({})
      setTelecomLoading(false)
      setTelecomError('')
      return
    }

    try {
      setTelecomLoading(true)
      setTelecomError('')

      const results = await Promise.all(
        providers.map(async (provider) => {
          const providerKey = normalizeProviderName(
            provider.provider_name
          )

          const response = await fetch(
            `${API_BASE}/api/telecom/search?q=${encodeURIComponent(provider.provider_name)}`
          )

          if (!response.ok) {
            throw new Error(
              `Failed to fetch telecom offers for ${provider.provider_name}`
            )
          }

          const data = await response.json()

          if (!data.success) {
            throw new Error(data.message || 'Unable to load telecom offers')
          }

          // Keep only plans that actually include this OTT benefit.
          const matchingPlans = (data.plans || []).filter((plan) =>
            plan.ottBenefits?.some(
              (benefit) =>
                normalizeProviderName(benefit.ottProvider?.name) ===
                providerKey
            )
          )

          return [providerKey, matchingPlans]
        })
      )

      if (!cancelled) {
        setTelecomPlansByProvider(Object.fromEntries(results))
      }
    } catch (err) {
      console.error('Telecom Offers Error:', err)

      if (!cancelled) {
        setTelecomError(err.message)
      }
    } finally {
      if (!cancelled) {
        setTelecomLoading(false)
      }
    }
  }

  fetchTelecomOffers()

  return () => {
    cancelled = true
  }
}, [watchProviders])



  // Fetch selected movie details and watch providers

useEffect(() => {
  if (!selectedMovie) return

  async function fetchContentDetails() {
    try {
      setDetailsLoading(true)
      setDetailsError('')

      setMovieDetails(null)
      setWatchProviders(null)

      const isTV = selectedMovie.mediaType === 'tv'

      const endpoint = isTV
        ? `${API_BASE}/api/tv/${selectedMovie.id}`
        : `${API_BASE}/api/movies/${selectedMovie.id}`

      const response = await fetch(endpoint)

      if (!response.ok) {
        throw new Error('Failed to fetch content information')
      }

      const data = await response.json()

      if (!data.success) {
        throw new Error(data.message || 'Unable to load details')
      }

      setMovieDetails(
        isTV ? data.tvShow : (data.movie || data)
      )


setWatchProviders(
  isTV
    ? {
        availability: {
          flatrate: (data.availability?.stream || []).filter(isIndependentOTT),
          rent: data.availability?.rent || [],
          buy: data.availability?.buy || []
        },
        link: data.availability?.link
      }
    : {
  availability: {
    flatrate: (
      data.movie?.['watch/providers']?.results?.IN?.flatrate || []
    ).filter(isIndependentOTT),

    free:
      data.movie?.['watch/providers']?.results?.IN?.free || [],

    ads:
      data.movie?.['watch/providers']?.results?.IN?.ads || [],

    rent:
      data.movie?.['watch/providers']?.results?.IN?.rent || [],

    buy:
      data.movie?.['watch/providers']?.results?.IN?.buy || []
  },

  link:
    data.movie?.['watch/providers']?.results?.IN?.link
}
)


    } catch (err) {
      console.error('Content Details Error:', err)
      setDetailsError(err.message)
    } finally {
      setDetailsLoading(false)
    }
  }

  fetchContentDetails()
}, [selectedMovie])


  return (
    <main className="app">

      {/* NAVBAR */}

<header className="navbar">
  <a
    className="brand"
    href="#home"
    onClick={() => setActivePage("home")}
  >
    <span className="brand-icon">▶</span>
    <span>
      STREAM<span className="brand-light">SEARCH</span>
    </span>
  </a>

  <nav className="nav-links">
  <a href="#home" onClick={handleMainNavigation}>
    Home
  </a>

  <a href="#ott" onClick={handleMainNavigation}>
    OTT Plans
  </a>

  {/*
<a href="#telecom" onClick={handleMainNavigation}>
  Telecom Offers
</a>
*/}

  <a
    href="#community"
    className={activePage === "community" ? "active" : ""}
    onClick={(e) => {
      e.preventDefault();
      setActivePage("community");
    }}
  >
    Community
  </a>
</nav>

  <button className="region-button">
    🇮🇳 India <span>⌄</span>
  </button>
</header>


      {/* CONDITIONAL PAGE CONTENT */}
      {/* CONDITIONAL PAGE CONTENT */}
      {activePage === 'community' ? (
        <CommunityPage goHome={() => setActivePage("home")} />
      ) : selectedMovie ? (
        /* MOVIE DETAILS PAGE */
        <section className="movie-details-page">

          <button
            className="back-button"
            onClick={() => {
              setSelectedMovie(null)
              setMovieDetails(null)
              setWatchProviders(null)
              setDetailsError('')
            }}
          >
            ← Back to Trending
          </button>


          {detailsLoading && (
            <p className="loading-message">
              Loading movie details...
            </p>
          )}

          {detailsError && (
            <p className="error-message">
              {detailsError}
            </p>
          )}

          {movieDetails && (
            <>

          <div className="movie-details-hero">
            {/* LEFT: MOVIE INFORMATION */}
            <div className="movie-overview-panel">
              <div className="details-poster-wrapper">
                <img
                  src={
                    movieDetails.poster_path
                      ? `https://image.tmdb.org/t/p/w500${movieDetails.poster_path}`
                      : `https://image.tmdb.org/t/p/w500${selectedMovie.poster_path}`
                  }
                  alt={movieDetails.title || movieDetails.name || 'Movie poster'}
                  className="details-poster"
                />
              </div>

              <div className="movie-basic-info">
                <p className="details-eyebrow">MOVIE DETAILS</p>

                <h1>
                  {movieDetails.title ||
                    movieDetails.name ||
                    selectedMovie.title ||
                    selectedMovie.name}
                </h1>

                <p className="details-meta">
                  <span>
                    {(movieDetails.release_date ||
                      movieDetails.first_air_date)?.slice(0, 4) ||
                      'Year unavailable'}
                  </span>
                  <span>•</span>
                  <span>
                    ⭐ {movieDetails.vote_average?.toFixed(1) || 'N/A'}
                  </span>
                </p>

                <div className="details-genres">
                  {movieDetails.genres?.map((genre) => (
                    <span key={genre.id}>{genre.name}</span>
                  ))}
                </div>
              </div>
            </div>

            {/* RIGHT: STREAMING AVAILABILITY */}
            <div className="streaming-panel">
              <p className="details-eyebrow">STREAM SEARCH</p>
              <h2>Where to watch</h2>
              <p className="streaming-subtitle">
                Available streaming platforms in India
              </p>

              <div className="streaming-provider-grid">
                {watchProviders?.availability?.flatrate?.length > 0 ? (
                  watchProviders.availability.flatrate.map((provider) => (
                    <div
                      className="streaming-provider-card"
                      key={provider.provider_id}
                    >
                      {provider.logo_path && (
                        <img
                          src={`https://image.tmdb.org/t/p/w92${provider.logo_path}`}
                          alt={provider.provider_name}
                        />
                      )}
                      <span>{provider.provider_name}</span>
                    </div>
                  ))
                ) : (
                  <p className="no-providers">
                    No subscription streaming platforms found in India.
                  </p>
                )}
              </div>
            </div>
          </div>


              {/* OTT AVAILABILITY */}

{/* OTT AVAILABILITY */}
<div className="availability-section">
  <h2>Subscription & Recharge Options</h2>
<p>
  Compare direct OTT subscriptions and telecom offers
  that include your selected streaming platforms.
</p>

  {watchProviders && (
    <>
      {(
  selectedMovie.mediaType === 'tv'
    ? ['flatrate', 'rent', 'buy']
    : ['flatrate', 'free', 'ads', 'rent', 'buy']
).map((type) => {
        const providers =
  watchProviders.availability?.[type] ||
  watchProviders.availability?.[
    type === 'flatrate' ? 'stream' : type
  ] ||
  []

      const heading = {
        flatrate: 'Included with Subscription',
        free: 'Free (Ad-Free)',
        ads: 'Free with Ads',
        rent: 'Rent',
        buy: 'Buy'
      }

        return (
          <div  className={`provider-group ${type === 'flatrate' ? 'subscription-group' : 'purchase-group'}`}
    key={type}>
            <h3>{heading[type]}</h3>

            {providers.length > 0 ? (
              type === 'flatrate' ? (
                providers.map((provider) => {
                  const providerKey = normalizeProviderName(
                    provider.provider_name
                  )

                  // Direct OTT subscription plans
                  const directPlans = ottPlans.filter(
                    (plan) =>
                      normalizeProviderName(plan.provider?.name) ===
                      providerKey
                  )

                  // Telecom plans containing this OTT benefit
                  const telecomPlans =
                    telecomPlansByProvider[providerKey] || []

                    const isOTTExpanded = Boolean(expandedOTTPlans[providerKey])

                    const selectedOperator = selectedTelecomOperator[providerKey] || ''

                    const operators = [
                      { name: 'Jio', slug: 'jio' },
                      { name: 'Airtel', slug: 'airtel' },
                      { name: 'Vi', slug: 'vi' }
                    ]

                    const selectedTelecomPlans = telecomPlans.filter(
                      (plan) => plan.operator?.slug === selectedOperator
                    )

                  return (
                    <div className="ott-provider-details" key={provider.provider_id}>
                      <div className="provider-plan-heading">
                      <h3>{provider.provider_name}</h3>
                      <span>Subscription & Telecom Benefits</span>
                    </div>


                      {/* DIRECT OTT SUBSCRIPTION PLANS */}
                      <div className="plan-section">
                        <h4>OTT Subscription</h4>

                        <button
                          className="view-plans-btn"
                          onClick={() =>
                            setExpandedOTTPlans((prev) => ({
                              ...prev,
                              [providerKey]: !prev[providerKey]
                            }))
                          }
                        >
                          {isOTTExpanded
                            ? `Hide ${provider.provider_name} Plans`
                            : `View ${provider.provider_name} Subscription Plans`}

                          <span>{isOTTExpanded ? '−' : '+'}</span>
                        </button>

                        {isOTTExpanded && (
                          <div className="plan-list">
                            {ottLoading ? (
                              <p>Loading subscription plans...</p>
                            ) : ottError ? (
                              <p>{ottError}</p>
                            ) : directPlans.length > 0 ? (
                              directPlans.map((plan) => (
                                <div className="plan-card" key={plan.id}>
                                  <h5>{plan.name}</h5>
                                  <p>₹{plan.price}</p>

                                  <p>
                                    Validity: {plan.durationDays
                                      ? `${plan.durationDays} days`
                                      : plan.billingPeriod}
                                  </p>

                                  {plan.videoQuality && (
                                    <p>Quality: {plan.videoQuality}</p>
                                  )}

                                  {plan.maxScreens && (
                                    <p>Screens: {plan.maxScreens}</p>
                                  )}

                                  {plan.notes && <p>{plan.notes}</p>}
                                </div>
                              ))
                            ) : (
                              <p>No direct subscription plans found.</p>
                            )}
                          </div>
                        )}
                      </div>

                      {/* TELECOM OFFERS */}
                      <div className="plan-section">
                        <h4>Telecom Offers</h4>

                        <p className="telecom-description">
                          Choose your operator to explore recharge plans
                          that include {provider.provider_name}.
                        </p>

                        <div className="operator-buttons">
                          {operators.map((operator) => (
                            <button
                              key={operator.slug}
                              className={`operator-btn ${
                                selectedOperator === operator.slug ? 'active' : ''
                              }`}
                              onClick={() =>
                                setSelectedTelecomOperator((prev) => ({
                                  ...prev,
                                  [providerKey]: operator.slug
                                }))
                              }
                            >
                              {operator.name}
                            </button>
                          ))}
                        </div>

                        {selectedOperator && (
                          <div className="selected-operator-plans">
                            <h5>
                              {operators.find(
                                (operator) => operator.slug === selectedOperator
                              )?.name} Offers
                            </h5>

                            {telecomLoading ? (
                              <p>Loading telecom offers...</p>
                            ) : telecomError ? (
                              <p>{telecomError}</p>
                            ) : selectedTelecomPlans.length > 0 ? (
                              <div className="plan-list">
                                {selectedTelecomPlans.map((plan) => (

                                <div className="plan-card" key={plan.id}>
                                  <div className="plan-card-header">
                                    <h5>{plan.name}</h5>
                                    <span className="plan-price">₹{plan.price}</span>
                                  </div>

                                  <div className="plan-info-grid">
                                    <div className="plan-info-item">
                                      <span className="plan-info-label">Recharge Validity</span>
                                      <strong>
                                        {plan.validityDays
                                          ? `${plan.validityDays} days`
                                          : 'Not specified'}
                                      </strong>
                                    </div>

                                    <div className="plan-info-item">
                                      <span className="plan-info-label">Data Allowance</span>
                                      <strong>
                                        {plan.dataAllowance || 'Not specified'}
                                      </strong>
                                    </div>
                                  </div>

                                  {plan.ottBenefits
                                    ?.filter(
                                      (benefit) =>
                                        normalizeProviderName(
                                          benefit.ottProvider?.name
                                        ) === providerKey
                                    )
                                    .map((benefit) => (
                                      <div className="plan-ott-benefit" key={benefit.id}>
                                        <span className="plan-info-label">
                                          INCLUDED OTT BENEFIT
                                        </span>

                                        <div className="plan-ott-details">
                                          <strong>
                                            {benefit.ottProvider?.name}
                                          </strong>

                                          {benefit.validityDays && (
                                            <span>
                                              {benefit.validityDays} days validity
                                            </span>
                                          )}
                                        </div>

                                        {benefit.includedTier && (
                                          <p className="plan-ott-tier">
                                            Tier: {benefit.includedTier}
                                          </p>
                                        )}
                                      </div>
                                    ))}

                                  {plan.notes && (
                                    <p className="plan-notes">{plan.notes}</p>
                                  )}

                                  {plan.sourceUrl && (
                                    <a
                                      className="plan-source-link"
                                      href={plan.sourceUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                    >
                                      View plan details <span>↗</span>
                                    </a>
                                  )}
                                </div>

                                ))}
                              </div>
                            ) : (
                              <p className="no-providers">
                                No {operators.find(
                                  (operator) => operator.slug === selectedOperator
                                )?.name} plans currently include {provider.provider_name}.
                              </p>
                            )}
                          </div>
                        )}
                      </div>

                    </div>
                  )
                })
              ) : (

              <div className="provider-list">
                {providers.map((provider) => (
                  <div
                    className="provider-item"
                    key={provider.provider_id}
                  >
                    {provider.logo_path && (
                      <img
                        src={`https://image.tmdb.org/t/p/w92${provider.logo_path}`}
                        alt={provider.provider_name}
                      />
                    )}

                    <div className="provider-item-info">
                      <span className="provider-item-name">
                        {provider.provider_name}
                      </span>

                      <span className="provider-item-type">
  {type === 'free'
    ? 'Free to Watch · Ad-Free'
    : type === 'ads'
      ? 'Free to Watch · With Ads'
      : type === 'rent'
        ? 'Available for Rent'
        : 'Available to Buy'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              )
            ) : (

              <div className={
                type === 'flatrate'
                  ? 'no-providers'
                  : 'provider-empty-state'
              }>
                <span className="empty-state-icon">
                  {type === 'rent' ? '×' : '×'}
                </span>

                <span>
                  No {heading[type]} options currently available.
                </span>
              </div>

            )}
          </div>
        )
      })}

      {watchProviders.link && (
        <p className="justwatch-credit">
  Availability data:{" "}
  <a
    href={watchProviders.link}
    target="_blank"
    rel="noreferrer"
  >
    JustWatch
  </a>
        </p>
      )}
    </>
  )}
</div>

            </>
          )}
        </section>
      ) : (
        /* HOMEPAGE */
        <>
          <section className="hero" id="home">
            <div className="hero-overlay"></div>

            <div className="hero-content">
              <p className="eyebrow">
                YOUR OTT DISCOVERY ENGINE
              </p>

              <h1>
                Where is it <span>streaming?</span>
              </h1>

              <p className="hero-description">
                Search once. Discover where to watch.
                Compare OTT subscriptions and telecom offers.
              </p>


              <form className="search-box" onSubmit={handleSearch}>
              <span className="search-icon">⌕</span>

  <input
    type="text"
    placeholder="Search movies, TV shows..."
    aria-label="Search movies and TV shows"
    value={searchQuery}
    onChange={(e) => setSearchQuery(e.target.value)}
  />

  <button
    type="submit"
    className="search-button"
    disabled={searchLoading}
  >
    {searchLoading ? 'Searching...' : 'Search'}
  </button>
</form>


              <p className="search-hint">
                Find where your favourite movies and shows
                are streaming in India.
              </p>
            </div>

            <div className="hero-bottom">
              <span>DISCOVER</span>
              <span className="hero-line"></span>
              <span>STREAM</span>
            </div>
          </section>
          {/* SEARCH RESULTS */}


        {searchLoading && (
  <div className="search-loading-container">
    <div className="search-loader"></div>

    <p>Discovering where to stream...</p>

    <span>Searching movies and TV shows across platforms</span>
  </div>
)}


{searchError && (

  <p className="error-message">
    {searchError}
  </p>
)}


{hasSearched && !searchLoading && !searchError && (

  <section className="search-results-section">


<SearchResults
      title="Movies"
      items={searchMovies}
      onItemClick={(movie) => {
  setSelectedMovie({
    ...movie,
    mediaType: 'movie'
  })
}}
    />

<SearchResults
      title="TV Shows"
      items={searchTVShows}
      isTV={true}
      onItemClick={(show) => {
    setSelectedMovie({
      ...show,
      mediaType: 'tv'
    })
  }}
    />

{searchMovies.length === 0 &&
searchTVShows.length === 0 && (
<p className="no-providers">
No movies or TV shows found.
</p>
)}

  </section>
)}


          {/* TRENDING MOVIES */}
          {loading && (
            <p className="loading-message">
              Loading trending movies...
            </p>
          )}

          {error && (
            <p className="error-message">
              {error}
            </p>
          )}

          {!loading && !error && (
            <MovieSection
              title="Trending Now"
              label="DISCOVER WHAT'S POPULAR"
              movies={trendingMovies}
              onMovieClick={setSelectedMovie}
            />
          )}

{/* OTT PLANS SECTION */}

              {ottLoading && (
                <p className="loading-message">
                  Loading OTT subscription plans...
                </p>
              )}

              {ottError && (
                <p className="error-message">
                  {ottError}
                </p>
              )}

{!ottLoading && !ottError && (
  <OTTPlansSection
    plans={ottPlans}
    selectedProvider={selectedProvider}
    onProviderChange={setSelectedProvider}
    search={ottSearch}
    onSearchChange={setOttSearch}
  />
)}

        </>
      )}

      {/* FOOTER */}
      <footer className="footer">
        <p>STREAMSEARCH</p>
        <span>Discover. Compare. Stream.</span>
      </footer>

    </main>
  )
}

export default App

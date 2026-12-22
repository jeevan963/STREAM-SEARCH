
const TMDB_BASE_URL = "https://api.themoviedb.org/3";

export async function tmdbRequest(endpoint, params = {}) {
  const url = new URL(`${TMDB_BASE_URL}${endpoint}`);

  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.append(key, value);
  });
  console.log("TMDB Request URL:", url.toString());
  console.log("TMDB Token Exists:", !!process.env.TMDB_ACCESS_TOKEN);

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${process.env.TMDB_ACCESS_TOKEN}`,
      accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`TMDB API error: ${response.status}`);
  }

  return response.json();
}

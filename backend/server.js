
import "dotenv/config";
import express from "express";
import { prisma } from "./lib/prisma.js";
import { tmdbRequest } from "./services/tmdbService.js";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/authRoutes.js";
import friendRoutes from "./routes/friendRoutes.js";
import subscriptionRoutes from "./routes/subscriptionRoutes.js";
import sharingRoutes from "./routes/sharingRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import cors from "cors";

const app = express();
const PORT = process.env.PORT || 5000;
const allowedOrigins = [
  "http://localhost:5173",
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(cors({
  origin: allowedOrigins,
  credentials: true,
}));

app.use(express.json());
app.use(cookieParser());
// Prevent caching of authenticated user data
app.use([
  "/api/auth",
  "/api/friends",
  "/api/subscriptions",
  "/api/sharing",
  "/api/notifications",
], (req, res, next) => {
  res.setHeader("Cache-Control", "private, no-store");
  next();
});
app.use("/api/auth", authRoutes);
app.use("/api/friends", friendRoutes);
app.use("/api/subscriptions", subscriptionRoutes);
app.use("/api/sharing", sharingRoutes);
app.use("/api/notifications", notificationRoutes);

app.get("/", (req, res) => {
  res.send("STREAM SEARCH Backend is running!");
});

app.get("/api/test-db", async (req, res) => {
  try {
    const userCount = await prisma.user.count();

    res.json({
      success: true,
      message: "Database is working!",
      totalUsers: userCount,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Database query failed",
    });
  }
});

app.get("/api/test-tmdb", async (req, res) => {
  try {
    const data = await tmdbRequest("/search/movie", {
      query: "Inception",
    });

    res.json({
      success: true,
      message: "TMDB API connected successfully!",
      movie: data.results[0],
    });
  } catch (error) {
    console.error("TMDB Error:", error.message);

    res.status(500).json({
      success: false,
      message: "TMDB API request failed",
    });
  }
});


app.get("/api/search", async (req, res) => {
  try {
    const { query } = req.query;

    if (!query || !query.trim()) {
      return res.status(400).json({
        success: false,
        message: "Search query is required",
      });
    }

    const [movieData, tvData] = await Promise.all([
      tmdbRequest("/search/movie", {
        query: query.trim(),
        include_adult: false,
      }),

      tmdbRequest("/search/tv", {
        query: query.trim(),
        include_adult: false,
      }),
    ]);

    res.json({
      success: true,
      query: query.trim(),
      movies: movieData.results,
      tvShows: tvData.results,
    });
  } catch (error) {
    console.error("Search Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Search failed",
    });
  }
});



// API: Fetch trending movies (Worldwide + Indian)
app.get("/api/trending/movies", async (req, res) => {
  try {
    const [worldwideData, indianData] = await Promise.all([
      tmdbRequest("/trending/movie/week", {
        language: "en-IN",
        page: 1,
      }),

      tmdbRequest("/discover/movie", {
        language: "en-IN",
        with_origin_country: "IN",
        sort_by: "popularity.desc",
        include_adult: false,
        page: 1,
      }),
    ]);

    // Combine both collections without duplicate movies
    const combinedMovies = [
      ...worldwideData.results,
      ...indianData.results,
    ];

    const uniqueMovies = Array.from(
      new Map(
        combinedMovies.map((movie) => [movie.id, movie])
      ).values()
    );

    // Sort by popularity
    uniqueMovies.sort(
      (a, b) => b.popularity - a.popularity
    );

    res.json({
      success: true,
      total: uniqueMovies.length,
      results: uniqueMovies,
    });

  } catch (error) {
    console.error("Trending Movies Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch trending movies",
    });
  }
});





//API for fetching movie details along with watch providers

app.get("/api/movies/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const movie = await tmdbRequest(`/movie/${id}`, {
      append_to_response: "watch/providers",
    });

    const indiaProviders =
      movie["watch/providers"]?.results?.IN || {};

    res.json({
      success: true,
      movie,
      availability: {
        stream: indiaProviders.flatrate || [],
        rent: indiaProviders.rent || [],
        buy: indiaProviders.buy || [],
        link: indiaProviders.link || null,
      },
    });
  } catch (error) {
    console.error("Movie Details Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch movie details",
    });
  }
});

// api for fetching movie watch providers based on movie ID and country code (default: IN)

app.get("/api/movies/:id/watch-providers", async (req, res) => {
  try {
    const movieId = Number(req.params.id);

    // Validate movie ID
    if (!Number.isInteger(movieId) || movieId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid movie ID",
      });
    }

    // Fetch watch providers from TMDB
    const data = await tmdbRequest(
      `/movie/${movieId}/watch/providers`
    );

    // Get India availability
    const india = data.results?.IN;

    res.json({
      success: true,
      movieId,
      country: "IN",
      available: Boolean(india),

      link: india?.link || null,

      availability: {
        flatrate: india?.flatrate || [],
        rent: india?.rent || [],
        buy: india?.buy || [],
      },
    });

  } catch (error) {
    console.error("Watch Providers Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch movie watch providers",
    });
  }
});




//API for fetching TV show details along with watch providers



app.get("/api/tv/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const tvShow = await tmdbRequest(`/tv/${id}`, {
      append_to_response: "watch/providers",
    });

    const indiaProviders =
      tvShow["watch/providers"]?.results?.IN || {};

    res.json({
      success: true,
      tvShow,
      availability: {
        stream: indiaProviders.flatrate || [],
        free: indiaProviders.free || [],
        ads: indiaProviders.ads || [],
        rent: indiaProviders.rent || [],
        buy: indiaProviders.buy || [],
        link: indiaProviders.link || null,
      },

    });
  } catch (error) {
    console.error("TV Details Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch TV show details",
    });
  }
});
// API: Fetch all telecom operators
app.get("/api/telecom/operators", async (req, res) => {
  try {
    const operators = await prisma.telecomOperator.findMany({
      orderBy: {
        name: "asc",
      },
      select: {
        id: true,
        name: true,
        slug: true,
        websiteUrl: true,
      },
    });

    res.json({
      success: true,
      total: operators.length,
      operators,
    });
  } catch (error) {
    console.error("Telecom Operators Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch telecom operators",
    });
  }
});

//API For telecom plans that support ott platforms


app.get("/api/telecom/plans", async (req, res) => {
  try {
    const { operator } = req.query;

    const plans = await prisma.telecomPlan.findMany({
      where: operator
        ? {
            operator: {
              slug: operator.toLowerCase(),
            },
          }
        : {},
      include: {
        operator: {
          select: {
            name: true,
            slug: true,
          },
        },
        ottBenefits: {
          include: {
            ottProvider: {
              select: {
                name: true,
              },
            },
          },
        },
      },
      orderBy: {
        price: "asc",
      },
    });

    res.json({
      success: true,
      total: plans.length,
      plans,
    });
  } catch (error) {
    console.error("Telecom Plans Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch telecom plans",
    });
  }
});


//API for fetching plan details based on plan ID

app.get("/api/telecom/plans/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const plan = await prisma.telecomPlan.findUnique({
      where: {
        id: id,
      },
      include: {
        operator: {
          select: {
            name: true,
            slug: true,
            websiteUrl: true,
          },
        },
        ottBenefits: {
          include: {
            ottProvider: true,
          },
        },
      },
    });

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Telecom plan not found",
      });
    }

    res.json({
      success: true,
      plan,
    });

  } catch (error) {
    console.error("Telecom Plan Details Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch telecom plan details",
    });
  }
});


//api for fetching ott providers
app.get("/api/ott/providers", async (req, res) => {
  try {
    const providers = await prisma.oTTProvider.findMany({
      orderBy: {
        name: "asc",
      },
      select: {
        id: true,
        name: true,
        slug: true,
        logoUrl: true,
        websiteUrl: true,
      },
    });

    res.json({
      success: true,
      total: providers.length,
      providers,
    });
  } catch (error) {
    console.error("OTT Providers Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch OTT providers",
    });
  }
});



// API: Fetch OTT subscription plans
// Optional filter: /api/ott/plans?provider=netflix

app.get("/api/ott/plans", async (req, res) => {
  try {
    const { provider } = req.query;

    const plans = await prisma.oTTPlan.findMany({
      where: provider
        ? {
            provider: {
              slug: provider.toLowerCase(),
            },
          }
        : {},
      include: {
        provider: {
          select: {
            name: true,
            slug: true,
            logoUrl: true,
            websiteUrl: true,
          },
        },
      },
      orderBy: {
        price: "asc",
      },
    });

    res.json({
      success: true,
      total: plans.length,
      plans,
    });
  } catch (error) {
    console.error("OTT Plans Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch OTT subscription plans",
    });
  }
});

//API to get details of a specific OTT subscription plan by ID

app.get("/api/ott/plans/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const plan = await prisma.oTTPlan.findUnique({
      where: { id },
      include: {
        provider: {
          select: {
            name: true,
            slug: true,
            logoUrl: true,
            websiteUrl: true,
          },
        },
      },
    });

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "OTT subscription plan not found",
      });
    }

    res.json({
      success: true,
      plan,
    });
  } catch (error) {
    console.error("OTT Plan Details Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch OTT subscription plan",
    });
  }
});

//API to search OTT subscription plans by name or provider name
app.get("/api/ott/search", async (req, res) => {  try {
    const { q } = req.query;

    if (!q || !q.trim()) {
      return res.status(400).json({
        success: false,
        message: "Search query is required",
      });
    }

    const plans = await prisma.oTTPlan.findMany({
      where: {
        OR: [
          {
            name: {
              contains: q.trim(),
              mode: "insensitive",
            },
          },
          {
            provider: {
              name: {
                contains: q.trim(),
                mode: "insensitive",
              },
            },
          },
        ],
      },
      include: {
        provider: {
          select: {
            name: true,
            slug: true,
            logoUrl: true,
            websiteUrl: true,
          },
        },
      },
      orderBy: {
        price: "asc",
      },
    });

    res.json({
      success: true,
      total: plans.length,
      plans,
    });
  } catch (error) {
    console.error("OTT Search Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to search OTT subscription plans",
    });
  }
});

//API to search telecom plans by name, operator name, OTT benefits, or price
app.get("/api/telecom/search", async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || !q.trim()) {
      return res.status(400).json({
        success: false,
        message: "Search query is required",
      });
    }

    const searchTerm = q.trim();

    const plans = await prisma.telecomPlan.findMany({
      where: {
        OR: [
          {
            name: {
              contains: searchTerm,
              mode: "insensitive",
            },
          },
          {
            operator: {
              name: {
                contains: searchTerm,
                mode: "insensitive",
              },
            },
          },
          {
            ottBenefits: {
              some: {
                ottProvider: {
                  name: {
                    contains: searchTerm,
                    mode: "insensitive",
                  },
                },
              },
            },
          },
          {
            price: isNaN(Number(searchTerm))
              ? undefined
              : Number(searchTerm),
          },
        ],
      },
      include: {
        operator: {
          select: {
            name: true,
            slug: true,
          },
        },
        ottBenefits: {
          include: {
            ottProvider: {
              select: {
                name: true,
                slug: true,
              },
            },
          },
        },
      },
      orderBy: {
        price: "asc",
      },
    });

    res.json({
      success: true,
      total: plans.length,
      plans,
    });
  } catch (error) {
    console.error("Telecom Search Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to search telecom plans",
    });
  }
});


// apply the filters to fetch telecom plans
app.get("/api/telecom/filter", async (req, res) => {
  try {
    const { operator, ott } = req.query;

    if (!operator && !ott) {
      return res.status(400).json({
        success: false,
        message: "At least one filter is required",
      });
    }

    const where = {};

    if (operator) {
      where.operator = {
        slug: operator.toLowerCase(),
      };
    }

    if (ott) {
      where.ottBenefits = {
        some: {
          ottProvider: {
            slug: ott.toLowerCase(),
          },
        },
      };
    }

    const plans = await prisma.telecomPlan.findMany({
      where,
      include: {
        operator: {
          select: {
            name: true,
            slug: true,
          },
        },
        ottBenefits: {
          include: {
            ottProvider: {
              select: {
                name: true,
                slug: true,
              },
            },
          },
        },
      },
      orderBy: {
        price: "asc",
      },
    });

    res.json({
      success: true,
      total: plans.length,
      plans,
    });
  } catch (error) {
    console.error("Telecom Filter Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to filter telecom plans",
    });
  }
});

// api to filter OTT subscription plans based on provider, maximum price, video quality, and mobile-only availability

app.get("/api/ott/filter", async (req, res) => {
  try {
    const { provider, maxPrice, videoQuality, mobileOnly } = req.query;

    const where = {};

    // 1. Filter by OTT provider
    if (provider) {
      where.provider = {
        slug: provider.toLowerCase(),
      };
    }

    // 2. Filter by maximum price
    if (maxPrice !== undefined) {
      const price = Number(maxPrice);

      if (!Number.isFinite(price) || price < 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid maximum price",
        });
      }

      where.price = {
        lte: price,
      };
    }

    // 3. Filter by video quality
    if (videoQuality) {
      where.videoQuality = {
        contains: videoQuality,
        mode: "insensitive",
      };
    }

    // 4. Filter by mobile-only availability
    if (mobileOnly !== undefined) {
      if (!["true", "false"].includes(mobileOnly.toLowerCase())) {
        return res.status(400).json({
          success: false,
          message: "mobileOnly must be true or false",
        });
      }

      where.mobileOnly = mobileOnly.toLowerCase() === "true";
    }

    // Check whether at least one filter is provided
    if (Object.keys(where).length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one filter is required",
      });
    }

    const plans = await prisma.oTTPlan.findMany({
      where,
      include: {
        provider: {
          select: {
            name: true,
            slug: true,
            logoUrl: true,
            websiteUrl: true,
          },
        },
      },
      orderBy: {
        price: "asc",
      },
    });

    res.json({
      success: true,
      total: plans.length,
      plans,
    });
  } catch (error) {
    console.error("OTT Filter Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to filter OTT subscription plans",
    });
  }
});


// api to compare telecom plans based on their IDs
app.get("/api/telecom/compare", async (req, res) => {
  try {
    const { ids } = req.query;

    if (!ids) {
      return res.status(400).json({
        success: false,
        message: "Plan IDs are required",
      });
    }

    const planIds = [...new Set(ids.split(",").map(id => id.trim()))];

    if (planIds.some(id => !id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid plan IDs",
      });
    }

    if (planIds.length < 2) {
      return res.status(400).json({
        success: false,
        message: "Select at least two plans to compare",
      });
    }

    if (planIds.length > 4) {
      return res.status(400).json({
        success: false,
        message: "You can compare a maximum of four plans",
      });
    }

    const plans = await prisma.telecomPlan.findMany({
      where: {
        id: {
          in: planIds,
        },
      },
      include: {
        operator: {
          select: {
            name: true,
            slug: true,
          },
        },
        ottBenefits: {
          include: {
            ottProvider: {
              select: {
                name: true,
                slug: true,
              },
            },
          },
        },
      },
    });

    if (plans.length !== planIds.length) {
      return res.status(404).json({
        success: false,
        message: "One or more telecom plans were not found",
      });
    }

    res.json({
      success: true,
      total: plans.length,
      plans,
    });
  } catch (error) {
    console.error("Telecom Comparison Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to compare telecom plans",
    });
  }
});



// api to compare OTT subscription plans based on their IDs
app.get("/api/ott/compare", async (req, res) => {
  try {
    const { ids } = req.query;

    if (!ids) {
      return res.status(400).json({
        success: false,
        message: "OTT plan IDs are required",
      });
    }

    const planIds = [...new Set(ids.split(",").map(id => id.trim()))];

    if (planIds.some(id => !id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid plan IDs",
      });
    }

    if (planIds.length < 2) {
      return res.status(400).json({
        success: false,
        message: "Select at least two OTT plans to compare",
      });
    }

    if (planIds.length > 4) {
      return res.status(400).json({
        success: false,
        message: "You can compare a maximum of four OTT plans",
      });
    }

    const plans = await prisma.oTTPlan.findMany({
      where: {
        id: {
          in: planIds,
        },
      },
      include: {
        provider: {
          select: {
            name: true,
            slug: true,
            logoUrl: true,
            websiteUrl: true,
          },
        },
      },
    });

    if (plans.length !== planIds.length) {
      return res.status(404).json({
        success: false,
        message: "One or more OTT plans were not found",
      });
    }

    res.json({
      success: true,
      total: plans.length,
      plans,
    });
  } catch (error) {
    console.error("OTT Comparison Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to compare OTT plans",
    });
  }
});

 // Start server only after successful database connection
const startServer = async () => {
  try {
    await prisma.$connect();

    console.log("PostgreSQL connected successfully!");

    app.listen(PORT, () => {
      console.log(`STREAM SEARCH server running on port ${PORT}`);
    });

  } catch (error) {
    console.error("Database connection failed:", error);

    process.exit(1);
  }
};

startServer();

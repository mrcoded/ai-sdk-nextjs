import { google } from "@ai-sdk/google";
import { cosineSimilarity, embed, embedMany } from "ai";

export async function POST(request: Request) {
  //embed turns texts into vectors
  try {
    const { query } = await request.json();

    //instead of multiple api calls to get embeddings use embedMany
    const { embeddings: movieEmbeddings } = await embedMany({
      model: google.embedding("gemini-embedding-001"),
      values: movies.map((movie) => movie.description),
    });

    const { embedding: queryEmbedding } = await embed({
      model: google.embedding("gemini-embedding-001"),
      value: query,
    });

    const movieWithScores = movies.map((movie, index) => {
      const similarity = cosineSimilarity(
        queryEmbedding,
        movieEmbeddings[index],
      );

      return {
        ...movie,
        similarity,
      };
    });

    movieWithScores.sort((a, b) => b.similarity - a.similarity);

    const threshold = 0.6;

    const relevantResults = movieWithScores.filter(
      (movie) => movie.similarity > threshold,
    );

    const topResults = relevantResults.slice(0, 3);

    return Response.json({
      query,
      results: topResults,
    });
  } catch (error) {
    console.error("Error generating embeddings", error);
    return Response.json(
      {
        error: "Failed to generate embeddings.",
      },
      { status: 500 },
    );
  }
}

const movies = [
  {
    id: 1,
    title: "The Matrix",
    description:
      "A computer hacker learns from mysterious rebels about the true nature of his reality and his role in the war against its controllers.",
  },
  {
    id: 2,
    title: "Inception",
    description:
      "A thief who steals corporate secrets through use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O.",
  },
  {
    id: 3,
    title: "The Notebook",
    description:
      "A poor yet passionate young man falls in love with a rich young woman, giving her a sense of freedom, but they are soon separated because of their social differences.",
  },
  {
    id: 4,
    title: "The Godfather",
    description:
      "The aging patriarch of an organized crime dynasty transfers control of his clandestine empire to his reluctant son.",
  },
  {
    id: 5,
    title: "Blade Runner",
    description:
      "A blade runner must pursue and terminate four replicants who stole a ship in space, and have returned to Earth to find their creator.",
  },
  {
    id: 6,
    title: "When Harry Met Sally",
    description:
      "Harry and Sally have known each other for years, and are very good friends, but they face a difficult choice when Harry makes a move to break up with Sally.",
  },
  {
    id: 7,
    title: "The Terminator",
    description:
      "A cyborg is sent from 2029 to assassinate a human leader who has made a company of androids to rule the world.",
  },
  {
    id: 8,
    title: "Interstellar",
    description:
      "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival.",
  },
];

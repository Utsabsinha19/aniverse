-- ==============================================================================
-- Blueprint 2: Visual Scene Identification Stored Procedure (V9)
-- Matches visual frame embeddings using HNSW cosine distance.
-- ==============================================================================

CREATE OR REPLACE FUNCTION match_anime_frame_embedding(
  query_frame_embedding vector(512),
  match_threshold FLOAT DEFAULT 0.75,
  match_count INT DEFAULT 5
)
RETURNS TABLE (
  mal_id INT,
  episode_number INT,
  timestamp_seconds INT,
  image_url TEXT,
  similarity FLOAT
)
LANGUAGE plpgsql
STABLE
AS $$
BEGIN
  RETURN QUERY
  SELECT
    f.mal_id,
    f.episode_number,
    f.timestamp_seconds,
    f.image_url,
    (1 - (f.frame_embedding <=> query_frame_embedding))::FLOAT AS similarity
  FROM public.anime_frame_embeddings f
  WHERE (1 - (f.frame_embedding <=> query_frame_embedding)) > match_threshold
  ORDER BY f.frame_embedding <=> query_frame_embedding
  LIMIT match_count;
END;
$$;

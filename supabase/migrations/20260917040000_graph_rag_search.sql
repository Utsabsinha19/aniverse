-- ==============================================================================
-- Blueprint 1: Graph-RAG Hybrid Search Stored Procedure (V9)
-- Combines Dense Vector, Sparse BM25, and Franchise Graph traversal.
-- ==============================================================================

CREATE OR REPLACE FUNCTION graph_rag_anime_search(
  query_text TEXT,
  query_embedding vector(1536),
  match_count INT DEFAULT 10
)
RETURNS TABLE (
  mal_id INT,
  title TEXT,
  synopsis TEXT,
  score NUMERIC,
  franchise_nodes INT,
  combined_rank FLOAT
)
LANGUAGE plpgsql
STABLE
AS $$
BEGIN
  RETURN QUERY
  WITH vector_matches AS (
    SELECT anime.mal_id, ROW_NUMBER() OVER (ORDER BY anime.synopsis_embedding <=> query_embedding) AS rank
    FROM public.anime
    WHERE anime.synopsis_embedding IS NOT NULL
    LIMIT 50
  ),
  text_matches AS (
    SELECT anime.mal_id, ROW_NUMBER() OVER (ORDER BY ts_rank(to_tsvector('english', anime.title || ' ' || anime.synopsis), plainto_tsquery('english', query_text)) DESC) AS rank
    FROM public.anime
    WHERE to_tsvector('english', anime.title || ' ' || anime.synopsis) @@ plainto_tsquery('english', query_text)
    LIMIT 50
  ),
  relation_counts AS (
    SELECT parent_mal_id AS mal_id, COUNT(*)::INT AS node_count
    FROM public.anime_relations
    GROUP BY parent_mal_id
  )
  SELECT
    a.mal_id,
    a.title,
    a.synopsis,
    a.score,
    COALESCE(r.node_count, 0) AS franchise_nodes,
    -- RRF Score + Franchise Boost (0.01 per relation node)
    COALESCE(1.0 / (60 + v.rank), 0.0) + COALESCE(1.0 / (60 + t.rank), 0.0) + (COALESCE(r.node_count, 0) * 0.01) AS combined_rank
  FROM public.anime a
  LEFT JOIN vector_matches v ON a.mal_id = v.mal_id
  LEFT JOIN text_matches t ON a.mal_id = t.mal_id
  LEFT JOIN relation_counts r ON a.mal_id = r.mal_id
  WHERE v.rank IS NOT NULL OR t.rank IS NOT NULL
  ORDER BY combined_rank DESC
  LIMIT match_count;
END;
$$;

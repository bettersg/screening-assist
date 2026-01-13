import os
import pickle
from typing import List, Dict, Any, Optional
import re

from sentence_transformers import SentenceTransformer
import faiss
import numpy as np
import logging

from rank_bm25 import BM25Okapi

logger = logging.getLogger(__name__)

class FAISSVectorStore:
    """FAISS-based vector store for document retrieval"""
    
    def __init__(self, store_path: str = "./data/vector_store"):
        self.store_path = store_path
        self.index_path = os.path.join(store_path, "index.faiss")
        self.metadata_path = os.path.join(store_path, "metadata.pkl")
        
        # Initialize embeddings model
        embeddings_model = os.getenv(
            "EMBEDDINGS_MODEL", 
            "sentence-transformers/all-MiniLM-L6-v2"
        )
        self.embedder = SentenceTransformer(embeddings_model)
        self.dimension = self.embedder.get_sentence_embedding_dimension()
        
        # Initialize or load index
        self.index = None
        self.metadata = []

        # BM25 index (keyword search)
        self._bm25: Optional[BM25Okapi] = None
        self._bm25_tokens: List[List[str]] = []

        os.makedirs(store_path, exist_ok=True)
        self._load_or_create_index()
    
    def _load_or_create_index(self):
        """Load existing index or create new one"""
        if os.path.exists(self.index_path) and os.path.exists(self.metadata_path):
            try:
                self.index = faiss.read_index(self.index_path)
                with open(self.metadata_path, 'rb') as f:
                    self.metadata = pickle.load(f)
                logger.info(f"Loaded existing index with {len(self.metadata)} documents")
                self._rebuild_bm25_index()
            except Exception as e:
                logger.error(f"Error loading index: {e}")
                self._create_new_index()
        else:
            self._create_new_index()
    
    def _create_new_index(self):
        """Create new FAISS index"""
        self.index = faiss.IndexFlatL2(self.dimension)
        self.metadata = []
        self._bm25 = None
        self._bm25_tokens = []
        logger.info("Created new FAISS index")

    def _tokenize_for_bm25(self, text: str) -> List[str]:
        if not text:
            return []
        # Simple, dependency-free tokenization suitable for BM25
        return re.findall(r"[a-z0-9]+", text.lower())

    def _rebuild_bm25_index(self) -> None:
        """(Re)build BM25 index from current metadata.

        Notes:
        - Uses the chunk text stored in metadata[...]["text"]
        - Called after loading index and after adding documents.
        """
        texts = [m.get("text", "") for m in self.metadata]
        self._bm25_tokens = [self._tokenize_for_bm25(t) for t in texts]

        # BM25Okapi can handle empty docs, but ensure we always have a list
        self._bm25 = BM25Okapi(self._bm25_tokens) if self._bm25_tokens else None
    
    def add_documents(self, chunks: List[Dict[str, Any]]):
        """Add document chunks to vector store"""
        try:
            texts = [chunk["text"] for chunk in chunks]
            
            # Generate embeddings
            logger.info(f"Generating embeddings for {len(texts)} chunks...")
            embeddings = self.embedder.encode(texts, show_progress_bar=True)
            
            # Add to FAISS index
            self.index.add(np.array(embeddings).astype('float32'))
            
            # Store metadata with text
            for chunk in chunks:
                metadata_with_text = chunk["metadata"].copy()
                metadata_with_text["text"] = chunk["text"]
                self.metadata.append(metadata_with_text)
            
            # Save index and metadata
            self._save_index()

            # Keep BM25 index in sync
            self._rebuild_bm25_index()
            
            logger.info(f"Added {len(chunks)} chunks to vector store")
        
        except Exception as e:
            logger.error(f"Error adding documents: {e}")
            raise
    
    def search(
        self, 
        query: str, 
        top_k: int = 5,
        document_types: Optional[List[str]] = None
    ) -> List[Dict[str, Any]]:
        """Search for relevant documents"""
        try:
            # Generate query embedding
            query_embedding = self.embedder.encode([query])
            
            # Search FAISS index
            # Get more results than needed for filtering
            search_k = min(top_k * 3, len(self.metadata))
            distances, indices = self.index.search(
                np.array(query_embedding).astype('float32'), 
                search_k
            )
            
            # Prepare results with metadata
            results = []
            for idx, distance in zip(indices[0], distances[0]):
                if idx < len(self.metadata):
                    metadata = self.metadata[idx]
                    
                    # Filter by document type if specified
                    if document_types and metadata.get("document_type") not in document_types:
                        continue
                    
                    # Convert distance to similarity score (0-1)
                    similarity = 1 / (1 + distance)
                    
                    results.append({
                        "metadata": metadata,
                        "relevance_score": float(similarity)
                    })
                    
                    if len(results) >= top_k:
                        break
            
            return results
        
        except Exception as e:
            logger.error(f"Error searching vector store: {e}")
            return []

    def search_keyword(
        self,
        query: str,
        top_k: int = 20,
        document_types: Optional[List[str]] = None,
    ) -> List[Dict[str, Any]]:
        """Keyword/BM25 search over the stored chunk texts.

        Returns the same shape as `search()`:
        - { "metadata": <chunk metadata>, "relevance_score": <float> }
        """
        try:
            if not self.metadata:
                return []

            # Lazily build BM25 if needed (e.g., metadata loaded but BM25 not ready)
            if self._bm25 is None:
                self._rebuild_bm25_index()
                if self._bm25 is None:
                    return []

            query_tokens = self._tokenize_for_bm25(query)
            if not query_tokens:
                return []

            scores = self._bm25.get_scores(query_tokens)
            if scores is None or len(scores) == 0:
                return []

            # Sort all docs by score descending; filter by doc type as needed
            ranked_indices = np.argsort(scores)[::-1]

            results: List[Dict[str, Any]] = []
            for idx in ranked_indices:
                meta = self.metadata[int(idx)]

                if document_types and meta.get("document_type") not in document_types:
                    continue

                score = float(scores[int(idx)])
                if score <= 0:
                    # BM25 scores are non-negative; once we hit 0, remaining will be 0
                    break

                results.append({
                    "metadata": meta,
                    "relevance_score": score,
                })

                if len(results) >= top_k:
                    break

            return results

        except Exception as e:
            logger.error(f"Error searching BM25 index: {e}")
            return []
    
    def get_context_for_question(
        self,
        question: str,
        document_types: Optional[List[str]] = None,
        top_k: int = 3
    ) -> str:
        """Get relevant context for a screening question"""
        results = self.search(question, top_k=top_k, document_types=document_types)
        
        if not results:
            return "No relevant protocol information found."
        
        context_parts = []
        for i, result in enumerate(results, 1):
            metadata = result["metadata"]
            context_parts.append(
                f"[Source: {metadata.get('title', 'Unknown')}, "
                f"Page {metadata.get('page_number', 'N/A')}]\n"
                f"{metadata.get('text', '')}"
            )
        
        return "\n\n".join(context_parts)
    
    def _save_index(self):
        """Save index and metadata to disk"""
        try:
            faiss.write_index(self.index, self.index_path)
            with open(self.metadata_path, 'wb') as f:
                pickle.dump(self.metadata, f)
            logger.info("Saved vector store index and metadata")
        except Exception as e:
            logger.error(f"Error saving index: {e}")
            raise
    
    def clear(self):
        """Clear the vector store"""
        self._create_new_index()
        self._save_index()
        logger.info("Cleared vector store")
    
    def get_stats(self) -> Dict[str, Any]:
        """Get statistics about the vector store"""
        doc_types = {}
        for meta in self.metadata:
            doc_type = meta.get("document_type", "unknown")
            doc_types[doc_type] = doc_types.get(doc_type, 0) + 1
        
        return {
            "total_chunks": len(self.metadata),
            "document_types": doc_types,
            "index_size": self.index.ntotal if self.index else 0
        }

# Global instance
vector_store = FAISSVectorStore()

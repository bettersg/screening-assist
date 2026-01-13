#!/usr/bin/env python3
"""
Rebuild the vector store with text content in metadata
"""
import os
import sys
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, str(Path(__file__).parent))

from document_processor.pdf_processor import pdf_processor
from vector_store.faiss_store import vector_store
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def rebuild_vector_store():
    """Rebuild vector store from existing PDFs"""
    
    # Path to documents
    docs_base = Path(__file__).parent / "api" / "docs"
    
    if not docs_base.exists():
        logger.error(f"Documents directory not found: {docs_base}")
        return
    
    # Find all PDF files recursively
    pdf_files = list(docs_base.rglob("*.pdf"))
    
    if not pdf_files:
        logger.error(f"No PDF files found in {docs_base}")
        return
    
    logger.info(f"Found {len(pdf_files)} PDF files to process")
    
    # Clear existing vector store
    logger.info("Clearing existing vector store...")
    vector_store._create_new_index()
    
    # Process each PDF
    for pdf_path in pdf_files:
        logger.info(f"\nProcessing: {pdf_path.name}")
        
        # Determine document type from filename
        if "SSSG" in pdf_path.name or "screening" in pdf_path.name.lower():
            doc_type = "screening_guide"
            title = "SSSG July 2019"
        elif "CARG" in pdf_path.name or "reporting" in pdf_path.name.lower():
            doc_type = "reporting_guide"
            title = "CARG July 2019"
        else:
            doc_type = "guide"
            title = pdf_path.stem
        
        try:
            # Process document
            chunks = pdf_processor.process_document(
                pdf_path=str(pdf_path),
                document_type=doc_type,
                title=title
            )
            
            logger.info(f"Processed {len(chunks)} chunks")
            
            # Add to vector store
            vector_store.add_documents(chunks)
            logger.info(f"Added to vector store successfully")
            
        except Exception as e:
            logger.error(f"Error processing {pdf_path.name}: {e}")
            continue
    
    # Get final stats
    stats = vector_store.get_stats()
    logger.info(f"\n=== Vector Store Rebuilt ===")
    logger.info(f"Total chunks: {stats['total_chunks']}")
    logger.info(f"Document types: {stats['document_types']}")
    logger.info(f"Index size: {stats['index_size']}")
    
    logger.info("\n✅ Vector store rebuild complete!")

if __name__ == "__main__":
    rebuild_vector_store()

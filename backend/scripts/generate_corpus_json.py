#!/usr/bin/env python3
"""
Generate protocol_corpus.json for client-side search

This script processes all PDFs in the docs directory and creates a JSON file
containing chunked text with metadata (chunk_id, content, document_title, 
document_type, page_number) suitable for client-side BM25 search.

Usage:
    python backend/scripts/generate_corpus_json.py

Output:
    frontend/public/protocol_corpus.json
"""

import os
import sys
import json
from pathlib import Path
from typing import List, Dict, Any

# Add parent directory to path
sys.path.insert(0, str(Path(__file__).parent.parent))

from document_processor.pdf_processor import pdf_processor
import logging

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


def generate_chunk_id(title: str, page_number: int, chunk_index: int) -> str:
    """Generate stable chunk ID"""
    return f"{title}:{page_number}:{chunk_index}"


def process_pdfs_to_corpus(docs_base: Path, output_path: Path) -> None:
    """Process all PDFs and generate corpus JSON"""
    
    if not docs_base.exists():
        logger.error(f"Documents directory not found: {docs_base}")
        return
    
    # Find all PDF files recursively
    pdf_files = list(docs_base.rglob("*.pdf"))
    
    if not pdf_files:
        logger.error(f"No PDF files found in {docs_base}")
        return
    
    logger.info(f"Found {len(pdf_files)} PDF files to process")
    
    corpus: List[Dict[str, Any]] = []
    
    # Process each PDF
    for pdf_path in pdf_files:
        logger.info(f"\nProcessing: {pdf_path.name}")
        
        # Determine document type and title from filename/path
        filename = pdf_path.name.lower()
        parent_dir = pdf_path.parent.name.lower()
        
        if "carg" in filename or "child" in filename:
            doc_type = "reporting_guide"
            title = "CARG July 2019"
        elif "varg" in filename or "vulnerable" in filename:
            doc_type = "reporting_guide"
            title = "VARG July 2019"
        elif "navh" in filename or "helpline" in filename:
            doc_type = "helpline"
            title = "NAVH Helpline"
        elif "sssg" in filename or "screening" in parent_dir:
            doc_type = "screening_guide"
            title = "SSSG July 2019"
        else:
            doc_type = "guide"
            title = pdf_path.stem
        
        try:
            # Process document into chunks
            chunks = pdf_processor.process_document(
                pdf_path=str(pdf_path),
                document_type=doc_type,
                title=title
            )
            
            logger.info(f"Processed {len(chunks)} chunks from {title}")
            
            # Transform to corpus format
            for chunk in chunks:
                metadata = chunk["metadata"]
                
                corpus_entry = {
                    "chunk_id": generate_chunk_id(
                        title=metadata["title"],
                        page_number=metadata["page_number"],
                        chunk_index=metadata["chunk_index"]
                    ),
                    "content": chunk["text"],
                    "document_title": metadata["title"],
                    "document_type": metadata["document_type"],
                    "page_number": metadata["page_number"]
                }
                
                corpus.append(corpus_entry)
            
        except Exception as e:
            logger.error(f"Error processing {pdf_path.name}: {e}")
            continue
    
    # Write corpus to JSON
    logger.info(f"\nWriting corpus to {output_path}")
    output_path.parent.mkdir(parents=True, exist_ok=True)
    
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(corpus, f, indent=2, ensure_ascii=False)
    
    # Print statistics
    file_size_mb = output_path.stat().st_size / (1024 * 1024)
    doc_types = {}
    for entry in corpus:
        doc_type = entry["document_type"]
        doc_types[doc_type] = doc_types.get(doc_type, 0) + 1
    
    logger.info(f"\n=== Corpus Generation Complete ===")
    logger.info(f"Total chunks: {len(corpus)}")
    logger.info(f"Document types: {doc_types}")
    logger.info(f"Output file size: {file_size_mb:.2f} MB")
    logger.info(f"Output path: {output_path}")
    logger.info("\n✅ Corpus JSON ready for client-side search!")


def main():
    """Main entry point"""
    # Determine paths
    script_dir = Path(__file__).parent
    project_root = script_dir.parent.parent
    
    # Look for docs in multiple possible locations
    possible_doc_paths = [
        project_root / "docs",
        project_root / "backend" / "api" / "docs",
        project_root / "backend" / "docs"
    ]
    
    docs_base = None
    for path in possible_doc_paths:
        if path.exists():
            docs_base = path
            logger.info(f"Using documents directory: {docs_base}")
            break
    
    if docs_base is None:
        logger.error("Could not find documents directory. Tried:")
        for path in possible_doc_paths:
            logger.error(f"  - {path}")
        sys.exit(1)
    
    # Output path
    output_path = project_root / "frontend" / "public" / "protocol_corpus.json"
    
    # Generate corpus
    process_pdfs_to_corpus(docs_base, output_path)


if __name__ == "__main__":
    main()

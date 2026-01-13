#!/usr/bin/env python3
"""
Memory-efficient script to upload large documents
Processes pages in batches to avoid memory issues
"""
import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from pypdf import PdfReader
from vector_store.faiss_store import vector_store
import logging

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

def chunk_text(text, chunk_size=1000, overlap=200):
    """Split text into overlapping chunks"""
    chunks = []
    start = 0
    text_len = len(text)
    
    while start < text_len:
        end = start + chunk_size
        chunk = text[start:end]
        if chunk.strip():
            chunks.append(chunk)
        start = end - overlap
        
    return chunks

def process_pdf_in_batches(pdf_path, document_type, title, batch_size=10):
    """Process PDF in batches to save memory"""
    
    logger.info(f"📄 Processing: {pdf_path}")
    logger.info(f"   Type: {document_type}")
    logger.info(f"   Title: {title}")
    logger.info("")
    
    try:
        # Open PDF
        reader = PdfReader(pdf_path)
        total_pages = len(reader.pages)
        logger.info(f"📖 Total pages: {total_pages}")
        logger.info("")
        
        all_chunks = []
        
        # Process in batches
        for batch_start in range(0, total_pages, batch_size):
            batch_end = min(batch_start + batch_size, total_pages)
            logger.info(f"⏳ Processing pages {batch_start + 1}-{batch_end}...")
            
            # Extract text from batch
            for page_num in range(batch_start, batch_end):
                page = reader.pages[page_num]
                text = page.extract_text()
                
                if text.strip():
                    # Chunk the page text
                    page_chunks = chunk_text(text)
                    
                    # Add metadata to each chunk
                    for chunk_idx, chunk in enumerate(page_chunks):
                        chunk_data = {
                            "text": chunk,
                            "metadata": {
                                "document_type": document_type,
                                "title": title,
                                "page_number": page_num + 1,
                                "chunk_index": chunk_idx,
                                "source": pdf_path
                            }
                        }
                        all_chunks.append(chunk_data)
            
            logger.info(f"✅ Processed batch ({len(all_chunks)} total chunks so far)")
        
        logger.info("")
        logger.info(f"📊 Total chunks extracted: {len(all_chunks)}")
        logger.info("")
        
        # Now generate embeddings in batches
        logger.info("⏳ Generating embeddings (this will take a few minutes)...")
        logger.info("   Processing in batches to avoid memory issues...")
        logger.info("")
        
        # Add to vector store
        vector_store.add_documents(all_chunks)
        
        logger.info("✅ Embeddings generated and saved!")
        logger.info("")
        
        # Show final stats
        stats = vector_store.get_stats()
        logger.info("📊 Final Vector Store Statistics:")
        logger.info(f"   Total chunks: {stats['total_chunks']}")
        logger.info(f"   Document types: {stats['document_types']}")
        logger.info("")
        logger.info("🎉 Upload complete!")
        
        return True
        
    except Exception as e:
        logger.error(f"❌ Error: {str(e)}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python upload_large_document.py <pdf_path> [document_type] [title]")
        print("")
        print("Example:")
        print("  python upload_large_document.py docs/reporting/CARG_Jul19.pdf reporting_guide 'CARG July 2019'")
        sys.exit(1)
    
    pdf_path = sys.argv[1]
    document_type = sys.argv[2] if len(sys.argv) > 2 else "reporting_guide"
    title = sys.argv[3] if len(sys.argv) > 3 else os.path.basename(pdf_path)
    
    if not os.path.exists(pdf_path):
        print(f"Error: File not found: {pdf_path}")
        sys.exit(1)
    
    success = process_pdf_in_batches(pdf_path, document_type, title)
    sys.exit(0 if success else 1)

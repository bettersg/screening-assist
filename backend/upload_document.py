#!/usr/bin/env python3
"""
Simple script to upload and process documents with progress tracking
"""
import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from document_processor.pdf_processor import pdf_processor
from vector_store.faiss_store import vector_store
import logging

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

def upload_document(pdf_path, document_type="reporting_guide", title=None):
    """Upload and process a document"""
    
    if not os.path.exists(pdf_path):
        logger.error(f"File not found: {pdf_path}")
        return False
    
    if title is None:
        title = os.path.basename(pdf_path)
    
    try:
        logger.info(f"📄 Processing: {pdf_path}")
        logger.info(f"   Type: {document_type}")
        logger.info(f"   Title: {title}")
        logger.info("")
        
        # Process document
        logger.info("⏳ Step 1/2: Extracting text from PDF...")
        chunks = pdf_processor.process_document(
            pdf_path=pdf_path,
            document_type=document_type,
            title=title
        )
        logger.info(f"✅ Extracted {len(chunks)} text chunks")
        logger.info("")
        
        # Add to vector store
        logger.info("⏳ Step 2/2: Generating embeddings (this may take a few minutes)...")
        vector_store.add_documents(chunks)
        logger.info(f"✅ Generated embeddings and saved to vector store")
        logger.info("")
        
        # Show stats
        stats = vector_store.get_stats()
        logger.info("📊 Vector Store Statistics:")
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
        print("Usage: python upload_document.py <pdf_path> [document_type] [title]")
        print("")
        print("Example:")
        print("  python upload_document.py docs/reporting/CARG_Jul19.pdf reporting_guide 'CARG July 2019'")
        sys.exit(1)
    
    pdf_path = sys.argv[1]
    document_type = sys.argv[2] if len(sys.argv) > 2 else "reporting_guide"
    title = sys.argv[3] if len(sys.argv) > 3 else None
    
    success = upload_document(pdf_path, document_type, title)
    sys.exit(0 if success else 1)

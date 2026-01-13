import os
from typing import List, Dict, Any
from pypdf import PdfReader
import logging

logger = logging.getLogger(__name__)

class PDFProcessor:
    """Process PDF documents for RAG system"""
    
    def __init__(self):
        self.chunk_size = 1000
        self.chunk_overlap = 200
    
    def extract_text(self, pdf_path: str) -> str:
        """Extract all text from PDF"""
        try:
            reader = PdfReader(pdf_path)
            text = ""
            
            for page in reader.pages:
                text += page.extract_text() + "\n\n"
            
            return text.strip()
        
        except Exception as e:
            logger.error(f"Error extracting text from {pdf_path}: {e}")
            raise Exception(f"Failed to process PDF: {str(e)}")
    
    def extract_with_metadata(self, pdf_path: str) -> List[Dict[str, Any]]:
        """Extract text with page numbers and metadata"""
        try:
            reader = PdfReader(pdf_path)
            pages = []
            
            for page_num, page in enumerate(reader.pages, start=1):
                text = page.extract_text()
                if text.strip():
                    pages.append({
                        "page_number": page_num,
                        "text": text.strip(),
                        "char_count": len(text)
                    })
            
            return pages
        
        except Exception as e:
            logger.error(f"Error extracting PDF with metadata: {e}")
            raise Exception(f"Failed to process PDF: {str(e)}")
    
    def chunk_text(self, text: str) -> List[str]:
        """Split text into overlapping chunks"""
        chunks = []
        start = 0
        text_length = len(text)
        
        while start < text_length:
            end = start + self.chunk_size
            
            # Try to break at sentence boundary
            if end < text_length:
                # Look for period followed by space
                period_pos = text.rfind('. ', start, end)
                if period_pos > start:
                    end = period_pos + 1
            
            chunk = text[start:end].strip()
            if chunk:
                chunks.append(chunk)
            
            start = end - self.chunk_overlap
        
        return chunks
    
    def process_document(
        self, 
        pdf_path: str,
        document_type: str,
        title: str
    ) -> List[Dict[str, Any]]:
        """Process PDF into chunks with metadata"""
        try:
            pages = self.extract_with_metadata(pdf_path)
            
            processed_chunks = []
            
            for page_data in pages:
                chunks = self.chunk_text(page_data["text"])
                
                for chunk_idx, chunk in enumerate(chunks):
                    processed_chunks.append({
                        "text": chunk,
                        "metadata": {
                            "document_type": document_type,
                            "title": title,
                            "page_number": page_data["page_number"],
                            "chunk_index": chunk_idx,
                            "source": pdf_path
                        }
                    })
            
            logger.info(f"Processed {len(processed_chunks)} chunks from {title}")
            return processed_chunks
        
        except Exception as e:
            logger.error(f"Error processing document {pdf_path}: {e}")
            raise

# Global instance
pdf_processor = PDFProcessor()

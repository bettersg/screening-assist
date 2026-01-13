#!/usr/bin/env python3
"""
Simple corpus generator - processes one PDF at a time to avoid memory issues
"""

import os
import sys
import json
from pathlib import Path
import pypdf

def extract_text_from_pdf(pdf_path: Path) -> list[dict]:
    """Extract text chunks from PDF with page numbers"""
    chunks = []
    
    try:
        with open(pdf_path, 'rb') as file:
            reader = pypdf.PdfReader(file)
            
            for page_num, page in enumerate(reader.pages, start=1):
                text = page.extract_text()
                if text.strip():
                    # Split into chunks by paragraphs
                    paragraphs = text.split('\n\n')
                    
                    for chunk_idx, paragraph in enumerate(paragraphs):
                        if len(paragraph.strip()) > 50:  # Skip very short chunks
                            chunks.append({
                                "chunk_id": f"{pdf_path.stem}:{page_num}:{chunk_idx}",
                                "content": paragraph.strip(),
                                "document_title": pdf_path.stem,
                                "document_type": "reporting_guide" if "CARG" in pdf_path.stem or "VARG" in pdf_path.stem else "screening_guide",
                                "page_number": page_num
                            })
    
    except Exception as e:
        print(f"Error processing {pdf_path}: {e}")
        return []
    
    return chunks

def main():
    """Generate corpus from PDFs"""
    docs_dir = Path("docs")
    output_path = Path("frontend/public/protocol_corpus.json")
    
    # Find PDFs in subdirectories
    pdf_files = []
    for subdir in ["screening", "reporting"]:
        pdf_files.extend((docs_dir / subdir).glob("*.pdf"))
    
    if not pdf_files:
        print("No PDF files found in docs/screening/ or docs/reporting/")
        return
    
    print(f"Found {len(pdf_files)} PDF files")
    
    all_chunks = []
    
    # Process each PDF
    for pdf_file in pdf_files:
        print(f"\nProcessing {pdf_file.name}...")
        chunks = extract_text_from_pdf(pdf_file)
        all_chunks.extend(chunks)
        print(f"  Extracted {len(chunks)} chunks")
    
    # Save corpus
    output_path.parent.mkdir(parents=True, exist_ok=True)
    
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(all_chunks, f, indent=2, ensure_ascii=False)
    
    file_size_mb = output_path.stat().st_size / (1024 * 1024)
    print(f"\n✅ Generated corpus with {len(all_chunks)} chunks")
    print(f"   File size: {file_size_mb:.2f} MB")
    print(f"   Output: {output_path}")

if __name__ == "__main__":
    main()

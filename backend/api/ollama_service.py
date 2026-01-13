import httpx
import json
import os
from typing import Dict, Any, List, Optional
import logging

logger = logging.getLogger(__name__)

class OllamaService:
    """Service for interacting with Ollama local LLM"""
    
    def __init__(self):
        self.endpoint = os.getenv("OLLAMA_ENDPOINT", "http://127.0.0.1:11434")
        self.model = os.getenv("OLLAMA_MODEL", "llama3.1:latest")
        self.timeout = 180.0  # 3 minutes for complex reasoning
    
    async def generate_completion(
        self, 
        prompt: str, 
        system_prompt: Optional[str] = None,
        temperature: float = 0.3
    ) -> str:
        """Generate completion from Ollama"""
        try:
            url = f"{self.endpoint}/api/generate"
            
            payload = {
                "model": self.model,
                "prompt": prompt,
                "stream": False,
                "options": {
                    "temperature": temperature
                }
            }
            
            if system_prompt:
                payload["system"] = system_prompt
            
            async with httpx.AsyncClient(timeout=self.timeout) as client:
                response = await client.post(url, json=payload)
                response.raise_for_status()
                
                result = response.json()
                return result.get("response", "")
        
        except httpx.TimeoutException:
            logger.error("Ollama request timed out")
            raise Exception("AI service timeout - please try again")
        except httpx.HTTPError as e:
            logger.error(f"Ollama HTTP error: {e}")
            raise Exception("AI service unavailable")
        except Exception as e:
            logger.error(f"Ollama error: {e}")
            raise Exception("Error generating AI response")
    
    async def get_screening_assistance(
        self,
        question_text: str,
        case_details: Dict[str, Any],
        protocol_context: str
    ) -> Dict[str, Any]:
        """Get AI assistance for screening questions"""
        
        system_prompt = """You are an AI assistant helping case workers with child abuse screening.
Your role is to:
1. Provide guidance based on established protocols
2. Highlight important considerations
3. Suggest what to look for or ask about
4. Reference relevant protocol sections

Be concise, professional, and protocol-focused. Never make definitive conclusions - only provide guidance."""

        prompt = f"""Context from screening protocols:
{protocol_context}

Current screening question: {question_text}

Case details:
- Child age: {case_details.get('child_age', 'Unknown')}
- Concern type: {case_details.get('concern_type', 'Unknown')}
- Initial description: {case_details.get('initial_description', 'None provided')}

Provide brief guidance (2-3 sentences) on what the case worker should consider when answering this question."""

        try:
            response = await self.generate_completion(
                prompt=prompt,
                system_prompt=system_prompt,
                temperature=0.3
            )
            
            return {
                "suggestion": response,
                "confidence": 0.85  # Placeholder - could implement confidence scoring
            }
        
        except Exception as e:
            logger.error(f"Error getting screening assistance: {e}")
            return {
                "suggestion": "AI assistance temporarily unavailable. Please refer to protocol documentation.",
                "confidence": 0.0
            }
    
    async def analyze_case_risk(
        self,
        screening_responses: List[Dict[str, Any]],
        case_details: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Analyze overall case risk and provide recommendations"""
        
        system_prompt = """You are analyzing a child abuse screening case.
Provide a brief risk assessment and recommendation based on the screening responses.
Be objective and protocol-focused."""

        # Format responses for analysis
        responses_text = "\n".join([
            f"Q: {r['question_text']}\nA: {r['response']}\nRisk Score: {r['risk_score']}"
            for r in screening_responses
        ])
        
        total_risk = sum(r.get('risk_score', 0) for r in screening_responses)
        
        prompt = f"""Case Details:
- Child age: {case_details.get('child_age')}
- Concern type: {case_details.get('concern_type')}

Screening Responses:
{responses_text}

Total Risk Score: {total_risk}

Based on these responses, provide:
1. Overall risk assessment (1-2 sentences)
2. Key concerns identified
3. Recommended next steps"""

        try:
            response = await self.generate_completion(
                prompt=prompt,
                system_prompt=system_prompt,
                temperature=0.2
            )
            
            return {
                "analysis": response,
                "total_risk_score": total_risk
            }
        
        except Exception as e:
            logger.error(f"Error analyzing case risk: {e}")
            return {
                "analysis": "Unable to generate AI analysis. Please review screening responses manually.",
                "total_risk_score": total_risk
            }
    
    async def search_protocols(
        self,
        query: str,
        context_documents: List[str]
    ) -> List[str]:
        """Search protocol documents for relevant information"""
        
        system_prompt = """You are helping locate relevant information in child abuse screening protocols.
Extract the most relevant sections that answer the query."""

        prompt = f"""Query: {query}

Available protocol sections:
{chr(10).join(context_documents)}

Identify the 2-3 most relevant sections that address this query."""

        try:
            response = await self.generate_completion(
                prompt=prompt,
                system_prompt=system_prompt,
                temperature=0.1
            )
            
            # Parse response into list of relevant sections
            return [line.strip() for line in response.split('\n') if line.strip()]
        
        except Exception as e:
            logger.error(f"Error searching protocols: {e}")
            return []

# Global instance
ollama_service = OllamaService()

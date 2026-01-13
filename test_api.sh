#!/bin/bash

echo "=== Testing Backend API ==="
echo ""

echo "1. Health Check:"
curl -s http://localhost:8000/health | jq '.' || echo "Backend not running or jq not installed"
echo ""

echo "2. Document Stats:"
curl -s http://localhost:8000/api/documents/stats | jq '.' || echo "Error getting stats"
echo ""

echo "3. Document Search Test:"
curl -s -X POST http://localhost:8000/api/documents/search \
  -H "Content-Type: application/json" \
  -d '{"query": "physical abuse", "top_k": 2}' | jq '.' || echo "Error searching"
echo ""

echo "=== Test Complete ==="

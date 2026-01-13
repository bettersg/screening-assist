---
title: Backend Deployment Decision Log — FastAPI + Local FAISS
status: proposed
owner: team
last_updated: 2025-12-25
---

# Context
The frontend (React + Vite SPA) is deployed successfully to Firebase Hosting.

The backend exists because the application retrieves protocol documents from an embeddings-based vector store. In the current implementation, the vector store is a **local FAISS index** (files on disk), accessed via **FastAPI**.

This document records backend deployment options and the rationale/tradeoffs so the team can make (and later revisit) an informed decision.

# Goals / Requirements
- Serve an HTTP API for retrieval (and potentially RAG), e.g. `/api/search`.
- Keep secrets out of the frontend (API keys, credentials).
- Ensure the FAISS index is available at runtime.
- Support authenticated access (caseworker-only).
- Minimize operational overhead for MVP.
- Maintain a clear path to scaling and index updates.

# Non-goals (for MVP)
- Fully managed vector database migration.
- Real-time index updates.
- Multi-region HA.

# Architectural Baseline (recommended separation)
- **Frontend**: Firebase Hosting (static SPA)
- **Backend**: deploy FastAPI separately and call it from the frontend (optionally via a Hosting rewrite/proxy)

Reason: Firebase Hosting is a CDN for static assets; it does not run FastAPI.

# Key Constraint: “Local FAISS” in Production
FAISS indexes are file-based. In production we must decide where the FAISS index files live:
- baked into the service artifact (container)
- downloaded from an object store at startup
- stored on a persistent volume
- replaced with a managed vector store

The decision on backend hosting and index storage are coupled.

# Options

## Option A — Cloud Run (FastAPI container) + FAISS index baked into the container image (MVP)
**How it works**
- Build a container image containing:
  - FastAPI service
  - FAISS index files + metadata mapping files
- On startup, load index from disk into memory.

**Pros**
- Lowest complexity for MVP.
- No additional infra besides Cloud Run.
- Predictable runtime (index always present).

**Cons**
- Updating the index requires rebuild + redeploy.
- Large indexes increase image size and deploy time.
- Cold start may include index load time.

**Good fit when**
- Index changes infrequently.
- Index size is manageable.


## Option B — Cloud Run + FAISS index stored in Cloud Storage, downloaded at startup (better index update story)
**How it works**
- Put FAISS index files in a GCS bucket.
- On service startup (or first request), download index files to local ephemeral disk.
- Load into memory.

**Pros**
- Update index without rebuilding the container.
- Keeps container smaller.

**Cons**
- More moving parts (startup download, caching, versioning).
- Cold starts can be slower (network + download).
- Must handle partial downloads / integrity checks.

**Good fit when**
- Index is too large to comfortably bake into image.
- Index updates are semi-regular.


## Option C — Cloud Run + persistent volume (e.g., Filestore / GCE) (advanced)
**How it works**
- Run backend on an environment where persistent disk can be mounted.

**Pros**
- Avoid repeated downloads.

**Cons**
- Higher ops complexity.
- Less “serverless” and more infra to maintain.


## Option D — Firebase Functions (not recommended for FastAPI + FAISS)
**Why it’s not ideal**
- Python functions can run HTTP handlers, but FastAPI/ASGI + FAISS file loading is awkward.
- Cold start and memory constraints can be problematic.
- Packaging large FAISS assets is generally painful.


## Option E — Firebase App Hosting (generally not a fit for this backend)
**Why it’s not ideal**
- App Hosting is targeted at web app runtimes / SSR-style deployments.
- It does not solve the core need: a durable way to run FastAPI + manage local FAISS index files.


## Option F — Migrate to managed vector DB (future)
Examples: Postgres + pgvector (Supabase), Pinecone, Weaviate, etc.

**Pros**
- Better scaling and update story.
- Less coupling to local filesystem.

**Cons**
- Migration effort and operational cost.

# Recommended Path (MVP)
**Recommend Option A:** Cloud Run + containerized FastAPI + FAISS index baked into the container.

Rationale:
- Fastest path to production-like backend.
- Keeps the system simple while the product is still evolving.
- Provides a clean path to Option B if index size/updates demand it.

# Decision Checklist (fill in during team discussion)
- FAISS index size (approx): ________
- Expected index update frequency: ________
- Target latency requirement: ________
- Auth requirement and approach (JWT/session): ________
- Hosting rewrite preference:
  - Frontend calls backend directly (separate domain): ________
  - Firebase Hosting rewrite `/api/**` -> backend: ________

# Implementation Notes (once decision is finalized)

## Frontend -> Backend routing
- In dev, Vite proxies `/api` to localhost.
- In prod, choose one:
  - Set `VITE_API_BASE_URL` to the Cloud Run URL
  - Or add Firebase Hosting rewrites so frontend calls `/api/**`

## Secrets / config
- Do not embed secrets in frontend.
- Use Cloud Run environment variables (and Secret Manager if needed).

## Observability
- Add structured logs for:
  - index load time
  - query latency
  - result counts
  - errors/exceptions

# Open Questions
- Where do the FAISS index files live today in the repo and what are the filenames?
- Are we using OpenAI (or another provider) for embeddings/reranking at query time?
- How will authentication be enforced for document retrieval endpoints?

# Status
- Frontend hosting: **done** (Firebase Hosting validated)
- Backend deployment decision: **pending team discussion**

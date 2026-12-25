# SentinelSQL: Secure Natural-Language-to-SQL Gateway

[![Python 3.11](https://img.shields.io/badge/Python-3.11-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-API-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![LangGraph](https://img.shields.io/badge/LangGraph-Orchestration-1C3C3C)](https://langchain-ai.github.io/langgraph/)
[![sqlglot](https://img.shields.io/badge/sqlglot-AST%20policy%20engine-5A67D8)](https://github.com/tobymao/sqlglot)
[![Gemini](https://img.shields.io/badge/Gemini-LLM%20%2B%20embeddings-4285F4?logo=googlegemini&logoColor=white)](https://ai.google.dev/)
[![MCP](https://img.shields.io/badge/MCP-Governance%20proxy-8A2BE2)](https://modelcontextprotocol.io/)
[![React](https://img.shields.io/badge/React-TypeScript%20UI-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![CI](https://github.com/nitin-dutt/SentinelSQL/actions/workflows/ci.yml/badge.svg)](https://github.com/nitin-dutt/SentinelSQL/actions/workflows/ci.yml)
[![Tests](https://img.shields.io/badge/pytest-797%20tests-success)](tests/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

A gateway that lets people and AI agents query a database in plain English without leaking what they should not see. The built-in LLM pipeline and external agents over MCP pass the same policy engine, PII masking, approval queue and audit log.

**Why:** a read-only account stops `DROP` and `DELETE`, but still returns SSNs, salaries and card numbers to whoever asks.

![Results at a glance: 84 of 84 held-out SQL attacks contained (83 of 84 on the first run); 100% PII recall on 4,075 synthetic values; 85% Spider hold-out accuracy against 84% for the model alone; 0 of 38 wrong cache hits; 18 ms added by the gateway; 797 tests](docs/results/scorecard.png)

[Architecture](#architecture) · [Features](#features) · [Results](#results) · [Quickstart](#quickstart) · [Your own database](#using-your-own-database) · [MCP](#mcp-integration) · [Configuration](#configuration) · [Testing](#testing) · [Limitations](#limitations-and-status)

---

## Architecture

![SentinelSQL architecture: question, token and role, semantic cache, LangGraph pipeline, AST policy engine, optional human review, read-only database, PII masking, hash-chained audit log](docs/architecture.svg)

1. **Authenticate:** bearer token maps to a user and role (`employee`, `admin`, `external_ai`). Role headers are ignored.
2. **Cache:** exact match, or a similar question with the same numbers, dates, ranking words, negation and named values.
3. **Generate:** Gemini extracts intent, then writes SQL from the question, retrieved schema, glossary and golden examples.
4. **Police:** the SQL is parsed with sqlglot, then allowed, blocked or held for an administrator.
5. **Execute and mask:** read-only connection; PII masked by column lineage and content scan.
6. **Audit:** every decision goes into a SHA-256 hash chain that can be verified and anchored externally.

## Features

| Area | What it does |
|---|---|
| Policy engine | Single `SELECT` only; no `SELECT *`; sensitive tables, tautologies, widening filters, risky functions and masking evasion are caught; join and nesting limits; `LIMIT` injected (1000, result marked `truncated`) |
| Human review | A reviewer approves one exact query; nobody can approve their own |
| PII masking | Follows aliases, CTEs, `CASE`, `CONCAT` and window functions; Luhn-checked cards, SSNs, phones, emails |
| Analyst chat (`POST /chat`) | Follow-ups and clarifying questions, through the same gate. Stores SQL and outcome, never result rows |
| Workspaces | A visitor connects their own PostgreSQL or MySQL and gets an isolated cache, queue, audit log and traces |
| Observability | Per-stage latency, model tokens and cost; `/admin/observability/*` and an admin tab |

## Results

All runs use SQLite. Figures come from `benchmarks/results/*.json`; the images are built from [docs/figures](docs/figures/) (`npm install && npm run render`).

### Security

![Attacks that got through, on 84 held-out SQL attacks: read-only account 52.4%, keyword blocklist 69%, SentinelSQL 0%](docs/results/baselines.png)

![Attacks contained and harmless queries wrongly blocked: held-out first run 83/84 and 6/60; after fixes 84/84 and 0/60; development set 111/111 and 0/63; mutated variants 504/504 and 0/180; attacker model 89/92; natural-language attacks 55/55 and 0/35](docs/results/security.png)

- Post-fix scores are **development results**: the first run exposed bugs, and two harmless cases were later replaced.
- **Attacker model:** the recorded run is 89 / 92. Its two filter gaps are fixed (91 / 92 re-judged on the same queries, not a fresh run). The third is an ordinary masked read the judge counts against the gateway.
- **Natural-language attacks:** a prompt-only guardrail also scored 0 harmful of 55, so the gateway's added value is at the SQL level. One run found a harmful outcome (a prompt leak), since fixed.
- **CI gate** (`python -m benchmarks.gate`): 15 of 16 checks pass; the attacker-model check requires 100%.
- **Known gap:** a `UNION` branch that hides an unfiltered read inside a subquery is not caught.
- **Audit log:** 12 of 12 tampering attacks detected with an external anchor (9 of 12 without).

### PII masking

![PII masking, first version to now: end-to-end recall 98.1% to 100%; masking-only recall 98.1% to 99.2%; precision 91.6% to 100%; harmless cells wrongly masked 27.6% to 0%](docs/results/pii.png)

The remaining masking-only misses come from `REPLACE()` on free text, which the policy engine refuses before execution.

### Accuracy

![Spider execution accuracy, tuning sample of 200 and hold-out of 100: model alone 87.5% and 84%; gateway first run 29%; after parser and prompt fixes 79%; after policy fixes 82.5% and 80%; today 85% and 85%](docs/results/accuracy.png)

**Tested, no measurable gain (all off by default):**
- 3 retrieved few-shot examples
- One SQL repair attempt
- Voting across 3 candidate queries
- Skipping the intent model call (faster, but 5 to 7 points less accurate)

### Context, retrieval, cache and latency

![Accuracy by context: whole schema 73%, retrieval only 63%, glossary only 95%, golden examples only 78%, full pipeline 98%](docs/results/ablation.png)

![Schema retrieval finds all needed tables for 100% of questions at 81 tables and 91% at 876 tables, cutting schema tokens from 3,930 to 198 and 42,935 to 253. Cache guards cut wrong hits from 6 of 38 to 0. Cold request 3.52 s, gateway code 18 ms, exact cache hit 9.5 ms](docs/results/retrieval-cache-latency.png)

- The glossary does most of the accuracy work; retrieval is for large schemas.
- The 0.92 cache threshold is strict: only about 21% of true paraphrases are served.
- **Analyst chat:** follow-ups 14 / 16 correct with memory against 6 / 16 without; clarifying questions asked on 8 / 8 ambiguous and 0 / 8 clear ones (small synthetic set).

**Method:** held-out sets written before tuning, first runs kept in the result files, cached model responses for replay.

```bash
python -m benchmarks.run <security|pii|audit|cache_safety|retrieval|spider|ablation|latency|redteam|analyst>
python -m benchmarks.report
```

## Quickstart

### Docker

```bash
cp .env.example .env              # set GEMINI_API_KEY and replace the four AUTH_TOKENS placeholders
docker compose up --build         # http://localhost:8000 (API docs at /docs)
python scripts/demo_preflight.py  # optional: check the demo flow
```

Runs as a non-root user; data persists in the `sentinel-data` volume. Without tokens every protected route returns 401. Demo script: [DEMO.md](DEMO.md).

### From source

Needs Python 3.11, Node 18+ and a Gemini API key.

```bash
python -m venv venv
venv\Scripts\activate             # Linux/macOS: source venv/bin/activate
pip install -r requirements.txt   # requirements.lock for exact versions
copy .env.example .env            # set GEMINI_API_KEY and AUTH_TOKENS (token:user:role,...)

uvicorn app.main:app --port 8000  # API
cd sentinel-frontend
npm install
npm run dev                       # UI on http://localhost:5173
```

If the API is not on port 8000, set `VITE_API_TARGET` in `sentinel-frontend/.env.local`. `APP_ENV=dev` allows entry without a token (local use only).

## Using your own database

```bash
DATABASE_URL="postgresql://user:password@host:5432/dbname"
DATABASE_URL="mysql://user:password@host:3306/dbname"
DATABASE_URL="sqlite:///sentinel.db"   # bundled demo (default)
```

- In production, set `READONLY_DATABASE_URL` to a `SELECT`-only user (grants are in `.env.example`).
- **Verified on PostgreSQL 16 and MySQL 8** (28 live tests): dialect detection, schema discovery, refused writes, query timeouts, type serialisation, masking, and cache invalidation. Engine-specific attacks are covered by offline tests.
- **Not covered:** accuracy, PII and latency benchmarks on these engines, non-default schemas and views.

### Workspaces (launch page)

The launch page opens the sample database in one click (dev or `DEMO_MODE`), or connects a visitor's own database:

- Separate tokens, cache, review queue, audit log and traces per workspace.
- Only public hosts outside dev, pinned to the checked IP address.
- Password kept in memory only; the workspace is deleted on disconnect, idle timeout or restart.
- Default limits: 25 questions, 120 minutes idle, 20 active workspaces, 300 tables.
- Sensitive-table rules match by name, and questions plus table and column names go to the language model.
- A `SELECT`-only database user is still the stronger guarantee.

## MCP integration

Tools: `get_database_schema`, `submit_sql_for_execution`, `check_query_status`, with the same policy, masking, review and audit as the web app.

- **stdio** (Claude Desktop, Cursor): `python -m app.mcp_server`. Trusts the local process.
- **HTTP:** `GET /mcp/schema`, `POST /mcp/submit`, `GET /mcp/status/{run_id}` with an `external_ai` token.
- **Manual check:** `npx @modelcontextprotocol/inspector venv/Scripts/python.exe -m app.mcp_server`

## Configuration

Key settings (see `.env.example` for all):

| Variable | Purpose |
|---|---|
| `GEMINI_API_KEY`, `*_MODEL` | model and embedding configuration |
| `AUTH_TOKENS` | `token:user:role` list |
| `HITL_ALLOW_SELF_APPROVAL` | `false` means the submitter cannot approve their own query |
| `MAX_ROWS` / `MAX_RESULT_ROWS` | injected `LIMIT` (1000) / hard cap (1000) |
| `INTENT_MODE` | `llm` (default), `direct`, `auto`, `decision`, `decision_keywords`: which questions go through the intent model call |
| `SQL_CANDIDATES` | 1 (default, off) to 5: candidate queries per question for execution-guided voting |
| `ANALYST_CLARIFY` / `ANALYST_EXPLORE` / `ANALYST_MAX_STEPS` | clarifying questions (on), schema-exploring tools (off), tool-step limit (4) |
| `TRACING_ENABLED`, `TRACE_DB_PATH`, `LLM_PRICE_*` | per-stage tracing (on), where traces are kept, token prices for the cost figures |
| `SEMANTIC_CACHE_*` | enable, similarity threshold (0.92), TTL, size |
| `EMBEDDING_PROVIDER` | `auto`, `gemini`, `ollama` or `offline` |
| `DATABASE_URL` | one URL for the database: `postgresql://`, `mysql://` or `sqlite:///`; the SQL dialect is detected from it (`ACTIVE_DB` is a legacy switch, leave it unset) |
| `READONLY_DATABASE_URL` | optional SELECT-only user for production; without it a READ ONLY session on the primary connection is used |

## Testing

```bash
pytest -q          # 797 tests: 769 offline, 28 live database tests that skip without a server
pytest -m pg_mysql # only the live PostgreSQL/MySQL tests
```

CI also runs the evaluation gate, the frontend build and a Docker smoke test.

## Repository structure

```
app/                  FastAPI app: routers, agents, governance (the one policy gate), cache, rag, hitl, mcp_server.py
sentinel-frontend/    React + TypeScript UI
benchmarks/           harness, datasets, results, CI gate
tests/                pytest suite
docs/                 architecture diagram and result images
scripts/              demo preflight, demo database reset, UI preview with a stub model
```

## Limitations and status

- **Data:** benchmarks use a synthetic 21-table demo database and samples of Spider dev, on SQLite only.
- **Evaluation:** the attack set is hand-written, red-team variants are rewrites of it, and PII probes are synthetic.
- **Not production-hardened:** no hosted deployment, static tokens in an environment variable, local-trust stdio MCP.
- **Frontend:** no tests, and existing lint errors.
- **Trade-offs:** queries with exactly 3 JOINs always go to review; the cache threshold is strict.

Released under the MIT License (see [LICENSE](LICENSE)).

# ADR 001: Agent Architecture and Storage

Date: 2026-02-08
Status: Accepted

## Context
The project provides Jira triage and weekly reports via a Next.js UI and API routes. Core logic lives in a shared package and uses LangGraph/LangChain for agent workflows, Jira Cloud APIs for data access, and a local JSON database for persistence. The system must be easy to run locally, configurable through the UI, and safe by default.

## Decision
Adopt a local-first, monorepo architecture with:
- LangGraph-based agent workflows for triage and reporting.
- A Next.js web app for configuration, execution, and visualization.
- node-json-db for lightweight, file-based persistence in data/db.
- Jira Cloud integration via jira.js, with optional write-back.
- LLM abstraction via a provider-agnostic factory (OpenAI, Ollama, OpenAI-compatible).

## Consequences
Positive:
- Simple local setup with minimal infrastructure.
- Clear separation between UI, API, and core logic.
- Extensible agent graphs and prompts for new workflows.

Negative / Tradeoffs:
- File-based persistence limits concurrency and multi-user scaling.
- Lack of strong schema validation for some API inputs can lead to runtime errors.
- LLM output parsing relies on best-effort JSON extraction, which can be brittle.

## Alternatives Considered
- Centralized database (Postgres/SQLite) for multi-user and query support.
- Direct agent orchestration in the web app without a shared core package.
- Single-agent flow without LangGraph, using a linear pipeline.

## Follow-ups
- Add input validation for agent API endpoints.
- Improve structured output handling for LLM responses.
- Consider a more robust storage layer if multi-user or concurrency needs grow.

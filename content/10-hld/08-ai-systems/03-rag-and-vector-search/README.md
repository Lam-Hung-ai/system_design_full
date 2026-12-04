---
type: module
id: hld/ai-systems/rag-and-vector-search
title: "RAG & Vector Search – Truy xuất tăng cường sinh"
track: hld
level: 4
lesson_plan: ready
prerequisites:
  - "hld/data/nosql-databases"
  - "hld/data/search-and-geospatial"
technologies: []
sources: []
concepts:
  - "Embeddings"
  - "Chunking Strategies"
  - "Vector Index (HNSW, IVF, PQ)"
  - "ANN Recall vs Latency Trade-off"
  - "Hybrid Search (BM25 + Vector)"
  - "Reranking"
  - "Metadata Filtering"
  - "Ingestion & Incremental Indexing Pipeline"
  - "Context Assembly & Token Budget"
  - "Grounding & Citations"
  - "RAG Evaluation (retrieval and generation)"
  - "Index Freshness & Deletion"
  - "Per-document Access Control in RAG"
  - "RAG vs Fine-tuning"
  - "Query Rewriting & Multi-step Retrieval"
added_concepts:
  - "Embeddings"
  - "Chunking Strategies"
  - "Vector Index (HNSW, IVF, PQ)"
  - "ANN Recall vs Latency Trade-off"
  - "Hybrid Search (BM25 + Vector)"
  - "Reranking"
  - "Metadata Filtering"
  - "Ingestion & Incremental Indexing Pipeline"
  - "Context Assembly & Token Budget"
  - "Grounding & Citations"
  - "RAG Evaluation (retrieval and generation)"
  - "Index Freshness & Deletion"
  - "Per-document Access Control in RAG"
  - "RAG vs Fine-tuning"
  - "Query Rewriting & Multi-step Retrieval"
out_of_scope: []
---

# RAG & Vector Search – Truy xuất tăng cường sinh

## Vai trò trong khoá học

Thiết kế hệ thống truy xuất để mô hình trả lời dựa trên dữ liệu riêng: embedding, vector index, hybrid search, rerank, và các vấn đề production (ingest, độ tươi, phân quyền từng tài liệu, đánh giá). Học sau NoSQL và Search.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [Embedding và vector index: HNSW, IVF, PQ và đánh đổi recall/latency](01-embeddings-and-vector-indexes/README.md) | `planned` | 40 | 4 |
| 02 | [Pipeline RAG: chunking, hybrid search, rerank, ghép ngữ cảnh](02-rag-pipeline/README.md) | `planned` | 40 | 6 |
| 03 | [RAG trong production: ingest, độ tươi, phân quyền, đánh giá](03-rag-in-production/README.md) | `planned` | 40 | 5 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **15/15** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| + Embeddings | [embeddings-and-vector-indexes](01-embeddings-and-vector-indexes/README.md) |
| + Chunking Strategies | [rag-pipeline](02-rag-pipeline/README.md) |
| + Vector Index (HNSW, IVF, PQ) | [embeddings-and-vector-indexes](01-embeddings-and-vector-indexes/README.md) |
| + ANN Recall vs Latency Trade-off | [embeddings-and-vector-indexes](01-embeddings-and-vector-indexes/README.md) |
| + Hybrid Search (BM25 + Vector) | [rag-pipeline](02-rag-pipeline/README.md) |
| + Reranking | [rag-pipeline](02-rag-pipeline/README.md) |
| + Metadata Filtering | [embeddings-and-vector-indexes](01-embeddings-and-vector-indexes/README.md) |
| + Ingestion & Incremental Indexing Pipeline | [rag-in-production](03-rag-in-production/README.md) |
| + Context Assembly & Token Budget | [rag-pipeline](02-rag-pipeline/README.md) |
| + Grounding & Citations | [rag-pipeline](02-rag-pipeline/README.md) |
| + RAG Evaluation (retrieval and generation) | [rag-in-production](03-rag-in-production/README.md) |
| + Index Freshness & Deletion | [rag-in-production](03-rag-in-production/README.md) |
| + Per-document Access Control in RAG | [rag-in-production](03-rag-in-production/README.md) |
| + RAG vs Fine-tuning | [rag-in-production](03-rag-in-production/README.md) |
| + Query Rewriting & Multi-step Retrieval | [rag-pipeline](02-rag-pipeline/README.md) |
<!-- sd:end coverage -->

---
type: module
id: hld/ai-systems/llm-serving
title: "LLM Serving – Phục vụ mô hình ngôn ngữ lớn"
track: hld
level: 4
lesson_plan: ready
prerequisites:
  - "hld/foundations/capacity-estimation"
  - "hld/scale-and-performance/scalability"
  - "hld/foundations/api-design"
technologies: []
sources: []
concepts:
  - "Tokens & Context Window"
  - "Autoregressive Decoding"
  - "Prefill vs Decode Phases"
  - "Latency Metrics for LLMs (TTFT, inter-token latency)"
  - "KV Cache"
  - "Continuous Batching"
  - "PagedAttention"
  - "Quantization"
  - "Speculative Decoding"
  - "Tensor & Pipeline Parallelism"
  - "GPU Memory Estimation (weights + KV cache)"
  - "Streaming Responses (SSE)"
  - "Token-based Rate Limiting & Quotas"
  - "Prompt Caching"
  - "Semantic Cache"
  - "Model Routing & Cascades"
  - "GPU Autoscaling & Cold Start"
  - "Cost per Token Estimation"
  - "Multi-tenant LLM Serving"
added_concepts:
  - "Tokens & Context Window"
  - "Autoregressive Decoding"
  - "Prefill vs Decode Phases"
  - "Latency Metrics for LLMs (TTFT, inter-token latency)"
  - "KV Cache"
  - "Continuous Batching"
  - "PagedAttention"
  - "Quantization"
  - "Speculative Decoding"
  - "Tensor & Pipeline Parallelism"
  - "GPU Memory Estimation (weights + KV cache)"
  - "Streaming Responses (SSE)"
  - "Token-based Rate Limiting & Quotas"
  - "Prompt Caching"
  - "Semantic Cache"
  - "Model Routing & Cascades"
  - "GPU Autoscaling & Cold Start"
  - "Cost per Token Estimation"
  - "Multi-tenant LLM Serving"
out_of_scope: []
---

# LLM Serving – Phục vụ mô hình ngôn ngữ lớn

## Vai trò trong khoá học

Dạy cách phục vụ LLM ở quy mô lớn: vì sao suy luận bị giới hạn bởi bộ nhớ (KV cache) chứ không chỉ tính toán, các kỹ thuật tăng throughput, ước lượng GPU và chi phí bằng napkin math, và lớp API (streaming, rate limit theo token, cache). Học sau Capacity Estimation.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [Suy luận LLM từ trong ra ngoài: token, prefill/decode, KV cache](01-llm-inference-basics/README.md) | `planned` | 35 | 5 |
| 02 | [Tăng throughput: batching, PagedAttention, quantization, parallelism](02-serving-throughput/README.md) | `planned` | 40 | 5 |
| 03 | [Ước lượng GPU và chi phí: napkin math cho LLM](03-llm-capacity-and-cost/README.md) | `planned` | 35 | 3 |
| 04 | [Lớp API cho LLM: streaming, rate limit theo token, cache, routing](04-llm-api-layer/README.md) | `planned` | 35 | 6 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **19/19** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| + Tokens & Context Window | [llm-inference-basics](01-llm-inference-basics/README.md) |
| + Autoregressive Decoding | [llm-inference-basics](01-llm-inference-basics/README.md) |
| + Prefill vs Decode Phases | [llm-inference-basics](01-llm-inference-basics/README.md) |
| + Latency Metrics for LLMs (TTFT, inter-token latency) | [llm-inference-basics](01-llm-inference-basics/README.md) |
| + KV Cache | [llm-inference-basics](01-llm-inference-basics/README.md) |
| + Continuous Batching | [serving-throughput](02-serving-throughput/README.md) |
| + PagedAttention | [serving-throughput](02-serving-throughput/README.md) |
| + Quantization | [serving-throughput](02-serving-throughput/README.md) |
| + Speculative Decoding | [serving-throughput](02-serving-throughput/README.md) |
| + Tensor & Pipeline Parallelism | [serving-throughput](02-serving-throughput/README.md) |
| + GPU Memory Estimation (weights + KV cache) | [llm-capacity-and-cost](03-llm-capacity-and-cost/README.md) |
| + Streaming Responses (SSE) | [llm-api-layer](04-llm-api-layer/README.md) |
| + Token-based Rate Limiting & Quotas | [llm-api-layer](04-llm-api-layer/README.md) |
| + Prompt Caching | [llm-api-layer](04-llm-api-layer/README.md) |
| + Semantic Cache | [llm-api-layer](04-llm-api-layer/README.md) |
| + Model Routing & Cascades | [llm-api-layer](04-llm-api-layer/README.md) |
| + GPU Autoscaling & Cold Start | [llm-capacity-and-cost](03-llm-capacity-and-cost/README.md) |
| + Cost per Token Estimation | [llm-capacity-and-cost](03-llm-capacity-and-cost/README.md) |
| + Multi-tenant LLM Serving | [llm-api-layer](04-llm-api-layer/README.md) |
<!-- sd:end coverage -->

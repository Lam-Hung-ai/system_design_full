---
type: module
id: hld/ai-systems/llm-applications
title: "LLM Applications – Ứng dụng và agent dựa trên LLM"
track: hld
level: 4
lesson_plan: ready
prerequisites:
  - "hld/ai-systems/llm-serving"
  - "hld/ai-systems/rag-and-vector-search"
  - "hld/architecture-and-integration/messaging"
technologies: []
sources: []
concepts:
  - "Workflows vs Agents"
  - "Tool Use & Function Calling"
  - "Agent Loop & Orchestration"
  - "Short-term and Long-term Memory"
  - "Structured Outputs & Validation"
  - "Guardrails & Content Safety"
  - "Prompt Injection & Data Exfiltration"
  - "PII & Data Privacy with LLMs"
  - "Timeouts, Retries & Fallbacks for LLM Calls"
  - "Evaluation: Offline Evals and LLM-as-Judge"
  - "Human Feedback & Online Monitoring"
  - "Observability for LLM Apps (traces, tokens, cost)"
  - "Prompt & Model Versioning"
  - "Cost Control (budgets, caching, smaller models)"
  - "Long-running & Asynchronous Agent Tasks"
added_concepts:
  - "Workflows vs Agents"
  - "Tool Use & Function Calling"
  - "Agent Loop & Orchestration"
  - "Short-term and Long-term Memory"
  - "Structured Outputs & Validation"
  - "Guardrails & Content Safety"
  - "Prompt Injection & Data Exfiltration"
  - "PII & Data Privacy with LLMs"
  - "Timeouts, Retries & Fallbacks for LLM Calls"
  - "Evaluation: Offline Evals and LLM-as-Judge"
  - "Human Feedback & Online Monitoring"
  - "Observability for LLM Apps (traces, tokens, cost)"
  - "Prompt & Model Versioning"
  - "Cost Control (budgets, caching, smaller models)"
  - "Long-running & Asynchronous Agent Tasks"
out_of_scope: []
---

# LLM Applications – Ứng dụng và agent dựa trên LLM

## Vai trò trong khoá học

Xây ứng dụng và agent trên LLM: workflow vs agent, tool use, bộ nhớ, an toàn (guardrails, prompt injection), độ tin cậy khi gọi LLM, đánh giá (evals) và quan sát chi phí. Tổng hợp hai module LLM Serving và RAG.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [Agent và tool use: workflow, vòng lặp agent, bộ nhớ](01-agents-and-tools/README.md) | `planned` | 40 | 6 |
| 02 | [An toàn và độ tin cậy: guardrails, prompt injection, retry, fallback](02-llm-safety-and-reliability/README.md) | `planned` | 40 | 4 |
| 03 | [Đánh giá và vận hành: evals, quan sát, versioning, kiểm soát chi phí](03-llm-evals-and-ops/README.md) | `planned` | 40 | 5 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **15/15** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| + Workflows vs Agents | [agents-and-tools](01-agents-and-tools/README.md) |
| + Tool Use & Function Calling | [agents-and-tools](01-agents-and-tools/README.md) |
| + Agent Loop & Orchestration | [agents-and-tools](01-agents-and-tools/README.md) |
| + Short-term and Long-term Memory | [agents-and-tools](01-agents-and-tools/README.md) |
| + Structured Outputs & Validation | [agents-and-tools](01-agents-and-tools/README.md) |
| + Guardrails & Content Safety | [llm-safety-and-reliability](02-llm-safety-and-reliability/README.md) |
| + Prompt Injection & Data Exfiltration | [llm-safety-and-reliability](02-llm-safety-and-reliability/README.md) |
| + PII & Data Privacy with LLMs | [llm-safety-and-reliability](02-llm-safety-and-reliability/README.md) |
| + Timeouts, Retries & Fallbacks for LLM Calls | [llm-safety-and-reliability](02-llm-safety-and-reliability/README.md) |
| + Evaluation: Offline Evals and LLM-as-Judge | [llm-evals-and-ops](03-llm-evals-and-ops/README.md) |
| + Human Feedback & Online Monitoring | [llm-evals-and-ops](03-llm-evals-and-ops/README.md) |
| + Observability for LLM Apps (traces, tokens, cost) | [llm-evals-and-ops](03-llm-evals-and-ops/README.md) |
| + Prompt & Model Versioning | [llm-evals-and-ops](03-llm-evals-and-ops/README.md) |
| + Cost Control (budgets, caching, smaller models) | [llm-evals-and-ops](03-llm-evals-and-ops/README.md) |
| + Long-running & Asynchronous Agent Tasks | [agents-and-tools](01-agents-and-tools/README.md) |
<!-- sd:end coverage -->

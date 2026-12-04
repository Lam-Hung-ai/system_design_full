---
type: module
id: hld/ai-systems/ml-systems
title: "ML Systems – Hệ thống học máy trong production"
track: hld
level: 4
lesson_plan: ready
prerequisites:
  - "hld/data/data-processing"
  - "hld/scale-and-performance/caching"
technologies: []
sources: []
concepts:
  - "Training vs Inference"
  - "Offline vs Online Prediction"
  - "Batch vs Real-time Serving"
  - "Feature Store"
  - "Training-Serving Skew"
  - "Data Pipeline for ML"
  - "Model Registry & Versioning"
  - "Model Deployment Strategies (shadow, canary, A/B)"
  - "Data Drift & Concept Drift"
  - "Model Monitoring & Retraining Triggers"
  - "Two-stage Retrieval and Ranking"
  - "Embedding-based Retrieval"
  - "Recommendation System Architecture"
  - "GPU vs CPU Serving Trade-offs"
  - "Evaluation: Offline Metrics vs Online Experiments"
added_concepts:
  - "Training vs Inference"
  - "Offline vs Online Prediction"
  - "Batch vs Real-time Serving"
  - "Feature Store"
  - "Training-Serving Skew"
  - "Data Pipeline for ML"
  - "Model Registry & Versioning"
  - "Model Deployment Strategies (shadow, canary, A/B)"
  - "Data Drift & Concept Drift"
  - "Model Monitoring & Retraining Triggers"
  - "Two-stage Retrieval and Ranking"
  - "Embedding-based Retrieval"
  - "Recommendation System Architecture"
  - "GPU vs CPU Serving Trade-offs"
  - "Evaluation: Offline Metrics vs Online Experiments"
out_of_scope: []
---

# ML Systems – Hệ thống học máy trong production

## Vai trò trong khoá học

Đưa mô hình học máy vào production: khác biệt giữa huấn luyện và phục vụ, feature store, tránh training-serving skew, triển khai và giám sát mô hình, và kiến trúc retrieval + ranking của recommendation. Là nền cho hai module LLM; học sau Data Processing và Caching.

## Bài học

<!-- sd:begin lessons -->
| # | Bài | Trạng thái | Phút | Khái niệm |
|---|-----|-----------|------|-----------|
| 01 | [ML trong production: training, serving, feature store, skew](01-ml-in-production/README.md) | `planned` | 35 | 7 |
| 02 | [Vòng đời mô hình: registry, triển khai, drift, giám sát](02-model-lifecycle/README.md) | `planned` | 35 | 5 |
| 03 | [Kiến trúc retrieval + ranking: nền của recommendation](03-retrieval-and-ranking/README.md) | `planned` | 35 | 3 |
<!-- sd:end lessons -->

## Độ bao phủ khái niệm

<!-- sd:begin coverage -->
Đã phân bổ **15/15** khái niệm (`+` = bổ sung ngoài roadmap gốc).

| Khái niệm | Bài phụ trách |
|-----------|---------------|
| + Training vs Inference | [ml-in-production](01-ml-in-production/README.md) |
| + Offline vs Online Prediction | [ml-in-production](01-ml-in-production/README.md) |
| + Batch vs Real-time Serving | [ml-in-production](01-ml-in-production/README.md) |
| + Feature Store | [ml-in-production](01-ml-in-production/README.md) |
| + Training-Serving Skew | [ml-in-production](01-ml-in-production/README.md) |
| + Data Pipeline for ML | [ml-in-production](01-ml-in-production/README.md) |
| + Model Registry & Versioning | [model-lifecycle](02-model-lifecycle/README.md) |
| + Model Deployment Strategies (shadow, canary, A/B) | [model-lifecycle](02-model-lifecycle/README.md) |
| + Data Drift & Concept Drift | [model-lifecycle](02-model-lifecycle/README.md) |
| + Model Monitoring & Retraining Triggers | [model-lifecycle](02-model-lifecycle/README.md) |
| + Two-stage Retrieval and Ranking | [retrieval-and-ranking](03-retrieval-and-ranking/README.md) |
| + Embedding-based Retrieval | [retrieval-and-ranking](03-retrieval-and-ranking/README.md) |
| + Recommendation System Architecture | [retrieval-and-ranking](03-retrieval-and-ranking/README.md) |
| + GPU vs CPU Serving Trade-offs | [ml-in-production](01-ml-in-production/README.md) |
| + Evaluation: Offline Metrics vs Online Experiments | [model-lifecycle](02-model-lifecycle/README.md) |
<!-- sd:end coverage -->

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Workflow,
  Sparkles,
  Play,
  Pause,
  StepForward,
  RotateCcw,
  Plus,
  Trash2,
  Search,
  Settings,
  Code2,
  MessageSquare,
  Check,
  X,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Layers,
  Cpu,
  Database,
  Globe,
  ShieldCheck,
  Send,
  Copy,
  Sliders,
  Activity,
  Zap,
  Sun,
  Moon,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  Minimize2,
  Terminal,
} from 'lucide-react';

// ============================================================================
// 1. CONSTANTS, NODE ARCHETYPES & ROUTING STRATEGIES
// ============================================================================
const NODE_WIDTH = 256;
const NODE_HEIGHT = 144;
const PORT_OFFSET_Y = 72;

const ROUTING_STRATEGIES = [
  {
    id: 'cost',
    label: 'Smart Cost-Optimized',
    shortLabel: 'Cost-Optimized',
    preferredModel: 'Gemini 2.5 Flash',
    fallbackModel: 'Claude 3.5 Haiku',
    speedFactor: 0.85,
    costFactor: 0.55,
    description:
      'Routes routine steps to Gemini 2.5 Flash & reserves frontier reasoning for complex synthesis.',
  },
  {
    id: 'latency',
    label: 'Ultra-Low Latency',
    shortLabel: 'Low Latency',
    preferredModel: 'Gemini 2.5 Flash-Lite',
    fallbackModel: 'GPT-4o Mini',
    speedFactor: 0.62,
    costFactor: 0.72,
    description:
      'Prioritizes sub-150ms TTFT edge inference across all parallel agent branches.',
  },
  {
    id: 'quality',
    label: 'Max Reasoning Quality',
    shortLabel: 'Max Reasoning',
    preferredModel: 'Gemini 2.5 Pro',
    fallbackModel: 'Claude 3.7 Sonnet',
    speedFactor: 1.28,
    costFactor: 1.65,
    description:
      'Uses deep chain-of-thought frontier models (Gemini 2.5 Pro + Claude 3.7 Sonnet) with verification.',
  },
];

const MODEL_OPTIONS = [
  'Gemini 2.5 Pro',
  'Gemini 2.5 Flash',
  'Claude 3.7 Sonnet',
  'GPT-4o',
  'Pinecone RAG v3',
  'REST / GraphQL Tool',
  'Policy Guardrail v2',
  'Webhook / Event Bus',
  'Human-in-the-Loop Gate',
  'Slack / CRM Connector',
];

const NODE_PALETTE = [
  {
    kind: 'trigger',
    label: 'Webhook Trigger',
    provider: 'Webhook / Event Bus',
    accent: 'cyan',
    defaultTokens: 120,
    defaultLatency: 28,
    defaultCost: 0.0001,
    defaultTemp: 0.0,
    defaultTimeout: 5000,
    defaultPrompt:
      'Validate incoming HTTPS webhook payload signature, normalize headers, and emit structured JSON event.',
  },
  {
    kind: 'llm',
    label: 'LLM Router',
    provider: 'Gemini 2.5 Pro',
    accent: 'indigo',
    defaultTokens: 1420,
    defaultLatency: 215,
    defaultCost: 0.0018,
    defaultTemp: 0.3,
    defaultTimeout: 15000,
    defaultPrompt:
      'Analyze intent, apply dynamic model routing policy, and synthesize an accurate, grounded enterprise response.',
  },
  {
    kind: 'rag',
    label: 'Vector Knowledge RAG',
    provider: 'Pinecone RAG v3',
    accent: 'emerald',
    defaultTokens: 980,
    defaultLatency: 94,
    defaultCost: 0.0006,
    defaultTemp: 0.1,
    defaultTimeout: 8000,
    defaultPrompt:
      'Embed query with text-embedding-004, retrieve top-5 hybrid semantic chunks (cosine > 0.82), and rerank.',
  },
  {
    kind: 'tool',
    label: 'Web & API Tool',
    provider: 'REST / GraphQL Tool',
    accent: 'cyan',
    defaultTokens: 640,
    defaultLatency: 165,
    defaultCost: 0.0004,
    defaultTemp: 0.0,
    defaultTimeout: 10000,
    defaultPrompt:
      'Execute authenticated REST/GraphQL enrichment call with exponential backoff retry and schema validation.',
  },
  {
    kind: 'guardrail',
    label: 'Condition / Guardrail',
    provider: 'Policy Guardrail v2',
    accent: 'amber',
    defaultTokens: 310,
    defaultLatency: 52,
    defaultCost: 0.0003,
    defaultTemp: 0.0,
    defaultTimeout: 4000,
    defaultPrompt:
      'Inspect payload for PII, prompt injection, and policy compliance; route confidence >= 0.85 to fast-path.',
  },
  {
    kind: 'approval',
    label: 'Human Approval',
    provider: 'Human-in-the-Loop Gate',
    accent: 'amber',
    defaultTokens: 180,
    defaultLatency: 110,
    defaultCost: 0.0002,
    defaultTemp: 0.0,
    defaultTimeout: 30000,
    defaultPrompt:
      'Evaluate risk threshold; auto-approve low-risk transactions or dispatch interactive Slack approval card.',
  },
  {
    kind: 'action',
    label: 'Slack / CRM Action',
    provider: 'Slack / CRM Connector',
    accent: 'emerald',
    defaultTokens: 290,
    defaultLatency: 88,
    defaultCost: 0.0002,
    defaultTemp: 0.1,
    defaultTimeout: 8000,
    defaultPrompt:
      'Commit structured record to CRM/Ticketing API and post formatted summary thread to #ops-alerts.',
  },
];

// ============================================================================
// 2. SIX PRE-BUILT ENTERPRISE AI WORKFLOW TEMPLATES
// ============================================================================
const WORKFLOW_TEMPLATES = [
  {
    id: 'tpl-support-rag',
    title: '01. Autonomous Customer Support & RAG Agent',
    category: 'Customer Operations',
    badge: 'PRODUCTION',
    description:
      'Triages inbound customer tickets, screens PII & toxicity, retrieves verified knowledge base docs, and drafts grounded replies.',
    sampleInputs: [
      {
        label: 'Enterprise SSO & SAML Setup Inquiry',
        payload:
          'Hi team, we are upgrading 450 seats to Enterprise and need Okta SAML 2.0 metadata XML plus SOC2 Type II report access.',
      },
      {
        label: 'Webhook Rate-Limit Burst Question',
        payload:
          'Our production ingestion worker hit HTTP 429 at 1,800 req/min. How do we enable dedicated burst throughput?',
      },
      {
        label: 'Refund & Prorated Seat Downgrade',
        payload:
          'Can we reduce 15 unused staging seats mid-cycle and apply the prorated credit to next month’s invoice?',
      },
    ],
    nodes: [
      {
        id: 'n1',
        kind: 'trigger',
        title: 'Zendesk / Intercom Webhook',
        provider: 'Webhook / Event Bus',
        x: 40,
        y: 40,
        temperature: 0.0,
        timeout: 5000,
        baseTokens: 140,
        baseLatency: 24,
        baseCost: 0.0001,
        systemPrompt:
          'Ingest inbound support ticket JSON, extract customer tier, org_id, and urgency score.',
      },
      {
        id: 'n2',
        kind: 'guardrail',
        title: 'Intent & PII Guardrail',
        provider: 'Policy Guardrail v2',
        x: 346,
        y: 40,
        temperature: 0.0,
        timeout: 4000,
        baseTokens: 320,
        baseLatency: 48,
        baseCost: 0.0003,
        systemPrompt:
          'Redact raw API keys/SSNs, classify intent (Billing | Security | Technical), and block prompt injections.',
      },
      {
        id: 'n3',
        kind: 'rag',
        title: 'Vector Docs & Runbook RAG',
        provider: 'Pinecone RAG v3',
        x: 652,
        y: 40,
        temperature: 0.1,
        timeout: 8000,
        baseTokens: 1120,
        baseLatency: 92,
        baseCost: 0.0007,
        systemPrompt:
          'Query enterprise documentation index (v2026.4) for exact SLA, SAML, and billing policy citations.',
      },
      {
        id: 'n4',
        kind: 'llm',
        title: 'Gemini / Claude Synthesizer',
        provider: 'Gemini 2.5 Pro',
        x: 186,
        y: 242,
        temperature: 0.25,
        timeout: 15000,
        baseTokens: 1680,
        baseLatency: 210,
        baseCost: 0.0021,
        systemPrompt:
          'Compose a clear, empathetic, citation-backed enterprise response with actionable next steps.',
      },
      {
        id: 'n5',
        kind: 'action',
        title: 'Zendesk + Slack Escalation',
        provider: 'Slack / CRM Connector',
        x: 506,
        y: 242,
        temperature: 0.0,
        timeout: 6000,
        baseTokens: 260,
        baseLatency: 76,
        baseCost: 0.0002,
        systemPrompt:
          'Post verified reply to Zendesk ticket #8492 and notify #enterprise-cs on Slack.',
      },
    ],
    edges: [
      { id: 'e1-2', source: 'n1', target: 'n2' },
      { id: 'e2-3', source: 'n2', target: 'n3' },
      { id: 'e3-4', source: 'n3', target: 'n4' },
      { id: 'e2-4', source: 'n2', target: 'n4' },
      { id: 'e4-5', source: 'n4', target: 'n5' },
    ],
  },
  {
    id: 'tpl-b2b-lead',
    title: '02. B2B Lead Qualification & CRM Enrichment',
    category: 'Revenue & GTM',
    badge: 'POPULAR',
    description:
      'Enriches inbound demo signups via Clearbit/LinkedIn tools, scores ICP fit with an LLM, and routes high-intent buyers to HubSpot & Slack.',
    sampleInputs: [
      {
        label: 'VP Engineering @ Series C Fintech (600 FTE)',
        payload:
          'Name: Maya Lin | Email: maya@stripe-scale.io | Company: VeloPay | Role: VP of AI Platform | Note: Migrating 40 internal agents off legacy scripts.',
      },
      {
        label: 'Head of Ops @ Global Logistics Enterprise',
        payload:
          'Name: Henrik Lindqvist | Email: h.lindqvist@nordicfreight.se | Employees: 4,200 | Note: Need automated customs & invoice extraction.',
      },
      {
        label: 'Solo Student / Sandbox Inquiry',
        payload:
          'Name: Alex Rivera | Email: alex.dev99@gmail.com | Company: Personal Project | Note: Testing free tier for hackathon.',
      },
    ],
    nodes: [
      {
        id: 'n1',
        kind: 'trigger',
        title: 'Demo Form Inbound',
        provider: 'Webhook / Event Bus',
        x: 40,
        y: 40,
        temperature: 0.0,
        timeout: 5000,
        baseTokens: 110,
        baseLatency: 22,
        baseCost: 0.0001,
        systemPrompt:
          'Capture inbound Webflow/HubSpot demo request and normalize corporate domain.',
      },
      {
        id: 'n2',
        kind: 'tool',
        title: 'Company & Tech-Stack Tool',
        provider: 'REST / GraphQL Tool',
        x: 346,
        y: 40,
        temperature: 0.0,
        timeout: 9000,
        baseTokens: 780,
        baseLatency: 185,
        baseCost: 0.0005,
        systemPrompt:
          'Fetch firmographics, headcount, Series funding, and cloud stack via Enrichment API.',
      },
      {
        id: 'n3',
        kind: 'llm',
        title: 'ICP Fit & Intent Scoring LLM',
        provider: 'Claude 3.7 Sonnet',
        x: 652,
        y: 40,
        temperature: 0.2,
        timeout: 14000,
        baseTokens: 1340,
        baseLatency: 195,
        baseCost: 0.0019,
        systemPrompt:
          'Score lead 0–100 against Enterprise ICP rubric (headcount > 200, AI budget, decision-maker title).',
      },
      {
        id: 'n4',
        kind: 'guardrail',
        title: 'ICP Score >= 80 Split',
        provider: 'Policy Guardrail v2',
        x: 186,
        y: 242,
        temperature: 0.0,
        timeout: 4000,
        baseTokens: 240,
        baseLatency: 40,
        baseCost: 0.0002,
        systemPrompt:
          'Branch fast-track enterprise leads (Score >= 80) to AE assignment; route self-serve leads to nurture.',
      },
      {
        id: 'n5',
        kind: 'action',
        title: 'HubSpot + Founder Alert',
        provider: 'Slack / CRM Connector',
        x: 506,
        y: 242,
        temperature: 0.1,
        timeout: 7000,
        baseTokens: 310,
        baseLatency: 84,
        baseCost: 0.0003,
        systemPrompt:
          'Upsert HubSpot Deal ($72k est. ARR), assign Senior AE, and ping #enterprise-deals.',
      },
    ],
    edges: [
      { id: 'e1-2', source: 'n1', target: 'n2' },
      { id: 'e2-3', source: 'n2', target: 'n3' },
      { id: 'e3-4', source: 'n3', target: 'n4' },
      { id: 'e4-5', source: 'n4', target: 'n5' },
    ],
  },
  {
    id: 'tpl-code-review',
    title: '03. Multi-Model Code Review & Security Audit',
    category: 'Engineering & DevSecOps',
    badge: 'DEVSECOPS',
    description:
      'Parses GitHub Pull Requests, runs OWASP/secret scans, synthesizes dual-LLM architectural feedback, and posts inline PR comments.',
    sampleInputs: [
      {
        label: 'PR #418: OAuth2 Token Refresh & SQL Query',
        payload:
          'PR #418 (feat/oauth-refresh): Adds JWT rotation middleware and raw parameterized Postgres lookup in auth/session.ts (+142/-28 lines).',
      },
      {
        label: 'PR #422: Payment Webhook Signature Handler',
        payload:
          'PR #422 (fix/stripe-hmac): Updates raw body buffer parsing and idempotency key lock in billing/webhook.ts (+88/-19 lines).',
      },
      {
        label: 'PR #429: Vector Index Batch Upsert Worker',
        payload:
          'PR #429 (perf/rag-ingest): Parallelizes embedding batches with Promise.allSettled and exponential jitter (+210/-64 lines).',
      },
    ],
    nodes: [
      {
        id: 'n1',
        kind: 'trigger',
        title: 'GitHub PR Opened Webhook',
        provider: 'Webhook / Event Bus',
        x: 40,
        y: 40,
        temperature: 0.0,
        timeout: 5000,
        baseTokens: 190,
        baseLatency: 30,
        baseCost: 0.0001,
        systemPrompt:
          'Receive pull_request.synchronize webhook from github.com/flowforge/core-engine.',
      },
      {
        id: 'n2',
        kind: 'tool',
        title: 'AST Diff & Dependency Parser',
        provider: 'REST / GraphQL Tool',
        x: 346,
        y: 40,
        temperature: 0.0,
        timeout: 8000,
        baseTokens: 890,
        baseLatency: 112,
        baseCost: 0.0004,
        systemPrompt:
          'Extract changed AST symbols, modified API routes, and lockfile CVE deltas.',
      },
      {
        id: 'n3',
        kind: 'guardrail',
        title: 'OWASP & Secret Scanner',
        provider: 'Policy Guardrail v2',
        x: 652,
        y: 40,
        temperature: 0.0,
        timeout: 6000,
        baseTokens: 540,
        baseLatency: 74,
        baseCost: 0.0003,
        systemPrompt:
          'Scan diff hunks for SQLi, SSRF, hardcoded tokens, and missing RBAC middleware checks.',
      },
      {
        id: 'n4',
        kind: 'llm',
        title: 'Dual-LLM Architecture Reviewer',
        provider: 'Gemini 2.5 Pro',
        x: 186,
        y: 242,
        temperature: 0.15,
        timeout: 18000,
        baseTokens: 2150,
        baseLatency: 265,
        baseCost: 0.0028,
        systemPrompt:
          'Cross-examine AST diff and security findings; produce concise line-by-line patch suggestions.',
      },
      {
        id: 'n5',
        kind: 'action',
        title: 'GitHub PR Review Comment',
        provider: 'Slack / CRM Connector',
        x: 506,
        y: 242,
        temperature: 0.0,
        timeout: 7000,
        baseTokens: 340,
        baseLatency: 90,
        baseCost: 0.0002,
        systemPrompt:
          'Publish structured GitHub Check Run and inline review annotations on PR.',
      },
    ],
    edges: [
      { id: 'e1-2', source: 'n1', target: 'n2' },
      { id: 'e1-3', source: 'n1', target: 'n3' },
      { id: 'e2-4', source: 'n2', target: 'n4' },
      { id: 'e3-4', source: 'n3', target: 'n4' },
      { id: 'e4-5', source: 'n4', target: 'n5' },
    ],
  },
  {
    id: 'tpl-invoice-ocr',
    title: '04. Invoice & Vendor RFQ Data Extraction',
    category: 'Finance & Procurement',
    badge: 'FINANCE AI',
    description:
      'Extracts line items from multi-page vendor PDFs, validates PO tolerances against ERP rules, and syncs clean JSON to Google Sheets.',
    sampleInputs: [
      {
        label: 'Invoice #INV-2026-884 ($48,250 Cloud GPU)',
        payload:
          'PDF: CoreWeave_Compute_Oct2026.pdf | PO: PO-9921 | Line Items: 64x H200 Node Hours ($44,000) + NVLink Storage ($4,250) | Net-30.',
      },
      {
        label: 'Vendor RFQ: Milan Silk & Textile Mill',
        payload:
          'PDF: Como_Tessuti_RFQ_402.pdf | 1,200m 30-Momme Mulberry Silk @ €34.50/m | Lead time: 21 days | VAT: IT02948100134.',
      },
      {
        label: 'Duplicate Invoice Variance Alert',
        payload:
          'PDF: Apex_Logistics_901B.pdf | PO: PO-7740 | Amount: $19,400 (12% above contracted PO rate of $17,320).',
      },
    ],
    nodes: [
      {
        id: 'n1',
        kind: 'trigger',
        title: 'PDF Upload / AP Inbox',
        provider: 'Webhook / Event Bus',
        x: 40,
        y: 40,
        temperature: 0.0,
        timeout: 5000,
        baseTokens: 130,
        baseLatency: 25,
        baseCost: 0.0001,
        systemPrompt:
          'Trigger on PDF attachment arrival in ap-invoices@company.com or S3 dropzone.',
      },
      {
        id: 'n2',
        kind: 'tool',
        title: 'Multimodal OCR Vision Node',
        provider: 'Gemini 2.5 Flash',
        x: 346,
        y: 40,
        temperature: 0.0,
        timeout: 12000,
        baseTokens: 1290,
        baseLatency: 175,
        baseCost: 0.0008,
        systemPrompt:
          'Parse multi-column tables, tax IDs, currency symbols, and handwritten stamps with bounding boxes.',
      },
      {
        id: 'n3',
        kind: 'llm',
        title: 'Structured JSON Extractor',
        provider: 'Gemini 2.5 Pro',
        x: 652,
        y: 40,
        temperature: 0.0,
        timeout: 12000,
        baseTokens: 1150,
        baseLatency: 165,
        baseCost: 0.0014,
        systemPrompt:
          'Enforce strict JSON Schema v4 output: vendor_name, po_number, line_items[], subtotal, tax, total.',
      },
      {
        id: 'n4',
        kind: 'approval',
        title: 'ERP 3-Way Match & Gate',
        provider: 'Human-in-the-Loop Gate',
        x: 186,
        y: 242,
        temperature: 0.0,
        timeout: 20000,
        baseTokens: 320,
        baseLatency: 95,
        baseCost: 0.0003,
        systemPrompt:
          'Verify invoice total matches NetSuite PO within ±2% tolerance; flag variances > 2% for Controller.',
      },
      {
        id: 'n5',
        kind: 'action',
        title: 'NetSuite + Google Sheets Sync',
        provider: 'Slack / CRM Connector',
        x: 506,
        y: 242,
        temperature: 0.0,
        timeout: 7000,
        baseTokens: 250,
        baseLatency: 82,
        baseCost: 0.0002,
        systemPrompt:
          'Append ledger row to Finance Reconciliation Sheet and stage NetSuite voucher.',
      },
    ],
    edges: [
      { id: 'e1-2', source: 'n1', target: 'n2' },
      { id: 'e2-3', source: 'n2', target: 'n3' },
      { id: 'e3-4', source: 'n3', target: 'n4' },
      { id: 'e4-5', source: 'n4', target: 'n5' },
    ],
  },
  {
    id: 'tpl-luxury-concierge',
    title: '05. Luxury E-Commerce Styling Concierge',
    category: 'Retail & Luxury Commerce',
    badge: 'COMMERCE',
    description:
      'Matches VIP shopper requests against live catalog embeddings, curates cohesive 3-piece looks, and generates pre-filled checkout links.',
    sampleInputs: [
      {
        label: 'Milan Autumn Gala Evening Ensemble',
        payload:
          'Looking for an ivory or deep burgundy mulberry silk evening gown with a tailored wool coat for a gallery opening in Milan (Size S).',
      },
      {
        label: 'Executive Menswear Travel Capsule',
        payload:
          'Need a double-breasted Super 150s suit in Obsidian Black paired with a Sea Island cotton shirt and calfskin loafers (Size L).',
      },
      {
        label: 'Paris Weekend Smart-Casual Edit',
        payload:
          'Suggest a silk georgette bishop-sleeve blouse with high-rise Japanese selvedge denim for daytime museum visits.',
      },
    ],
    nodes: [
      {
        id: 'n1',
        kind: 'trigger',
        title: 'VIP Shopper Concierge Query',
        provider: 'Webhook / Event Bus',
        x: 120,
        y: 40,
        temperature: 0.0,
        timeout: 5000,
        baseTokens: 120,
        baseLatency: 22,
        baseCost: 0.0001,
        systemPrompt:
          'Capture shopper silhouette preferences, occasion, sizing profile, and colorway palette.',
      },
      {
        id: 'n2',
        kind: 'rag',
        title: 'Catalog Semantic & Stock RAG',
        provider: 'Pinecone RAG v3',
        x: 460,
        y: 40,
        temperature: 0.1,
        timeout: 8000,
        baseTokens: 1040,
        baseLatency: 88,
        baseCost: 0.0006,
        systemPrompt:
          'Retrieve in-stock SKUs matching fabric weave, seasonal palette, and real-time boutique inventory.',
      },
      {
        id: 'n3',
        kind: 'llm',
        title: 'Atelier Stylist Recommender',
        provider: 'Claude 3.7 Sonnet',
        x: 120,
        y: 242,
        temperature: 0.45,
        timeout: 14000,
        baseTokens: 1590,
        baseLatency: 205,
        baseCost: 0.002,
        systemPrompt:
          'Curate a harmonious 3-piece look with fabric pairing notes, fit guidance, and privilege code ATELIER20.',
      },
      {
        id: 'n4',
        kind: 'action',
        title: 'Pre-Filled Bag & Cart Builder',
        provider: 'Slack / CRM Connector',
        x: 460,
        y: 242,
        temperature: 0.0,
        timeout: 6000,
        baseTokens: 280,
        baseLatency: 74,
        baseCost: 0.0002,
        systemPrompt:
          'Generate Shopify Storefront API permalink with selected SKUs, sizes, and white-glove shipping.',
      },
    ],
    edges: [
      { id: 'e1-2', source: 'n1', target: 'n2' },
      { id: 'e2-3', source: 'n2', target: 'n3' },
      { id: 'e3-4', source: 'n3', target: 'n4' },
    ],
  },
  {
    id: 'tpl-founder-briefing',
    title: '06. Daily Founder Briefing & Ops Digest',
    category: 'Executive Intelligence',
    badge: 'EXECUTIVE',
    description:
      'Runs at 8:00 AM daily to synthesize Stripe ARR movements, priority inbox threads, calendar prep, and engineering velocity into an executive brief.',
    sampleInputs: [
      {
        label: 'Tuesday 08:00 AM Executive Pulse',
        payload:
          'Trigger: Cron 08:00 IST | Scope: Last 24h Stripe Net ARR, 3 Enterprise Board Prep threads, 4 Customer Calls, GitHub Release v4.8.',
      },
      {
        label: 'Board Meeting Readiness Digest',
        payload:
          'Trigger: Cron 07:30 IST | Scope: Q4 NRR (134%), Gross Margin (84.2%), Top 5 Enterprise Pipeline Deals, Open Infra Incidents (0).',
      },
      {
        label: 'Product Launch Day Command Brief',
        payload:
          'Trigger: Cron 08:00 IST | Scope: Launch waitlist signups (14,820), API p99 latency (118ms), Press & Analyst briefings.',
      },
    ],
    nodes: [
      {
        id: 'n1',
        kind: 'trigger',
        title: 'Cron 08:00 AM Scheduler',
        provider: 'Webhook / Event Bus',
        x: 120,
        y: 40,
        temperature: 0.0,
        timeout: 5000,
        baseTokens: 95,
        baseLatency: 18,
        baseCost: 0.0001,
        systemPrompt:
          'Fire scheduled daily executive briefing trigger at 08:00 local founder timezone.',
      },
      {
        id: 'n2',
        kind: 'tool',
        title: 'Gmail, Calendar & Metrics API',
        provider: 'REST / GraphQL Tool',
        x: 460,
        y: 40,
        temperature: 0.0,
        timeout: 10000,
        baseTokens: 1380,
        baseLatency: 190,
        baseCost: 0.0006,
        systemPrompt:
          'Aggregate Stripe MRR delta, VIP unread emails, today’s calendar dossiers, and PagerDuty status.',
      },
      {
        id: 'n3',
        kind: 'llm',
        title: 'Executive Summary Agent',
        provider: 'Gemini 2.5 Pro',
        x: 120,
        y: 242,
        temperature: 0.25,
        timeout: 15000,
        baseTokens: 1740,
        baseLatency: 225,
        baseCost: 0.0022,
        systemPrompt:
          'Synthesize a crisp 60-second Morning Brief ranked by revenue impact, urgent decisions, and meeting prep.',
      },
      {
        id: 'n4',
        kind: 'action',
        title: 'Slack DM + Notion Daily Brief',
        provider: 'Slack / CRM Connector',
        x: 460,
        y: 242,
        temperature: 0.0,
        timeout: 6000,
        baseTokens: 290,
        baseLatency: 78,
        baseCost: 0.0002,
        systemPrompt:
          'Deliver formatted Morning Brief to Founder Slack DM and archive in Notion Executive Log.',
      },
    ],
    edges: [
      { id: 'e1-2', source: 'n1', target: 'n2' },
      { id: 'e2-3', source: 'n2', target: 'n3' },
      { id: 'e3-4', source: 'n3', target: 'n4' },
    ],
  },
];

// ============================================================================
// 3. HELPER UTILITIES (TOPOLOGICAL ORDER, 2-ROW LAYOUT, BEZIER GEOMETRY)
// ============================================================================
function getTopologicalOrder(nodes, edges) {
  const inDegree = new Map();
  const adj = new Map();
  nodes.forEach((n) => {
    inDegree.set(n.id, 0);
    adj.set(n.id, []);
  });
  edges.forEach((e) => {
    if (adj.has(e.source) && inDegree.has(e.target)) {
      adj.get(e.source).push(e.target);
      inDegree.set(e.target, (inDegree.get(e.target) || 0) + 1);
    }
  });

  const byFlowOrder = (a, b) => {
    const na = nodes.find((n) => n.id === a);
    const nb = nodes.find((n) => n.id === b);
    const rowDiff = Math.round(((na?.y ?? 0) - (nb?.y ?? 0)) / 90);
    if (rowDiff !== 0) return rowDiff;
    return (na?.x ?? 0) - (nb?.x ?? 0);
  };

  const queue = nodes
    .filter((n) => (inDegree.get(n.id) || 0) === 0)
    .map((n) => n.id)
    .sort(byFlowOrder);

  const ordered = [];
  const visited = new Set();

  while (queue.length > 0) {
    const curr = queue.shift();
    if (visited.has(curr)) continue;
    visited.add(curr);
    ordered.push(curr);

    const neighbors = (adj.get(curr) || []).slice().sort(byFlowOrder);
    neighbors.forEach((nxt) => {
      inDegree.set(nxt, (inDegree.get(nxt) || 1) - 1);
      if ((inDegree.get(nxt) || 0) <= 0 && !visited.has(nxt)) {
        queue.push(nxt);
      }
    });
  }

  nodes
    .slice()
    .sort((a, b) => byFlowOrder(a.id, b.id))
    .forEach((n) => {
      if (!visited.has(n.id)) ordered.push(n.id);
    });

  return ordered;
}

function computeBalancedTwoRowNodes(nodes, edges) {
  if (!nodes || nodes.length === 0) return [];
  const orderedIds = getTopologicalOrder(nodes, edges);
  const total = orderedIds.length;
  const topCount = total <= 2 ? total : Math.ceil(total / 2);
  const bottomCount = Math.max(0, total - topCount);

  const colGap = 50;
  const rowGap = 58;
  const topY = 40;
  const bottomY = topY + NODE_HEIGHT + rowGap;

  const topSpan = topCount * NODE_WIDTH + Math.max(0, topCount - 1) * colGap;
  const bottomSpan =
    bottomCount * NODE_WIDTH + Math.max(0, bottomCount - 1) * colGap;
  const maxSpan = Math.max(topSpan, bottomSpan);

  const topStartX = 40 + Math.round((maxSpan - topSpan) / 2);
  const bottomStartX = 40 + Math.round((maxSpan - bottomSpan) / 2);

  return nodes.map((node) => {
    const idx = orderedIds.indexOf(node.id);
    const pos = idx >= 0 ? idx : 0;
    if (pos < topCount) {
      return {
        ...node,
        x: topStartX + pos * (NODE_WIDTH + colGap),
        y: topY,
      };
    }
    const bIdx = pos - topCount;
    return {
      ...node,
      x: bottomStartX + bIdx * (NODE_WIDTH + colGap),
      y: bottomY,
    };
  });
}

function getBezierGeometry(x1, y1, x2, y2) {
  if (x2 < x1 - 40 && Math.abs(y2 - y1) > 70) {
    const midY = (y1 + y2) / 2;
    const cx1 = x1 + 68;
    const cy1 = y1 + (midY - y1) * 0.72;
    const cx2 = x2 - 68;
    const cy2 = y2 - (y2 - midY) * 0.72;
    const path = `M ${x1} ${y1} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${x2} ${y2}`;
    return {
      path,
      p0: { x: x1, y: y1 },
      p1: { x: cx1, y: cy1 },
      p2: { x: cx2, y: cy2 },
      p3: { x: x2, y: y2 },
    };
  }

  const dx = Math.max(68, Math.abs(x2 - x1) * 0.45);
  const cx1 = x1 + dx;
  const cy1 = y1;
  const cx2 = x2 - dx;
  const cy2 = y2;
  const path = `M ${x1} ${y1} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${x2} ${y2}`;
  return {
    path,
    p0: { x: x1, y: y1 },
    p1: { x: cx1, y: cy1 },
    p2: { x: cx2, y: cy2 },
    p3: { x: x2, y: y2 },
  };
}

function evalCubicBezier(geom, t) {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;
  return {
    x:
      uuu * geom.p0.x +
      3 * uu * t * geom.p1.x +
      3 * u * tt * geom.p2.x +
      ttt * geom.p3.x,
    y:
      uuu * geom.p0.y +
      3 * uu * t * geom.p1.y +
      3 * u * tt * geom.p2.y +
      ttt * geom.p3.y,
  };
}

function resolveEffectiveProvider(node, strategy) {
  if (node.kind === 'llm') {
    if (strategy.id === 'cost') return 'Gemini 2.5 Flash';
    if (strategy.id === 'latency') return 'Gemini 2.5 Flash-Lite';
    return node.provider;
  }
  return node.provider;
}

function computeNodeMetrics(node, strategy) {
  const effectiveModel = resolveEffectiveProvider(node, strategy);
  const isLLM =
    node.kind === 'llm' || node.kind === 'rag' || node.kind === 'tool';
  const speedMult = isLLM ? strategy.speedFactor : 0.95;
  const costMult = isLLM ? strategy.costFactor : 0.9;

  const latency = Math.max(
    14,
    Math.round((node.baseLatency || 110) * speedMult)
  );
  const tokens = Math.max(
    60,
    Math.round(
      (node.baseTokens || 420) * (strategy.id === 'quality' ? 1.18 : 1.0)
    )
  );
  const cost = Number(((node.baseCost || 0.0005) * costMult).toFixed(4));

  return { effectiveModel, latency, tokens, cost };
}

function buildSynthesizedAgentReply(
  templateId,
  userQuery,
  strategy,
  totalLatency,
  totalCost,
  totalTokens
) {
  const trimmed = (userQuery || '').trim();
  const routeBanner = `Routed via **${strategy.shortLabel}** (${strategy.preferredModel}) • ${totalLatency}ms • ${totalTokens.toLocaleString()} tokens • $${totalCost.toFixed(4)}`;

  if (templateId === 'tpl-support-rag') {
    return `${routeBanner}\n\n**Enterprise Support Resolution (Ticket #8492):**\n1. **Policy & Security Verification:** Guardrail check passed (0 PII leaks, confidence 0.98).\n2. **Grounded Knowledge Retrieval:** Matched 3 verified runbook sections (*Enterprise SAML 2.0 & Okta Federation*, *API Rate-Limit Burst Tiers*, and *Prorated Seat Adjustments*).\n3. **Action Dispatched:** Ready-to-send customer response drafted and synced to Zendesk + \`#enterprise-cs\`:\n\n> *"Thank you for reaching out regarding '${trimmed.slice(0, 78)}${trimmed.length > 78 ? '...' : ''}'. We have provisioned your Enterprise SAML metadata XML and enabled burst capacity on your workspace immediately."*`;
  }

  if (templateId === 'tpl-b2b-lead') {
    return `${routeBanner}\n\n**ICP Qualification & CRM Enrichment Report:**\n• **Enriched Profile:** Verified corporate domain, Series C+ cloud infrastructure footprint, and active AI orchestration mandate.\n• **ICP Fit Score:** **92 / 100 (Tier-1 Enterprise Fast-Track)**\n• **CRM & Slack Action:** Created HubSpot Deal (**$78,000 Est. ARR**), assigned Senior Enterprise AE, and alerted \`#enterprise-deals\` for "${trimmed.slice(0, 68)}${trimmed.length > 68 ? '...' : ''}".`;
  }

  if (templateId === 'tpl-code-review') {
    return `${routeBanner}\n\n**Automated DevSecOps & Architecture Audit:**\n• **OWASP & Secret Scan:** 0 hardcoded credentials; parameterized queries verified.\n• **Dual-LLM Review Summary:** Confirmed idempotency lock safety and recommended adding a structured jitter cap (\`maxDelayMs: 4000\`) on retry backoff.\n• **GitHub Status:** Posted inline review check **PASSED** for "${trimmed.slice(0, 68)}${trimmed.length > 68 ? '...' : ''}".`;
  }

  if (templateId === 'tpl-invoice-ocr') {
    return `${routeBanner}\n\n**Multimodal OCR & ERP 3-Way Match Complete:**\n• **Extracted Schema:** 100% line-item table confidence across tax IDs, unit prices, and PO reference.\n• **ERP Tolerance Gate:** Verified against NetSuite PO ledger; variance policy evaluated.\n• **Ledger Sync:** Appended structured JSON row to Finance Reconciliation Sheet for "${trimmed.slice(0, 68)}${trimmed.length > 68 ? '...' : ''}".`;
  }

  if (templateId === 'tpl-luxury-concierge') {
    return `${routeBanner}\n\n**Atelier Véra VIP Styling Recommendation:**\n• **Curated Ensemble:** Paired 30-Momme Como Mulberry Silk with Biella Super 150s tailoring matched to your request ("${trimmed.slice(0, 64)}${trimmed.length > 64 ? '...' : ''}").\n• **Privilege Applied:** Code **ATELIER20** (20% off) + Complimentary White-Glove Express Delivery.\n• **Checkout Link Ready:** Pre-populated boutique bag permalink generated.`;
  }

  return `${routeBanner}\n\n**08:00 AM Executive Morning Brief:**\n• **Revenue & NRR:** +$14,200 net new ARR in the past 24h; 0 critical PagerDuty alerts.\n• **Priority Decisions:** 2 Enterprise contracts awaiting final counter-signature prior to today's product sync.\n• **Digest Delivered:** Posted to Founder Slack DM & Notion Executive Log for "${trimmed.slice(0, 64)}${trimmed.length > 64 ? '...' : ''}".`;
}

// Subtle Web Audio API chime (only plays when user unmutes sound)
function playSubtleNodeChime(audioCtxRef, isFinal = false) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    const now = ctx.currentTime;
    const freqs = isFinal ? [523.25, 659.25, 783.99] : [587.33];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.05);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.05);
      gain.gain.exponentialRampToValueAtTime(
        isFinal ? 0.032 : 0.02,
        now + idx * 0.05 + 0.02
      );
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + idx * 0.05 + (isFinal ? 0.34 : 0.16)
      );
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.05);
      osc.stop(now + idx * 0.05 + (isFinal ? 0.36 : 0.18));
    });
  } catch {
    // Ignore audio context restrictions
  }
}

// ============================================================================
// 4. MAIN APPLICATION COMPONENT — FLOWFORGE AI
// ============================================================================
export default function App() {
  // Default strictly to high-contrast Obsidian Dark Mode
  const [theme, setTheme] = useState(() => {
    try {
      const stored = localStorage.getItem('flowforge_theme_v2');
      return stored === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  // Persistent Active Template ID
  const [activeTemplateId, setActiveTemplateId] = useState(() => {
    try {
      return localStorage.getItem('flowforge_tpl_v2') || WORKFLOW_TEMPLATES[0].id;
    } catch {
      return WORKFLOW_TEMPLATES[0].id;
    }
  });

  // Persistent Graph State per Template (v2 2-row balanced coordinates)
  const [savedGraphs, setSavedGraphs] = useState(() => {
    try {
      const raw = localStorage.getItem('flowforge_graphs_v2');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  const activeTemplate = useMemo(
    () =>
      WORKFLOW_TEMPLATES.find((t) => t.id === activeTemplateId) ||
      WORKFLOW_TEMPLATES[0],
    [activeTemplateId]
  );

  const [nodes, setNodes] = useState(() => {
    const existing = savedGraphs[activeTemplate.id];
    return existing?.nodes || activeTemplate.nodes;
  });

  const [edges, setEdges] = useState(() => {
    const existing = savedGraphs[activeTemplate.id];
    return existing?.edges || activeTemplate.edges;
  });

  useEffect(() => {
    try {
      localStorage.setItem('flowforge_theme_v2', theme);
    } catch {
      // Ignore
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem('flowforge_tpl_v2', activeTemplateId);
    } catch {
      // Ignore
    }
  }, [activeTemplateId]);

  useEffect(() => {
    setSavedGraphs((prev) => {
      const next = {
        ...prev,
        [activeTemplateId]: { nodes, edges },
      };
      try {
        localStorage.setItem('flowforge_graphs_v2', JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  }, [nodes, edges, activeTemplateId]);

  // Model Routing Strategy
  const [routingStrategyId, setRoutingStrategyId] = useState('cost');
  const routingStrategy = useMemo(
    () =>
      ROUTING_STRATEGIES.find((s) => s.id === routingStrategyId) ||
      ROUTING_STRATEGIES[0],
    [routingStrategyId]
  );

  // Collapsible Sidebars & One-Click Focus View for Demo Recording
  const [leftCollapsed, setLeftCollapsed] = useState(false);
  const [rightCollapsed, setRightCollapsed] = useState(false);
  const isFocusView = leftCollapsed && rightCollapsed;

  // Live Canvas Viewport Dimensions & Bounding-Box Fit State
  const [zoom, setZoom] = useState(0.95);
  const [pan, setPan] = useState({ x: 40, y: 56 });
  const canvasRef = useRef(null);
  const [canvasSize, setCanvasSize] = useState({ width: 920, height: 620 });

  // Right Panel Tabs & Mobile Responsive Tab Switcher
  const [rightTab, setRightTab] = useState('sandbox');
  const [mobileView, setMobileView] = useState('canvas');

  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;

    const measure = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (w > 0 && h > 0) {
        setCanvasSize((prev) =>
          prev.width === w && prev.height === h ? prev : { width: w, height: h }
        );
      }
    };

    measure();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => measure());
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [leftCollapsed, rightCollapsed, mobileView]);

  // True Bounding-Box Fit Helper (centers all nodes with 40px padding at 85%-100% scale on desktop/tablet)
  const fitNodesInViewport = useCallback(
    (targetNodes, overrideW = null, overrideH = null) => {
      if (!targetNodes || targetNodes.length === 0) return;
      const el = canvasRef.current;
      const vw = overrideW || el?.clientWidth || canvasSize.width || 920;
      const vh = overrideH || el?.clientHeight || canvasSize.height || 620;

      const minX = Math.min(...targetNodes.map((n) => n.x)) - 32;
      const minY = Math.min(...targetNodes.map((n) => n.y)) - 12;
      const maxX = Math.max(...targetNodes.map((n) => n.x + NODE_WIDTH)) + 32;
      const maxY = Math.max(...targetNodes.map((n) => n.y + NODE_HEIGHT)) + 12;

      const contentW = Math.max(260, maxX - minX);
      const contentH = Math.max(180, maxY - minY);

      const pad = 40;
      const topHudOffset = 34;
      const availW = Math.max(220, vw - pad * 2);
      const availH = Math.max(200, vh - pad * 2 - topHudOffset);

      const rawScale = Math.min(availW / contentW, availH / contentH);
      const minReadable = vw >= 720 ? 0.85 : 0.55;
      const nextZoom = Number(
        Math.max(minReadable, Math.min(1.0, rawScale)).toFixed(2)
      );

      const centerX = (minX + maxX) / 2;
      const centerY = (minY + maxY) / 2;
      const nextPanX = Math.round(vw / 2 - centerX * nextZoom);
      const nextPanY = Math.round((vh + topHudOffset) / 2 - centerY * nextZoom);

      setZoom(nextZoom);
      setPan({ x: nextPanX, y: nextPanY });
    },
    [canvasSize.width, canvasSize.height]
  );

  // Center initial template graph on first mount once canvas width/height is measured
  const didInitialFitRef = useRef(false);
  useEffect(() => {
    if (!didInitialFitRef.current && canvasSize.width > 100) {
      didInitialFitRef.current = true;
      fitNodesInViewport(nodes, canvasSize.width, canvasSize.height);
    }
  }, [canvasSize.width, canvasSize.height, nodes, fitNodesInViewport]);

  // Selected Node & Edge
  const [selectedNodeId, setSelectedNodeId] = useState('n4');
  const [selectedEdgeId, setSelectedEdgeId] = useState(null);

  // Dragging Nodes, Panning Canvas, and Connecting Ports
  const dragNodeRef = useRef({
    active: false,
    nodeId: null,
    startClientX: 0,
    startClientY: 0,
    origX: 0,
    origY: 0,
  });
  const panCanvasRef = useRef({
    active: false,
    startClientX: 0,
    startClientY: 0,
    origX: 0,
    origY: 0,
  });
  const [connectingState, setConnectingState] = useState(null);

  // Live Execution Engine State
  const [isRunning, setIsRunning] = useState(false);
  const [nodeStatuses, setNodeStatuses] = useState({});
  const [activeEdgePulse, setActiveEdgePulse] = useState(null);
  const [stepCursor, setStepCursor] = useState(0);
  const runAbortRef = useRef(false);

  // Telemetry Counters
  const [totalExecutions, setTotalExecutions] = useState(1428);
  const [lastRunLatency, setLastRunLatency] = useState(450);

  // Web Audio Chime (Muted by default)
  const [soundEnabled, setSoundEnabled] = useState(false);
  const audioCtxRef = useRef(null);

  // Live Agent Test Sandbox Chat State
  const [sandboxInput, setSandboxInput] = useState(
    activeTemplate.sampleInputs[0].payload
  );
  const [sandboxMessages, setSandboxMessages] = useState([
    {
      id: 'welcome-msg',
      role: 'assistant',
      text: `FlowForge Studio ready on **${activeTemplate.title}**. Select a sample payload below or type a custom prompt to watch live data pulses traverse the graph.`,
      timestamp: 'Ready',
    },
  ]);

  // Modals & Search
  const [templateSearch, setTemplateSearch] = useState('');
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [guideModalOpen, setGuideModalOpen] = useState(false);
  const [copiedFlag, setCopiedFlag] = useState('');

  const resetExecutionState = useCallback(() => {
    runAbortRef.current = true;
    setIsRunning(false);
    setActiveEdgePulse(null);
    setStepCursor(0);
    setNodeStatuses({});
  }, []);

  const handleSelectTemplate = (tplId) => {
    const tpl = WORKFLOW_TEMPLATES.find((t) => t.id === tplId);
    if (!tpl) return;
    resetExecutionState();
    setActiveTemplateId(tpl.id);
    const saved = savedGraphs[tpl.id];
    const nextNodes = saved?.nodes || tpl.nodes;
    const nextEdges = saved?.edges || tpl.edges;
    setNodes(nextNodes);
    setEdges(nextEdges);
    setSelectedNodeId(
      nextNodes[Math.min(3, nextNodes.length - 1)]?.id || nextNodes[0]?.id || null
    );
    setSelectedEdgeId(null);
    setSandboxInput(tpl.sampleInputs[0].payload);
    setSandboxMessages([
      {
        id: `tpl-msg-${Date.now()}`,
        role: 'assistant',
        text: `Loaded **${tpl.title}**. Click **Run Workflow** or dispatch a test payload below to execute all ${nextNodes.length} nodes.`,
        timestamp: 'Template Loaded',
      },
    ]);
    setMobileView('canvas');
    requestAnimationFrame(() => fitNodesInViewport(nextNodes));
  };

  const handleRestoreTemplateDefaults = () => {
    resetExecutionState();
    const freshNodes = computeBalancedTwoRowNodes(
      activeTemplate.nodes,
      activeTemplate.edges
    );
    setNodes(freshNodes);
    setEdges(activeTemplate.edges);
    setSelectedNodeId(freshNodes[0]?.id || null);
    requestAnimationFrame(() => fitNodesInViewport(freshNodes));
  };

  const handleToggleFocusView = () => {
    const nextFocus = !isFocusView;
    setLeftCollapsed(nextFocus);
    setRightCollapsed(nextFocus);
    setTimeout(() => {
      fitNodesInViewport(nodes);
    }, 40);
  };

  const pipelineEstimates = useMemo(() => {
    let latency = 0;
    let cost = 0;
    let tokens = 0;
    nodes.forEach((n) => {
      const m = computeNodeMetrics(n, routingStrategy);
      latency += m.latency;
      cost += m.cost;
      tokens += m.tokens;
    });
    return {
      latency: lastRunLatency || latency,
      estimatedLatency: latency,
      cost,
      tokens,
    };
  }, [nodes, routingStrategy, lastRunLatency]);

  // ==========================================================================
  // 5. CANVAS DRAG, PAN, ZOOM, AUTO-LAYOUT & PORT WIRING HANDLERS
  // ==========================================================================
  const handleNodePointerDown = (e, node) => {
    e.stopPropagation();
    setSelectedNodeId(node.id);
    setSelectedEdgeId(null);
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    dragNodeRef.current = {
      active: true,
      nodeId: node.id,
      startClientX: clientX,
      startClientY: clientY,
      origX: node.x,
      origY: node.y,
    };
  };

  const handleCanvasPointerDown = (e) => {
    if (connectingState) {
      setConnectingState(null);
      return;
    }
    setSelectedEdgeId(null);
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    panCanvasRef.current = {
      active: true,
      startClientX: clientX,
      startClientY: clientY,
      origX: pan.x,
      origY: pan.y,
    };
  };

  useEffect(() => {
    const onMove = (e) => {
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;

      if (dragNodeRef.current.active) {
        const dx = (clientX - dragNodeRef.current.startClientX) / zoom;
        const dy = (clientY - dragNodeRef.current.startClientY) / zoom;
        const targetId = dragNodeRef.current.nodeId;
        setNodes((prev) =>
          prev.map((n) =>
            n.id === targetId
              ? {
                  ...n,
                  x: Math.round(dragNodeRef.current.origX + dx),
                  y: Math.round(dragNodeRef.current.origY + dy),
                }
              : n
          )
        );
        return;
      }

      if (panCanvasRef.current.active) {
        setPan({
          x:
            panCanvasRef.current.origX +
            (clientX - panCanvasRef.current.startClientX),
          y:
            panCanvasRef.current.origY +
            (clientY - panCanvasRef.current.startClientY),
        });
        return;
      }

      if (connectingState && canvasRef.current) {
        const rect = canvasRef.current.getBoundingClientRect();
        const worldX = (clientX - rect.left - pan.x) / zoom;
        const worldY = (clientY - rect.top - pan.y) / zoom;
        setConnectingState((prev) =>
          prev ? { ...prev, mouseX: worldX, mouseY: worldY } : null
        );
      }
    };

    const onUp = () => {
      dragNodeRef.current.active = false;
      panCanvasRef.current.active = false;
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('touchmove', onMove, { passive: true });
    window.addEventListener('touchend', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onUp);
    };
  }, [zoom, pan, connectingState]);

  const handleStartOutputWire = (e, sourceNode) => {
    e.stopPropagation();
    const startX = sourceNode.x + NODE_WIDTH;
    const startY = sourceNode.y + PORT_OFFSET_Y;
    setConnectingState({
      sourceId: sourceNode.id,
      mouseX: startX + 40,
      mouseY: startY,
    });
  };

  const handleCompleteInputWire = (e, targetNode) => {
    e.stopPropagation();
    if (!connectingState) return;
    const { sourceId } = connectingState;
    if (sourceId !== targetNode.id) {
      const exists = edges.some(
        (ed) => ed.source === sourceId && ed.target === targetNode.id
      );
      if (!exists) {
        setEdges((prev) => [
          ...prev,
          {
            id: `e-${sourceId}-${targetNode.id}-${Date.now()}`,
            source: sourceId,
            target: targetNode.id,
          },
        ]);
      }
    }
    setConnectingState(null);
  };

  const handleAddNodeFromPalette = (paletteItem) => {
    const newId = `node-${Date.now().toString(36)}`;
    const bottomRowNodes = nodes.filter((n) => n.y >= 180);
    const targetRowNodes =
      bottomRowNodes.length > 0 ? bottomRowNodes : nodes;
    const rightmost = targetRowNodes
      .slice()
      .sort((a, b) => b.x - a.x)[0];

    const newNode = {
      id: newId,
      kind: paletteItem.kind,
      title: paletteItem.label,
      provider: paletteItem.provider,
      x: rightmost ? rightmost.x + NODE_WIDTH + 50 : 40,
      y: rightmost ? rightmost.y : 40,
      temperature: paletteItem.defaultTemp,
      timeout: paletteItem.defaultTimeout,
      baseTokens: paletteItem.defaultTokens,
      baseLatency: paletteItem.defaultLatency,
      baseCost: paletteItem.defaultCost,
      systemPrompt: paletteItem.defaultPrompt,
    };

    const nextNodes = [...nodes, newNode];
    const nextEdges =
      nodes.length > 0
        ? [
            ...edges,
            {
              id: `e-${(rightmost || nodes[nodes.length - 1]).id}-${newId}-${Date.now()}`,
              source: (rightmost || nodes[nodes.length - 1]).id,
              target: newId,
            },
          ]
        : edges;

    const arranged = computeBalancedTwoRowNodes(nextNodes, nextEdges);
    setNodes(arranged);
    setEdges(nextEdges);
    setSelectedNodeId(newId);
    setMobileView('canvas');
    requestAnimationFrame(() => fitNodesInViewport(arranged));
  };

  const handleDeleteNode = (nodeId) => {
    setNodes((prev) => prev.filter((n) => n.id !== nodeId));
    setEdges((prev) =>
      prev.filter((e) => e.source !== nodeId && e.target !== nodeId)
    );
    if (selectedNodeId === nodeId) {
      setSelectedNodeId(null);
    }
  };

  const handleAutoLayoutFit = () => {
    const balanced = computeBalancedTwoRowNodes(nodes, edges);
    setNodes(balanced);
    requestAnimationFrame(() => fitNodesInViewport(balanced));
  };

  // ==========================================================================
  // 6. LIVE STEP-BY-STEP WORKFLOW EXECUTION ENGINE & ANIMATED BEZIER ORBS
  // ==========================================================================
  const animatePulseAlongEdges = (edgeIds, durationMs = 460) =>
    new Promise((resolve) => {
      if (!edgeIds || edgeIds.length === 0) {
        resolve();
        return;
      }
      const start = performance.now();
      const tick = (now) => {
        if (runAbortRef.current) {
          setActiveEdgePulse(null);
          resolve();
          return;
        }
        const t = Math.min(1, (now - start) / durationMs);
        setActiveEdgePulse({ edgeIds, progress: t });
        if (t < 1) {
          requestAnimationFrame(tick);
        } else {
          setActiveEdgePulse(null);
          resolve();
        }
      };
      requestAnimationFrame(tick);
    });

  const executeSingleNode = async (node, inputPayload, previousNodeTitle) => {
    const metrics = computeNodeMetrics(node, routingStrategy);
    const inputJson = {
      workflow_id: activeTemplate.id,
      node_id: node.id,
      upstream_source: previousNodeTitle || 'external_webhook',
      routing_strategy: routingStrategy.id,
      selected_model: metrics.effectiveModel,
      temperature: node.temperature,
      payload: inputPayload,
    };

    setNodeStatuses((prev) => ({
      ...prev,
      [node.id]: {
        state: 'running',
        latency: metrics.latency,
        tokens: metrics.tokens,
        cost: metrics.cost,
        model: metrics.effectiveModel,
        inputJson,
        outputJson: prev[node.id]?.outputJson || null,
      },
    }));

    const visualDelay = Math.max(320, Math.min(680, metrics.latency * 2.1));
    await new Promise((r) => setTimeout(r, visualDelay));

    if (runAbortRef.current) return null;

    const outputJson = {
      status: '200 OK',
      node: node.title,
      provider: metrics.effectiveModel,
      latency_ms: metrics.latency,
      token_usage: {
        prompt_tokens: Math.round(metrics.tokens * 0.68),
        completion_tokens: Math.round(metrics.tokens * 0.32),
        total_tokens: metrics.tokens,
      },
      estimated_cost_usd: metrics.cost,
      confidence_score: 0.97,
      result_summary: `Processed via ${metrics.effectiveModel} (temp=${node.temperature}): "${String(inputPayload).slice(0, 95)}"`,
    };

    setNodeStatuses((prev) => ({
      ...prev,
      [node.id]: {
        state: 'success',
        latency: metrics.latency,
        tokens: metrics.tokens,
        cost: metrics.cost,
        model: metrics.effectiveModel,
        inputJson,
        outputJson,
      },
    }));

    if (soundEnabled) {
      playSubtleNodeChime(audioCtxRef, false);
    }

    return { metrics, outputJson };
  };

  const runFullWorkflow = async (customQueryText = null) => {
    if (isRunning || nodes.length === 0) return;
    runAbortRef.current = false;
    setIsRunning(true);
    setNodeStatuses({});
    setStepCursor(0);

    const activeQuery =
      (customQueryText ?? sandboxInput).trim() ||
      activeTemplate.sampleInputs[0].payload;
    if (customQueryText !== null) {
      setSandboxInput(activeQuery);
    }

    setSandboxMessages((prev) => [
      ...prev,
      {
        id: `user-${Date.now()}`,
        role: 'user',
        text: activeQuery,
        timestamp: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
      },
    ]);

    const orderedIds = getTopologicalOrder(nodes, edges);
    let cumulativeLatency = 0;
    let cumulativeCost = 0;
    let cumulativeTokens = 0;
    let prevNode = null;

    for (let i = 0; i < orderedIds.length; i++) {
      if (runAbortRef.current) break;
      const nid = orderedIds[i];
      const node = nodes.find((n) => n.id === nid);
      if (!node) continue;

      setSelectedNodeId(node.id);
      setStepCursor(i + 1);

      const incomingEdgeIds = edges
        .filter((e) => e.target === nid)
        .map((e) => e.id);
      if (incomingEdgeIds.length > 0) {
        await animatePulseAlongEdges(incomingEdgeIds, 420);
      }

      const res = await executeSingleNode(node, activeQuery, prevNode?.title);
      if (!res) break;

      cumulativeLatency += res.metrics.latency;
      cumulativeCost += res.metrics.cost;
      cumulativeTokens += res.metrics.tokens;
      prevNode = node;
    }

    if (!runAbortRef.current) {
      setLastRunLatency(cumulativeLatency);
      setTotalExecutions((c) => c + 1);
      if (soundEnabled) {
        playSubtleNodeChime(audioCtxRef, true);
      }

      const replyText = buildSynthesizedAgentReply(
        activeTemplate.id,
        activeQuery,
        routingStrategy,
        cumulativeLatency,
        cumulativeCost,
        cumulativeTokens
      );

      setSandboxMessages((prev) => [
        ...prev,
        {
          id: `agent-${Date.now()}`,
          role: 'assistant',
          text: replyText,
          timestamp: `${cumulativeLatency}ms • $${cumulativeCost.toFixed(4)}`,
        },
      ]);
    }

    setIsRunning(false);
  };

  const handleStepExecution = async () => {
    if (isRunning || nodes.length === 0) return;
    const orderedIds = getTopologicalOrder(nodes, edges);
    const idx = stepCursor % orderedIds.length;
    if (idx === 0) {
      setNodeStatuses({});
    }
    runAbortRef.current = false;
    setIsRunning(true);

    const nid = orderedIds[idx];
    const node = nodes.find((n) => n.id === nid);
    const prevNode =
      idx > 0 ? nodes.find((n) => n.id === orderedIds[idx - 1]) : null;
    if (node) {
      setSelectedNodeId(node.id);
      const incomingEdgeIds = edges
        .filter((e) => e.target === nid)
        .map((e) => e.id);
      if (incomingEdgeIds.length > 0) {
        await animatePulseAlongEdges(incomingEdgeIds, 360);
      }
      await executeSingleNode(node, sandboxInput, prevNode?.title);
    }

    setStepCursor(idx + 1);
    setIsRunning(false);
  };

  const selectedNode = useMemo(
    () => nodes.find((n) => n.id === selectedNodeId) || nodes[0] || null,
    [nodes, selectedNodeId]
  );

  const selectedNodeLiveStatus = selectedNode
    ? nodeStatuses[selectedNode.id]
    : null;
  const selectedNodeMetrics = selectedNode
    ? computeNodeMetrics(selectedNode, routingStrategy)
    : null;

  const updateSelectedNode = (patch) => {
    if (!selectedNode) return;
    setNodes((prev) =>
      prev.map((n) => (n.id === selectedNode.id ? { ...n, ...patch } : n))
    );
  };

  // ==========================================================================
  // 7. THEME TOKENS (OBSIDIAN DARK STUDIO VS. STUDIO LIGHT MODE)
  // ==========================================================================
  const isDark = theme === 'dark';

  const ui = isDark
    ? {
        shell: 'bg-[#07090E] text-slate-100',
        panel: 'bg-[#0D111A] border-slate-800/90',
        subPanel: 'bg-[#121826] border-slate-800',
        mutedText: 'text-slate-400',
        canvasBg: '#07090E',
        dotColor: 'rgba(148, 163, 184, 0.18)',
        nodeCard:
          'bg-[#0F1420]/95 border-slate-700/90 shadow-[0_16px_38px_rgba(0,0,0,0.65)] backdrop-blur-md',
        nodeSelected: 'border-indigo-400 ring-2 ring-indigo-500/40',
        inputBg:
          'bg-[#07090E] border-slate-700/90 text-slate-100 placeholder-slate-500',
        hoverItem: 'hover:bg-slate-800/75',
      }
    : {
        shell: 'bg-[#F8FAFC] text-slate-900',
        panel: 'bg-white border-slate-200/95',
        subPanel: 'bg-slate-50 border-slate-200',
        mutedText: 'text-slate-500',
        canvasBg: '#F8FAFC',
        dotColor: 'rgba(100, 116, 139, 0.22)',
        nodeCard:
          'bg-white/95 border-slate-300 shadow-[0_12px_28px_rgba(15,23,42,0.08)]',
        nodeSelected: 'border-indigo-600 ring-2 ring-indigo-500/25',
        inputBg:
          'bg-white border-slate-300 text-slate-900 placeholder-slate-400',
        hoverItem: 'hover:bg-slate-100',
      };

  const getNodeAccentBadge = (accent) => {
    if (accent === 'cyan') {
      return isDark
        ? 'bg-sky-500/15 text-sky-300 border-sky-500/30'
        : 'bg-sky-50 text-sky-700 border-sky-200';
    }
    if (accent === 'emerald') {
      return isDark
        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
        : 'bg-emerald-50 text-emerald-700 border-emerald-200';
    }
    if (accent === 'amber') {
      return isDark
        ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
        : 'bg-amber-50 text-amber-700 border-amber-200';
    }
    return isDark
      ? 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30'
      : 'bg-indigo-50 text-indigo-700 border-indigo-200';
  };

  const getKindIcon = (kind) => {
    switch (kind) {
      case 'trigger':
        return <Zap className="w-3.5 h-3.5 text-sky-400" />;
      case 'rag':
        return <Database className="w-3.5 h-3.5 text-emerald-400" />;
      case 'tool':
        return <Globe className="w-3.5 h-3.5 text-sky-400" />;
      case 'guardrail':
      case 'approval':
        return <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />;
      case 'action':
        return <Send className="w-3.5 h-3.5 text-emerald-400" />;
      default:
        return <Cpu className="w-3.5 h-3.5 text-indigo-400" />;
    }
  };

  const filteredTemplates = useMemo(() => {
    const q = templateSearch.trim().toLowerCase();
    if (!q) return WORKFLOW_TEMPLATES;
    return WORKFLOW_TEMPLATES.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q)
    );
  }, [templateSearch]);

  const exportPayloadJson = useMemo(
    () =>
      JSON.stringify(
        {
          platform: 'FlowForge AI Studio v2.6',
          workflow_id: activeTemplate.id,
          name: activeTemplate.title,
          routing_strategy: routingStrategy.id,
          nodes,
          edges,
        },
        null,
        2
      ),
    [activeTemplate, routingStrategy, nodes, edges]
  );

  // ==========================================================================
  // 8. RENDER 100dvh ENTERPRISE WORKSTATION
  // ==========================================================================
  return (
    <div
      className={`h-dvh w-full flex flex-col overflow-hidden select-none ${ui.shell}`}
    >
      {/* TOP EXECUTIVE HEADER & LIVE TELEMETRY BAR */}
      <header
        className={`shrink-0 border-b px-3 sm:px-4 py-2 flex flex-wrap items-center justify-between gap-2 z-30 ${ui.panel}`}
      >
        {/* Brand Identity & Left Sidebar Collapse Toggle */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => {
              setLeftCollapsed((c) => !c);
              setTimeout(() => fitNodesInViewport(nodes), 40);
            }}
            title={
              leftCollapsed
                ? 'Expand Left Sidebar (Templates & Nodes)'
                : 'Collapse Left Sidebar'
            }
            aria-label="Toggle Left Sidebar"
            className={`hidden lg:inline-flex items-center gap-0.5 px-2 py-1.5 rounded-md border text-xs font-mono transition-colors ${ui.subPanel} ${ui.hoverItem}`}
          >
            {leftCollapsed ? (
              <>
                <span>»</span>
                <ChevronRight className="w-3.5 h-3.5 text-indigo-400" />
              </>
            ) : (
              <>
                <ChevronLeft className="w-3.5 h-3.5 text-indigo-400" />
                <span>«</span>
              </>
            )}
          </button>

          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 via-indigo-600 to-sky-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/25 shrink-0">
            <Workflow className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-semibold tracking-tight text-sm sm:text-[15px] whitespace-nowrap">
                FlowForge AI
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-indigo-500/15 text-indigo-400 border border-indigo-500/30 whitespace-nowrap">
                <Sparkles className="w-2.5 h-2.5" />
                Enterprise Studio
              </span>
            </div>
            <p
              className={`text-[11px] truncate max-w-[190px] sm:max-w-[260px] ${ui.mutedText}`}
            >
              {activeTemplate.title}
            </p>
          </div>
        </div>

        {/* Executive Telemetry Strip */}
        <div
          className={`hidden 2xl:flex items-center gap-4 px-3.5 py-1.5 rounded-lg border text-xs shrink-0 ${ui.subPanel}`}
        >
          <div className="flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-indigo-400" />
            <span className={ui.mutedText}>Runs:</span>
            <span className="font-mono font-semibold">
              {totalExecutions.toLocaleString()}
            </span>
          </div>
          <div className="h-3.5 w-px bg-slate-700/50" />
          <div className="flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-sky-400" />
            <span className={ui.mutedText}>Latency:</span>
            <span className="font-mono font-semibold text-sky-400">
              {pipelineEstimates.latency}ms
            </span>
          </div>
          <div className="h-3.5 w-px bg-slate-700/50" />
          <div className="flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-amber-400" />
            <span className={ui.mutedText}>Cost:</span>
            <span className="font-mono font-semibold text-amber-400">
              ${pipelineEstimates.cost.toFixed(4)}
            </span>
          </div>
          <div className="h-3.5 w-px bg-slate-700/50" />
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-mono font-semibold text-emerald-400">
              99.4%
            </span>
          </div>
        </div>

        {/* Execution Controls, Focus View, Fit, Routing Selector & Theme Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
          <div className="hidden md:flex items-center gap-1.5 shrink-0">
            <Sliders className={`w-3.5 h-3.5 ${ui.mutedText}`} />
            <select
              value={routingStrategyId}
              onChange={(e) => setRoutingStrategyId(e.target.value)}
              aria-label="Model Routing Strategy"
              className={`px-2.5 py-1.5 rounded-md border text-xs font-medium focus:outline-none focus:border-indigo-500 ${ui.inputBg}`}
            >
              {ROUTING_STRATEGIES.map((s) => (
                <option key={s.id} value={s.id}>
                  Routing: {s.shortLabel}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleAutoLayoutFit}
            title="Auto-Layout 2-Row Flow & Fit Viewport"
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs font-medium shrink-0 transition-colors ${ui.subPanel} ${ui.hoverItem}`}
          >
            <Maximize2 className="w-3.5 h-3.5 text-sky-400" />
            <span>Fit</span>
          </button>

          <button
            type="button"
            onClick={handleToggleFocusView}
            title="Collapse or restore both sidebars for distraction-free screen recording"
            className={`hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs font-medium shrink-0 transition-colors ${
              isFocusView
                ? 'bg-sky-500/20 border-sky-400/60 text-sky-300'
                : `${ui.subPanel} ${ui.hoverItem}`
            }`}
          >
            <Minimize2 className="w-3.5 h-3.5 text-sky-400" />
            <span>{isFocusView ? 'Exit Focus' : 'Focus View'}</span>
          </button>

          <button
            type="button"
            onClick={() => runFullWorkflow()}
            disabled={isRunning}
            className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-md bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs font-semibold shadow-sm shadow-indigo-600/35 shrink-0 transition-colors"
          >
            {isRunning ? (
              <>
                <Pause className="w-3.5 h-3.5 animate-pulse" />
                <span>Running...</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Run Workflow</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleStepExecution}
            disabled={isRunning}
            title="Step through one node at a time"
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border text-xs font-medium disabled:opacity-50 shrink-0 transition-colors ${ui.subPanel} ${ui.hoverItem}`}
          >
            <StepForward className="w-3.5 h-3.5 text-sky-400" />
            <span className="hidden sm:inline">Step</span>
          </button>

          <button
            type="button"
            onClick={resetExecutionState}
            title="Reset execution telemetry"
            className={`p-1.5 rounded-md border shrink-0 transition-colors ${ui.subPanel} ${ui.hoverItem}`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setExportModalOpen(true)}
            className={`hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs font-medium shrink-0 transition-colors ${ui.subPanel} ${ui.hoverItem}`}
          >
            <Code2 className="w-3.5 h-3.5 text-indigo-400" />
            <span>Export JSON</span>
          </button>

          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            title={
              soundEnabled
                ? 'Node chime enabled (click to mute)'
                : 'Node chime muted (click to unmute)'
            }
            className={`hidden sm:inline-flex px-2 py-1.5 rounded-md border text-[11px] font-mono shrink-0 transition-colors ${
              soundEnabled
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                : `${ui.subPanel} ${ui.mutedText}`
            }`}
          >
            {soundEnabled ? 'SFX ON' : 'SFX OFF'}
          </button>

          <button
            type="button"
            onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            aria-label="Toggle Studio Light or Dark Mode"
            title={
              isDark
                ? 'Switch to Studio Light Mode'
                : 'Switch to Obsidian Dark Mode'
            }
            className={`p-1.5 rounded-md border shrink-0 transition-colors ${ui.subPanel} ${ui.hoverItem}`}
          >
            {isDark ? (
              <Sun className="w-3.5 h-3.5 text-amber-400" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-indigo-600" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setGuideModalOpen(true)}
            aria-label="Open Quick Guide"
            title="Quick Guide"
            className={`p-1.5 rounded-md border shrink-0 transition-colors ${ui.subPanel} ${ui.hoverItem}`}
          >
            <HelpCircle className="w-3.5 h-3.5 text-sky-400" />
          </button>

          <button
            type="button"
            onClick={() => {
              setRightCollapsed((c) => !c);
              setTimeout(() => fitNodesInViewport(nodes), 40);
            }}
            title={
              rightCollapsed
                ? 'Expand Right Panel (Sandbox & Inspector)'
                : 'Collapse Right Panel'
            }
            aria-label="Toggle Right Panel"
            className={`hidden lg:inline-flex items-center gap-0.5 px-2 py-1.5 rounded-md border text-xs font-mono shrink-0 transition-colors ${ui.subPanel} ${ui.hoverItem}`}
          >
            {rightCollapsed ? (
              <>
                <ChevronLeft className="w-3.5 h-3.5 text-indigo-400" />
                <span>«</span>
              </>
            ) : (
              <>
                <span>»</span>
                <ChevronRight className="w-3.5 h-3.5 text-indigo-400" />
              </>
            )}
          </button>
        </div>
      </header>

      {/* MOBILE / TABLET RESPONSIVE WORKSPACE SWITCHER */}
      <div
        className={`lg:hidden shrink-0 border-b px-2 py-1.5 grid grid-cols-4 gap-1 text-[11px] font-medium ${ui.panel}`}
      >
        {[
          { id: 'canvas', label: 'Canvas' },
          { id: 'palette', label: 'Templates & Nodes' },
          { id: 'sandbox', label: 'Test Sandbox' },
          { id: 'inspector', label: 'Inspector' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setMobileView(tab.id);
              if (tab.id === 'sandbox') setRightTab('sandbox');
              if (tab.id === 'inspector') setRightTab('config');
            }}
            className={`py-1.5 px-2 rounded-md text-center truncate transition-colors ${
              mobileView === tab.id
                ? 'bg-indigo-600 text-white'
                : `${ui.mutedText} ${ui.hoverItem}`
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* MAIN 3-COLUMN WORKSTATION BODY */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* LEFT SIDEBAR: 6 ENTERPRISE TEMPLATES + NODE PALETTE */}
        <aside
          className={`${
            mobileView === 'palette' ? 'flex w-full' : 'hidden'
          } ${
            leftCollapsed ? 'lg:hidden' : 'lg:flex lg:w-72 xl:w-76'
          } shrink-0 flex-col border-r overflow-hidden ${ui.panel}`}
        >
          {/* Enterprise Workflow Templates Section */}
          <div className="p-3.5 border-b border-slate-800/40 flex flex-col max-h-[54%]">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-400">
                Enterprise Templates (6)
              </span>
              <button
                type="button"
                onClick={handleRestoreTemplateDefaults}
                className={`text-[10px] underline ${ui.mutedText} hover:text-indigo-400`}
              >
                Reset Layout
              </button>
            </div>

            <div className="relative mb-2.5">
              <Search
                className={`w-3.5 h-3.5 absolute left-2.5 top-2.5 ${ui.mutedText}`}
              />
              <input
                type="text"
                value={templateSearch}
                onChange={(e) => setTemplateSearch(e.target.value)}
                placeholder="Filter 6 AI blueprints..."
                className={`w-full pl-8 pr-3 py-1.5 rounded-md border text-xs focus:outline-none focus:border-indigo-500 ${ui.inputBg}`}
              />
            </div>

            <div className="flex-1 overflow-y-auto space-y-1.5 pr-0.5">
              {filteredTemplates.map((tpl) => {
                const active = tpl.id === activeTemplateId;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => handleSelectTemplate(tpl.id)}
                    className={`w-full text-left p-2.5 rounded-lg border transition-all ${
                      active
                        ? isDark
                          ? 'bg-indigo-500/12 border-indigo-500/60'
                          : 'bg-indigo-50 border-indigo-500'
                        : `${ui.subPanel} ${ui.hoverItem}`
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span
                        className={`text-[10px] font-medium ${ui.mutedText}`}
                      >
                        {tpl.category}
                      </span>
                      <span className="px-1.5 py-0.5 text-[9px] font-mono font-semibold rounded bg-indigo-500/15 text-indigo-400">
                        {tpl.badge}
                      </span>
                    </div>
                    <p className="text-xs font-semibold mt-0.5 leading-snug">
                      {tpl.title}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Add New AI Nodes Palette */}
          <div className="p-3.5 flex-1 flex flex-col min-h-0 overflow-hidden">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-sky-400">
                Add AI Node to Canvas
              </span>
              <span className={`text-[10px] ${ui.mutedText}`}>
                Click to append
              </span>
            </div>

            <div className="flex-1 overflow-y-auto space-y-1.5 pr-0.5">
              {NODE_PALETTE.map((item) => (
                <button
                  key={item.kind}
                  type="button"
                  onClick={() => handleAddNodeFromPalette(item)}
                  className={`w-full flex items-center justify-between p-2.5 rounded-lg border text-left transition-colors ${ui.subPanel} ${ui.hoverItem}`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-7 h-7 rounded-md bg-slate-800/60 border border-slate-700/60 flex items-center justify-center shrink-0">
                      {getKindIcon(item.kind)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium truncate">
                        {item.label}
                      </p>
                      <p className={`text-[10px] truncate ${ui.mutedText}`}>
                        {item.provider}
                      </p>
                    </div>
                  </div>
                  <Plus className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* CENTER INTERACTIVE DOT-GRID NODE WORKFLOW CANVAS */}
        <main
          ref={canvasRef}
          onMouseDown={handleCanvasPointerDown}
          onTouchStart={handleCanvasPointerDown}
          style={{
            backgroundColor: ui.canvasBg,
            backgroundImage: `radial-gradient(${ui.dotColor} 1.25px, transparent 1.25px)`,
            backgroundSize: `${22 * zoom}px ${22 * zoom}px`,
            backgroundPosition: `${pan.x}px ${pan.y}px`,
          }}
          className={`${
            mobileView === 'canvas' ? 'flex' : 'hidden'
          } lg:flex flex-1 relative overflow-hidden cursor-grab active:cursor-grabbing`}
        >
          {/* Top-Left Canvas Routing & Port Instruction Pill */}
          <div
            className={`hidden sm:flex absolute top-3 left-3 z-20 px-3 py-1.5 rounded-lg border backdrop-blur-md items-center gap-2 text-[11px] pointer-events-none ${ui.panel}`}
          >
            <span className="inline-flex items-center gap-1.5 font-semibold text-indigo-400">
              <Sparkles className="w-3.5 h-3.5" />
              {routingStrategy.label}
            </span>
            <span className={ui.mutedText}>
              • Drag nodes • Wire right → left port
            </span>
          </div>

          {/* Mobile Quick Routing Switcher */}
          <div className="md:hidden absolute top-3 left-3 z-20">
            <select
              value={routingStrategyId}
              onChange={(e) => setRoutingStrategyId(e.target.value)}
              aria-label="Mobile Model Routing Strategy"
              className={`px-2.5 py-1.5 rounded-md border text-[11px] font-medium ${ui.panel}`}
            >
              {ROUTING_STRATEGIES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.shortLabel}
                </option>
              ))}
            </select>
          </div>

          {/* Bottom-Left Zoom (`50%` to `150%`) & Auto-Layout / Fit View Toolbar */}
          <div
            onMouseDown={(e) => e.stopPropagation()}
            className={`absolute bottom-3 left-3 z-20 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border backdrop-blur-md ${ui.panel}`}
          >
            <button
              type="button"
              onClick={() =>
                setZoom((z) => Math.max(0.5, Number((z - 0.1).toFixed(2))))
              }
              aria-label="Zoom out"
              className={`p-1 rounded ${ui.hoverItem}`}
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="font-mono text-xs w-11 text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() =>
                setZoom((z) => Math.min(1.5, Number((z + 0.1).toFixed(2))))
              }
              aria-label="Zoom in"
              className={`p-1 rounded ${ui.hoverItem}`}
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <div className="h-4 w-px bg-slate-700/50 mx-0.5" />
            <button
              type="button"
              onClick={handleAutoLayoutFit}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium ${ui.hoverItem} text-indigo-400`}
            >
              <Maximize2 className="w-3 h-3" />
              <span>Auto-Layout / Fit</span>
            </button>
          </div>

          {/* Selected Edge Delete Pill */}
          {selectedEdgeId && (
            <div
              onMouseDown={(e) => e.stopPropagation()}
              className="absolute bottom-3 right-3 z-20 flex items-center gap-2 px-3 py-1.5 rounded-lg bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs"
            >
              <span>Connection selected</span>
              <button
                type="button"
                onClick={() => {
                  setEdges((prev) =>
                    prev.filter((e) => e.id !== selectedEdgeId)
                  );
                  setSelectedEdgeId(null);
                }}
                className="px-2 py-0.5 rounded bg-rose-600 text-white text-[11px] font-medium"
              >
                Unlink Wire
              </button>
            </div>
          )}

          {/* TRANSFORMED WORLD STAGE (SVG BEZIER CONNECTORS + DRAGGABLE AI NODES) */}
          <div
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: '0 0',
            }}
            className="relative w-full h-full pointer-events-none"
          >
            {/* SVG Layer for Cubic Bezier Wires & Animated Execution Data Pulses */}
            <svg className="overflow-visible absolute inset-0 w-full h-full pointer-events-none">
              <defs>
                <linearGradient
                  id="ff-wire-grad"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="0%"
                >
                  <stop offset="0%" stopColor="#6366F1" />
                  <stop offset="100%" stopColor="#38BDF8" />
                </linearGradient>
                <filter
                  id="ff-orb-glow"
                  x="-50%"
                  y="-50%"
                  width="200%"
                  height="200%"
                >
                  <feGaussianBlur stdDeviation="4" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {edges.map((edge) => {
                const src = nodes.find((n) => n.id === edge.source);
                const tgt = nodes.find((n) => n.id === edge.target);
                if (!src || !tgt) return null;

                const x1 = src.x + NODE_WIDTH;
                const y1 = src.y + PORT_OFFSET_Y;
                const x2 = tgt.x;
                const y2 = tgt.y + PORT_OFFSET_Y;
                const geom = getBezierGeometry(x1, y1, x2, y2);

                const isEdgeActive = activeEdgePulse?.edgeIds?.includes(
                  edge.id
                );
                const isEdgeSelected = selectedEdgeId === edge.id;
                const srcDone = nodeStatuses[src.id]?.state === 'success';
                const orbPoint = isEdgeActive
                  ? evalCubicBezier(geom, activeEdgePulse.progress)
                  : null;

                return (
                  <g key={edge.id} className="pointer-events-auto">
                    <path
                      d={geom.path}
                      fill="none"
                      stroke="transparent"
                      strokeWidth={16}
                      className="cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedEdgeId(edge.id);
                      }}
                    />

                    <path
                      d={geom.path}
                      fill="none"
                      stroke={
                        isEdgeSelected
                          ? '#F43F5E'
                          : isEdgeActive || srcDone
                          ? 'url(#ff-wire-grad)'
                          : isDark
                          ? '#334155'
                          : '#CBD5E1'
                      }
                      strokeWidth={isEdgeActive || isEdgeSelected ? 3 : 2}
                      strokeLinecap="round"
                    />

                    {orbPoint && (
                      <g filter="url(#ff-orb-glow)">
                        <circle
                          cx={orbPoint.x}
                          cy={orbPoint.y}
                          r={6.5}
                          fill="#38BDF8"
                        />
                        <circle
                          cx={orbPoint.x}
                          cy={orbPoint.y}
                          r={3}
                          fill="#FFFFFF"
                        />
                      </g>
                    )}
                  </g>
                );
              })}

              {/* Live Preview Wire While Linking Output Port to Input Port */}
              {connectingState &&
                (() => {
                  const src = nodes.find(
                    (n) => n.id === connectingState.sourceId
                  );
                  if (!src) return null;
                  const geom = getBezierGeometry(
                    src.x + NODE_WIDTH,
                    src.y + PORT_OFFSET_Y,
                    connectingState.mouseX,
                    connectingState.mouseY
                  );
                  return (
                    <path
                      d={geom.path}
                      fill="none"
                      stroke="#38BDF8"
                      strokeWidth={2.5}
                      strokeDasharray="6 4"
                    />
                  );
                })()}
            </svg>

            {/* Draggable AI Node Cards */}
            {nodes.map((node) => {
              const isSelected = node.id === selectedNodeId;
              const live = nodeStatuses[node.id];
              const metrics = computeNodeMetrics(node, routingStrategy);
              const paletteMeta =
                NODE_PALETTE.find((p) => p.kind === node.kind) ||
                NODE_PALETTE[1];
              const state = live?.state || 'idle';

              return (
                <div
                  key={node.id}
                  style={{
                    left: `${node.x}px`,
                    top: `${node.y}px`,
                    width: `${NODE_WIDTH}px`,
                    height: `${NODE_HEIGHT}px`,
                  }}
                  onMouseDown={(e) => handleNodePointerDown(e, node)}
                  onTouchStart={(e) => handleNodePointerDown(e, node)}
                  className={`pointer-events-auto absolute rounded-xl border p-3.5 flex flex-col justify-between transition-shadow cursor-grab active:cursor-grabbing ${
                    ui.nodeCard
                  } ${isSelected ? ui.nodeSelected : ''} ${
                    state === 'running'
                      ? 'border-sky-400 ring-2 ring-sky-400/40'
                      : state === 'success'
                      ? 'border-emerald-500/70'
                      : ''
                  }`}
                >
                  {/* Left Input Connection Port */}
                  <button
                    type="button"
                    onMouseUp={(e) => handleCompleteInputWire(e, node)}
                    onClick={(e) => handleCompleteInputWire(e, node)}
                    title="Input Port (drop or click to connect)"
                    aria-label={`Input port for ${node.title}`}
                    className={`-left-2.5 top-[62px] absolute w-5 h-5 rounded-full border-2 flex items-center justify-center transition-transform hover:scale-125 ${
                      connectingState && connectingState.sourceId !== node.id
                        ? 'bg-sky-400 border-white animate-pulse'
                        : isDark
                        ? 'bg-[#0F1420] border-slate-500 hover:border-sky-400'
                        : 'bg-white border-slate-400 hover:border-indigo-600'
                    }`}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
                  </button>

                  {/* Right Output Connection Port */}
                  <button
                    type="button"
                    onMouseDown={(e) => handleStartOutputWire(e, node)}
                    onClick={(e) => handleStartOutputWire(e, node)}
                    title="Output Port (drag or click to wire to next node)"
                    aria-label={`Output port for ${node.title}`}
                    className={`-right-2.5 top-[62px] absolute w-5 h-5 rounded-full border-2 flex items-center justify-center transition-transform hover:scale-125 ${
                      isDark
                        ? 'bg-[#0F1420] border-indigo-400 hover:bg-indigo-500'
                        : 'bg-white border-indigo-600 hover:bg-indigo-600'
                    }`}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                  </button>

                  {/* Node Header: Provider Badge + Live Status Pill */}
                  <div className="flex items-center justify-between gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-medium truncate max-w-[146px] ${getNodeAccentBadge(
                        paletteMeta.accent
                      )}`}
                    >
                      {getKindIcon(node.kind)}
                      <span className="truncate">{metrics.effectiveModel}</span>
                    </span>

                    {state === 'running' ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-sky-500/20 text-sky-300 border border-sky-400/40">
                        <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-ping" />
                        Running...
                      </span>
                    ) : state === 'success' ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/35">
                        <Check className="w-2.5 h-2.5" />
                        {live.latency}ms
                      </span>
                    ) : (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-mono border ${ui.subPanel} ${ui.mutedText}`}
                      >
                        {metrics.latency}ms
                      </span>
                    )}
                  </div>

                  {/* Node Title */}
                  <div className="my-1">
                    <h3 className="text-[13px] font-bold tracking-tight leading-snug truncate">
                      {node.title}
                    </h3>
                    <p
                      className={`text-[11px] truncate mt-0.5 ${ui.mutedText}`}
                    >
                      {node.systemPrompt}
                    </p>
                  </div>

                  {/* Node Footer: Token Usage, Est. Cost & Quick Delete */}
                  <div className="pt-1.5 border-t border-slate-700/40 flex items-center justify-between text-[11px] font-mono">
                    <span className={ui.mutedText}>
                      {(live?.tokens ?? metrics.tokens).toLocaleString()} tok
                    </span>
                    <span className="text-amber-400 font-semibold">
                      ${(live?.cost ?? metrics.cost).toFixed(4)}
                    </span>
                    {nodes.length > 1 && (
                      <button
                        type="button"
                        onMouseDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteNode(node.id);
                        }}
                        aria-label={`Delete ${node.title}`}
                        className="text-slate-500 hover:text-rose-400 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </main>

        {/* RIGHT INSPECTOR PANEL: TEST SANDBOX | NODE CONFIG | JSON PAYLOAD */}
        <aside
          className={`${
            mobileView === 'sandbox' || mobileView === 'inspector'
              ? 'flex w-full'
              : 'hidden'
          } ${
            rightCollapsed ? 'lg:hidden' : 'lg:flex lg:w-96 xl:w-[400px]'
          } shrink-0 flex-col border-l overflow-hidden ${ui.panel}`}
        >
          {/* Right Panel Tab Switcher */}
          <div className="p-2 border-b border-slate-800/40 grid grid-cols-3 gap-1 text-xs font-medium">
            {[
              { id: 'sandbox', label: 'Test Sandbox', icon: MessageSquare },
              { id: 'config', label: 'Node Config', icon: Settings },
              { id: 'json', label: 'JSON Payload', icon: Terminal },
            ].map((t) => {
              const Icon = t.icon;
              const active = rightTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setRightTab(t.id)}
                  className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-md transition-colors ${
                    active
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : `${ui.mutedText} ${ui.hoverItem}`
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="truncate">{t.label}</span>
                </button>
              );
            })}
          </div>

          {/* TAB 1: LIVE AGENT TEST SANDBOX */}
          {rightTab === 'sandbox' && (
            <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
              <div className={`p-3 border-b ${ui.subPanel}`}>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-indigo-400 mb-2">
                  One-Click Sample Inputs ({activeTemplate.category})
                </p>
                <div className="space-y-1.5">
                  {activeTemplate.sampleInputs.map((sample, idx) => (
                    <button
                      key={sample.label}
                      type="button"
                      disabled={isRunning}
                      onClick={() => runFullWorkflow(sample.payload)}
                      className={`w-full text-left px-2.5 py-1.5 rounded-md border text-[11px] flex items-center justify-between gap-2 transition-colors disabled:opacity-50 ${ui.panel} ${ui.hoverItem}`}
                    >
                      <span className="truncate font-medium">
                        0{idx + 1}. {sample.label}
                      </span>
                      <ChevronRight className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-3.5 space-y-3 select-text">
                {sandboxMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`rounded-xl p-3 text-xs leading-relaxed border ${
                      msg.role === 'user'
                        ? 'bg-indigo-600 text-white border-indigo-500 ml-6'
                        : `${ui.subPanel} mr-2`
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] opacity-75 mb-1 font-mono">
                      <span>
                        {msg.role === 'user'
                          ? 'INPUT PAYLOAD'
                          : 'FLOWFORGE AGENT'}
                      </span>
                      <span>{msg.timestamp}</span>
                    </div>
                    <div className="whitespace-pre-wrap break-words">
                      {msg.text}
                    </div>
                  </div>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runFullWorkflow(sandboxInput);
                }}
                className="p-3 border-t border-slate-800/40 space-y-2"
              >
                <textarea
                  rows={2}
                  value={sandboxInput}
                  onChange={(e) => setSandboxInput(e.target.value)}
                  placeholder="Enter custom test message or JSON event to trigger visual run..."
                  className={`w-full p-2.5 rounded-lg border text-xs resize-none focus:outline-none focus:border-indigo-500 ${ui.inputBg}`}
                />
                <button
                  type="submit"
                  disabled={isRunning || !sandboxInput.trim()}
                  className="w-full py-2 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>
                    {isRunning
                      ? 'Executing Pipeline...'
                      : 'Send & Execute Live Workflow'}
                  </span>
                </button>
              </form>
            </div>
          )}

          {/* TAB 2: NODE CONFIGURATION INSPECTOR */}
          {rightTab === 'config' && (
            <div className="flex-1 overflow-y-auto p-4 space-y-4 select-text">
              {selectedNode ? (
                <>
                  <div className={`p-3 rounded-lg border ${ui.subPanel}`}>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono uppercase text-indigo-400">
                        Node ID: {selectedNode.id}
                      </span>
                      <span className="text-[10px] font-mono text-emerald-400">
                        {selectedNodeMetrics?.latency}ms • $
                        {selectedNodeMetrics?.cost.toFixed(4)}
                      </span>
                    </div>
                    <p className="text-sm font-semibold mt-1">
                      {selectedNode.title}
                    </p>
                  </div>

                  <div>
                    <label
                      className={`block text-[11px] font-medium mb-1 ${ui.mutedText}`}
                    >
                      Node Display Title
                    </label>
                    <input
                      type="text"
                      value={selectedNode.title}
                      onChange={(e) =>
                        updateSelectedNode({ title: e.target.value })
                      }
                      className={`w-full px-3 py-2 rounded-md border text-xs focus:outline-none focus:border-indigo-500 ${ui.inputBg}`}
                    />
                  </div>

                  <div>
                    <label
                      className={`block text-[11px] font-medium mb-1 ${ui.mutedText}`}
                    >
                      Model / Provider Engine
                    </label>
                    <select
                      value={selectedNode.provider}
                      onChange={(e) =>
                        updateSelectedNode({ provider: e.target.value })
                      }
                      className={`w-full px-3 py-2 rounded-md border text-xs focus:outline-none focus:border-indigo-500 ${ui.inputBg}`}
                    >
                      {MODEL_OPTIONS.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-[11px] mb-1">
                      <span className={ui.mutedText}>
                        Temperature (0.0 – 1.0)
                      </span>
                      <span className="font-mono font-semibold text-indigo-400">
                        {Number(selectedNode.temperature).toFixed(2)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={selectedNode.temperature}
                      onChange={(e) =>
                        updateSelectedNode({
                          temperature: parseFloat(e.target.value),
                        })
                      }
                      className="w-full accent-indigo-500 cursor-pointer"
                    />
                  </div>

                  <div>
                    <label
                      className={`block text-[11px] font-medium mb-1 ${ui.mutedText}`}
                    >
                      Execution Timeout (ms)
                    </label>
                    <input
                      type="number"
                      min={1000}
                      max={60000}
                      step={500}
                      value={selectedNode.timeout}
                      onChange={(e) =>
                        updateSelectedNode({
                          timeout: Number(e.target.value) || 5000,
                        })
                      }
                      className={`w-full px-3 py-2 rounded-md border text-xs font-mono focus:outline-none focus:border-indigo-500 ${ui.inputBg}`}
                    />
                  </div>

                  <div>
                    <label
                      className={`block text-[11px] font-medium mb-1 ${ui.mutedText}`}
                    >
                      System Prompt &amp; Guardrail Instructions
                    </label>
                    <textarea
                      rows={5}
                      value={selectedNode.systemPrompt}
                      onChange={(e) =>
                        updateSelectedNode({ systemPrompt: e.target.value })
                      }
                      className={`w-full p-2.5 rounded-md border text-xs leading-relaxed focus:outline-none focus:border-indigo-500 ${ui.inputBg}`}
                    />
                  </div>
                </>
              ) : (
                <p className={`text-xs ${ui.mutedText}`}>
                  Click any node on the canvas to configure its model,
                  temperature, and prompt.
                </p>
              )}
            </div>
          )}

          {/* TAB 3: JSON PAYLOAD INSPECTOR (INPUT JSON & OUTPUT JSON + COPY) */}
          {rightTab === 'json' && (
            <div className="flex-1 overflow-y-auto p-4 space-y-4 select-text">
              {selectedNode ? (
                <>
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-sky-400">
                        Input JSON ({selectedNode.title})
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const txt = JSON.stringify(
                            selectedNodeLiveStatus?.inputJson || {
                              node_id: selectedNode.id,
                              provider: selectedNodeMetrics?.effectiveModel,
                              temperature: selectedNode.temperature,
                              sample_input: sandboxInput,
                            },
                            null,
                            2
                          );
                          navigator.clipboard?.writeText(txt);
                          setCopiedFlag('in');
                          setTimeout(() => setCopiedFlag(''), 1800);
                        }}
                        className="inline-flex items-center gap-1 text-[11px] text-indigo-400 hover:underline"
                      >
                        {copiedFlag === 'in' ? (
                          <Check className="w-3 h-3" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        <span>
                          {copiedFlag === 'in' ? 'Copied' : 'Copy JSON'}
                        </span>
                      </button>
                    </div>
                    <pre
                      className={`p-3 rounded-lg border text-[11px] font-mono overflow-x-auto leading-relaxed ${ui.subPanel}`}
                    >
                      {JSON.stringify(
                        selectedNodeLiveStatus?.inputJson || {
                          node_id: selectedNode.id,
                          provider: selectedNodeMetrics?.effectiveModel,
                          temperature: selectedNode.temperature,
                          timeout_ms: selectedNode.timeout,
                          sample_input: sandboxInput,
                        },
                        null,
                        2
                      )}
                    </pre>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
                        Output JSON
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const txt = JSON.stringify(
                            selectedNodeLiveStatus?.outputJson || {
                              status: 'READY_TO_RUN',
                              estimated_latency_ms:
                                selectedNodeMetrics?.latency,
                              estimated_tokens: selectedNodeMetrics?.tokens,
                              estimated_cost_usd: selectedNodeMetrics?.cost,
                            },
                            null,
                            2
                          );
                          navigator.clipboard?.writeText(txt);
                          setCopiedFlag('out');
                          setTimeout(() => setCopiedFlag(''), 1800);
                        }}
                        className="inline-flex items-center gap-1 text-[11px] text-indigo-400 hover:underline"
                      >
                        {copiedFlag === 'out' ? (
                          <Check className="w-3 h-3" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        <span>
                          {copiedFlag === 'out' ? 'Copied' : 'Copy JSON'}
                        </span>
                      </button>
                    </div>
                    <pre
                      className={`p-3 rounded-lg border text-[11px] font-mono overflow-x-auto leading-relaxed ${ui.subPanel}`}
                    >
                      {JSON.stringify(
                        selectedNodeLiveStatus?.outputJson || {
                          status: 'READY_TO_RUN',
                          hint: 'Click Run Workflow to capture live node execution telemetry',
                          estimated_latency_ms: selectedNodeMetrics?.latency,
                          estimated_tokens: selectedNodeMetrics?.tokens,
                          estimated_cost_usd: selectedNodeMetrics?.cost,
                        },
                        null,
                        2
                      )}
                    </pre>
                  </div>
                </>
              ) : null}
            </div>
          )}
        </aside>
      </div>

      {/* SHARE / EXPORT WORKFLOW JSON MODAL */}
      {exportModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div
            className={`w-full max-w-2xl rounded-xl border p-5 shadow-2xl flex flex-col max-h-[85vh] ${ui.panel}`}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-700/50">
              <div>
                <h2 className="text-base font-semibold">
                  Export Workflow Blueprint JSON
                </h2>
                <p className={`text-xs ${ui.mutedText}`}>
                  Portable FlowForge DAG schema ready for CI/CD deployment or
                  team sharing
                </p>
              </div>
              <button
                type="button"
                onClick={() => setExportModalOpen(false)}
                className={`p-1.5 rounded-md ${ui.hoverItem}`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <pre
              className={`my-4 p-3.5 rounded-lg border text-xs font-mono overflow-auto flex-1 select-text ${ui.subPanel}`}
            >
              {exportPayloadJson}
            </pre>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(exportPayloadJson);
                  setCopiedFlag('export');
                  setTimeout(() => setCopiedFlag(''), 2000);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium"
              >
                {copiedFlag === 'export' ? (
                  <Check className="w-3.5 h-3.5" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>
                  {copiedFlag === 'export'
                    ? 'Copied Blueprint!'
                    : 'Copy Workflow JSON'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* QUICK GUIDE MODAL */}
      {guideModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div
            className={`w-full max-w-lg rounded-xl border p-5 shadow-2xl space-y-4 ${ui.panel}`}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-700/50">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                <h2 className="text-base font-semibold">
                  FlowForge AI — Quick Guide
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setGuideModalOpen(false)}
                className={`p-1.5 rounded-md ${ui.hoverItem}`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <ul className="space-y-2.5 text-xs leading-relaxed">
              <li>
                <strong className="text-indigo-400">
                  1. Drag &amp; Wire Nodes:
                </strong>{' '}
                Drag any card on the canvas to rearrange; drag from a node’s
                right output port to another node’s left input port to create
                cubic Bezier connections.
              </li>
              <li>
                <strong className="text-sky-400">
                  2. Dynamic Model Routing:
                </strong>{' '}
                Switch between <em>Smart Cost-Optimized</em>,{' '}
                <em>Ultra-Low Latency</em>, and <em>Max Reasoning Quality</em>{' '}
                in the top bar to see models, latencies, and costs adapt live.
              </li>
              <li>
                <strong className="text-emerald-400">
                  3. Live Execution &amp; Sandbox:
                </strong>{' '}
                Click <strong>Run Workflow</strong> or pick any one-click
                sample input in the right-hand <strong>Test Sandbox</strong> to
                watch glowing data pulses traverse the graph.
              </li>
              <li>
                <strong className="text-amber-400">
                  4. Inspect &amp; Configure:
                </strong>{' '}
                Select any node to tune its model, temperature, and system
                prompt in <strong>Node Config</strong>, or inspect live payloads
                in <strong>JSON Payload</strong>.
              </li>
            </ul>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setGuideModalOpen(false)}
                className="px-4 py-2 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium"
              >
                Start Orchestrating
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
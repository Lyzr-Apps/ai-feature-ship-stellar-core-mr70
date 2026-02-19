'use client'

import React, { useState, useCallback, useRef } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { copyToClipboard } from '@/lib/clipboard'
import { cn, generateUUID } from '@/lib/utils'
import { useLyzrAgentEvents } from '@/lib/lyzrAgentEvents'
import AgentActivityPanel from '@/components/AgentActivityPanel'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Switch } from '@/components/ui/switch'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'

import {
  FiChevronUp,
  FiChevronDown,
  FiCopy,
  FiCheck,
  FiDownload,
  FiSend,
  FiFileText,
  FiCpu,
  FiCalendar,
  FiAlertTriangle,
  FiLayers,
  FiTarget,
  FiUsers,
  FiActivity,
  FiGrid,
  FiLink,
  FiList,
  FiShield,
  FiClock,
  FiFlag,
  FiLoader,
  FiZap,
  FiDatabase,
  FiGitBranch,
  FiTrendingUp,
  FiInfo
} from 'react-icons/fi'

// =====================================================
// TYPES
// =====================================================

interface ArchitectureDecision {
  decision?: string
  pattern?: string
  justification?: string
}

interface ComponentItem {
  name?: string
  description?: string
  complexity?: string
}

interface ApiEndpoint {
  method?: string
  path?: string
  purpose?: string
}

interface DataEntity {
  entity?: string
  attributes?: string
  relationships?: string
}

interface IntegrationPoint {
  system?: string
  purpose?: string
  approach?: string
}

interface ImplStep {
  step_number?: number
  title?: string
  description?: string
  dependencies?: string
}

interface Phase {
  phase_name?: string
  duration_weeks?: number
  key_deliverables?: string
  dependencies?: string
}

interface Sprint {
  sprint_number?: number
  duration_weeks?: number
  goals?: string
  deliverables?: string
}

interface Milestone {
  milestone_name?: string
  target_week?: number
  success_criteria?: string
  status?: string
}

interface ResourceAllocation {
  role?: string
  count?: number
  utilization?: string
  responsibilities?: string
}

interface CriticalPathItem {
  task?: string
  duration_weeks?: number
  depends_on?: string
}

interface BufferRec {
  area?: string
  risk_level?: string
  buffer_weeks?: number
  reason?: string
}

interface Risk {
  title?: string
  description?: string
  category?: string
  severity?: string
  likelihood?: string
  impact?: string
  mitigation_strategy?: string
  contingency_plan?: string
  escalation_trigger?: string
}

interface RiskSummary {
  overall_risk_level?: string
  top_risks?: string
  recommendation?: string
}

interface DepItem {
  dependency?: string
  owner?: string
  risk_if_delayed?: string
  mitigation?: string
}

interface PlanData {
  plan_title?: string
  feature_summary?: string
  technical_implementation?: {
    architecture_decisions?: ArchitectureDecision[]
    component_breakdown?: ComponentItem[]
    api_design?: ApiEndpoint[]
    data_model?: DataEntity[]
    integration_points?: IntegrationPoint[]
    implementation_sequence?: ImplStep[]
  }
  timeline_milestones?: {
    phases?: Phase[]
    sprint_breakdown?: Sprint[]
    milestones?: Milestone[]
    resource_allocation?: ResourceAllocation[]
    critical_path?: CriticalPathItem[]
    buffer_recommendations?: BufferRec[]
  }
  risk_management?: {
    risks?: Risk[]
    risk_summary?: RiskSummary
    dependencies?: DepItem[]
  }
}

// =====================================================
// CONSTANTS
// =====================================================

const AGENT_ID = '699738084311691865b2dc10'

const SAMPLE_PLAN: PlanData = {
  plan_title: 'AI-Powered Document Analysis Pipeline',
  feature_summary: 'A comprehensive document processing system that leverages GPT-4 to analyze, classify, and extract structured data from uploaded documents. The system processes PDFs and images, extracts key information, and provides search functionality across processed documents.',
  technical_implementation: {
    architecture_decisions: [
      { decision: 'Microservices architecture for document pipeline', pattern: 'Event-driven pipeline with message queues', justification: 'Enables independent scaling of OCR, classification, and extraction services' },
      { decision: 'Vector database for document search', pattern: 'Embedding-based similarity search', justification: 'Provides semantic search capabilities beyond keyword matching' },
      { decision: 'Async processing with job queue', pattern: 'Worker pool with priority queue', justification: 'Handles variable document sizes without blocking the main API' }
    ],
    component_breakdown: [
      { name: 'Document Upload Service', description: 'Handles file upload, validation, and storage in S3-compatible storage', complexity: 'Medium' },
      { name: 'OCR Engine', description: 'Extracts text from images and scanned PDFs using Tesseract/Cloud Vision', complexity: 'High' },
      { name: 'Classification Model', description: 'ML model that categorizes documents by type (invoice, contract, report)', complexity: 'High' },
      { name: 'Data Extraction Service', description: 'GPT-4 powered extraction of structured fields from document text', complexity: 'Medium' },
      { name: 'Search Index Service', description: 'Manages vector embeddings and provides search API', complexity: 'Medium' },
      { name: 'Frontend Dashboard', description: 'React-based UI for upload, viewing results, and search', complexity: 'Low' }
    ],
    api_design: [
      { method: 'POST', path: '/api/documents/upload', purpose: 'Upload and queue a document for processing' },
      { method: 'GET', path: '/api/documents/:id', purpose: 'Retrieve document details and extraction results' },
      { method: 'POST', path: '/api/documents/search', purpose: 'Semantic search across all processed documents' },
      { method: 'GET', path: '/api/documents/:id/status', purpose: 'Check processing status of a document' },
      { method: 'DELETE', path: '/api/documents/:id', purpose: 'Remove document and all associated data' }
    ],
    data_model: [
      { entity: 'Document', attributes: 'id, filename, file_url, file_type, status, uploaded_at, processed_at', relationships: 'Has many ExtractionResults, Has one Classification' },
      { entity: 'ExtractionResult', attributes: 'id, document_id, field_name, field_value, confidence_score', relationships: 'Belongs to Document' },
      { entity: 'Classification', attributes: 'id, document_id, category, sub_category, confidence', relationships: 'Belongs to Document' },
      { entity: 'SearchEmbedding', attributes: 'id, document_id, chunk_text, embedding_vector, chunk_index', relationships: 'Belongs to Document' }
    ],
    integration_points: [
      { system: 'AWS S3', purpose: 'Document file storage', approach: 'SDK-based upload with pre-signed URLs for retrieval' },
      { system: 'OpenAI GPT-4', purpose: 'Document analysis and data extraction', approach: 'API calls with structured output schema using function calling' },
      { system: 'Pinecone', purpose: 'Vector search index', approach: 'Serverless index with metadata filtering' }
    ],
    implementation_sequence: [
      { step_number: 1, title: 'Core API and Storage', description: 'Set up the base API framework, document model, and S3 integration', dependencies: 'None' },
      { step_number: 2, title: 'OCR Pipeline', description: 'Implement text extraction from PDFs and images', dependencies: 'Step 1: Core API' },
      { step_number: 3, title: 'Classification Model', description: 'Train and integrate the document classification model', dependencies: 'Step 2: OCR Pipeline' },
      { step_number: 4, title: 'GPT-4 Extraction', description: 'Build extraction prompts and structured output parsing', dependencies: 'Step 2: OCR Pipeline' },
      { step_number: 5, title: 'Vector Search', description: 'Set up Pinecone, generate embeddings, build search API', dependencies: 'Step 2: OCR Pipeline' },
      { step_number: 6, title: 'Frontend Dashboard', description: 'Build the upload, results, and search UI', dependencies: 'Steps 1-5' }
    ]
  },
  timeline_milestones: {
    phases: [
      { phase_name: 'Foundation', duration_weeks: 3, key_deliverables: 'API scaffold, database schema, S3 integration, CI/CD pipeline', dependencies: 'Cloud infrastructure provisioning' },
      { phase_name: 'Core Processing', duration_weeks: 4, key_deliverables: 'OCR engine, classification model, extraction service', dependencies: 'Foundation phase complete' },
      { phase_name: 'Search & UI', duration_weeks: 3, key_deliverables: 'Vector search, dashboard UI, integration testing', dependencies: 'Core processing services available' },
      { phase_name: 'Polish & Launch', duration_weeks: 2, key_deliverables: 'Performance optimization, security audit, documentation, deployment', dependencies: 'All features functional' }
    ],
    sprint_breakdown: [
      { sprint_number: 1, duration_weeks: 2, goals: 'Project setup, API framework, document model, S3 upload', deliverables: 'Working upload endpoint, database migrations' },
      { sprint_number: 2, duration_weeks: 2, goals: 'OCR integration, text extraction pipeline, queue setup', deliverables: 'Documents processed and text extracted' },
      { sprint_number: 3, duration_weeks: 2, goals: 'Classification model training, GPT-4 extraction prompts', deliverables: 'Automated classification and field extraction' },
      { sprint_number: 4, duration_weeks: 2, goals: 'Vector embeddings, search API, search UI', deliverables: 'Semantic search across documents' },
      { sprint_number: 5, duration_weeks: 2, goals: 'Dashboard UI, status tracking, result views', deliverables: 'Complete frontend with all features' },
      { sprint_number: 6, duration_weeks: 2, goals: 'Testing, security hardening, performance tuning, launch', deliverables: 'Production-ready system' }
    ],
    milestones: [
      { milestone_name: 'API MVP', target_week: 3, success_criteria: 'Documents can be uploaded and stored with metadata', status: 'Planned' },
      { milestone_name: 'Processing Pipeline', target_week: 6, success_criteria: 'Documents are automatically OCRed, classified, and extracted', status: 'Planned' },
      { milestone_name: 'Search Launch', target_week: 9, success_criteria: 'Users can search across all processed documents', status: 'Planned' },
      { milestone_name: 'Production Release', target_week: 12, success_criteria: 'System passes security audit and handles 1000+ documents', status: 'Planned' }
    ],
    resource_allocation: [
      { role: 'Backend Engineer', count: 2, utilization: '100%', responsibilities: 'API development, OCR integration, extraction service' },
      { role: 'ML Engineer', count: 1, utilization: '80%', responsibilities: 'Classification model, embedding generation, vector search' },
      { role: 'Frontend Engineer', count: 1, utilization: '60%', responsibilities: 'Dashboard UI, search interface, result views' }
    ],
    critical_path: [
      { task: 'Core API and S3 setup', duration_weeks: 2, depends_on: 'None' },
      { task: 'OCR pipeline implementation', duration_weeks: 2, depends_on: 'Core API' },
      { task: 'GPT-4 extraction integration', duration_weeks: 2, depends_on: 'OCR pipeline' },
      { task: 'Integration testing', duration_weeks: 1, depends_on: 'All services' },
      { task: 'Security audit and launch', duration_weeks: 1, depends_on: 'Integration testing' }
    ],
    buffer_recommendations: [
      { area: 'OCR accuracy tuning', risk_level: 'High', buffer_weeks: 1, reason: 'OCR quality varies significantly by document type and scan quality' },
      { area: 'GPT-4 prompt engineering', risk_level: 'Medium', buffer_weeks: 1, reason: 'Extraction accuracy requires iterative prompt refinement' },
      { area: 'Infrastructure scaling', risk_level: 'Low', buffer_weeks: 0.5, reason: 'May need to tune queue workers and database indices under load' }
    ]
  },
  risk_management: {
    risks: [
      { title: 'OCR Quality Variance', description: 'Scanned documents with poor quality may produce unreliable text extraction', category: 'Technical', severity: 'High', likelihood: 'Medium', impact: 'High', mitigation_strategy: 'Implement multi-engine OCR with quality scoring and fallback', contingency_plan: 'Manual review queue for low-confidence extractions', escalation_trigger: 'Extraction accuracy drops below 85% on test set' },
      { title: 'GPT-4 API Rate Limits', description: 'High document volume may exceed OpenAI rate limits during peak processing', category: 'Integration', severity: 'Medium', likelihood: 'Medium', impact: 'Medium', mitigation_strategy: 'Implement request queuing with exponential backoff and batch processing', contingency_plan: 'Fall back to GPT-3.5 for classification, queue extraction for off-peak', escalation_trigger: 'More than 10% of requests rate-limited in a 1-hour window' },
      { title: 'Data Privacy Compliance', description: 'Documents may contain PII requiring special handling under GDPR/CCPA', category: 'Compliance', severity: 'High', likelihood: 'High', impact: 'High', mitigation_strategy: 'Implement PII detection before storage, encrypt all data at rest and in transit', contingency_plan: 'Engage external compliance auditor, implement data anonymization pipeline', escalation_trigger: 'Any PII detected in vector embeddings or search results' },
      { title: 'Vector Search Latency', description: 'Search response times may degrade as the document corpus grows', category: 'Performance', severity: 'Low', likelihood: 'Low', impact: 'Medium', mitigation_strategy: 'Use Pinecone serverless with automatic scaling, implement caching layer', contingency_plan: 'Partition index by document category, implement pagination', escalation_trigger: 'P95 search latency exceeds 500ms' }
    ],
    risk_summary: {
      overall_risk_level: 'Medium',
      top_risks: 'OCR quality variance and data privacy compliance are the primary concerns that could impact timeline and functionality',
      recommendation: 'Prioritize OCR quality testing in Sprint 2 and engage a compliance consultant before Sprint 3 to ensure PII handling meets requirements'
    },
    dependencies: [
      { dependency: 'OpenAI API access', owner: 'Engineering Lead', risk_if_delayed: 'Blocks extraction service development entirely', mitigation: 'Pre-register for higher rate limits, have Azure OpenAI as backup' },
      { dependency: 'Cloud infrastructure', owner: 'DevOps', risk_if_delayed: 'Delays all development requiring cloud services', mitigation: 'Use local development environment with Docker, provision cloud early' },
      { dependency: 'Training data for classification', owner: 'Product Manager', risk_if_delayed: 'Cannot train classification model without labeled examples', mitigation: 'Start labeling effort immediately, use synthetic data for initial training' }
    ]
  }
}

// =====================================================
// MARKDOWN RENDERER
// =====================================================

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## '))
          return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# '))
          return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* '))
          return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line))
          return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

// =====================================================
// BADGE COMPONENTS
// =====================================================

function SeverityBadge({ severity }: { severity?: string }) {
  const s = (severity ?? '').toLowerCase()
  if (s === 'high') return <Badge className="bg-red-100 text-red-700 border-red-200 hover:bg-red-100">{severity}</Badge>
  if (s === 'medium') return <Badge className="bg-amber-100 text-amber-700 border-amber-200 hover:bg-amber-100">{severity}</Badge>
  if (s === 'low') return <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 hover:bg-emerald-100">{severity}</Badge>
  return <Badge variant="secondary">{severity ?? 'Unknown'}</Badge>
}

function ComplexityBadge({ complexity }: { complexity?: string }) {
  const c = (complexity ?? '').toLowerCase()
  if (c === 'high') return <Badge className="bg-purple-100 text-purple-700 border-purple-200 hover:bg-purple-100">{complexity}</Badge>
  if (c === 'medium') return <Badge className="bg-blue-100 text-blue-700 border-blue-200 hover:bg-blue-100">{complexity}</Badge>
  if (c === 'low') return <Badge className="bg-teal-100 text-teal-700 border-teal-200 hover:bg-teal-100">{complexity}</Badge>
  return <Badge variant="secondary">{complexity ?? 'N/A'}</Badge>
}

function MethodBadge({ method }: { method?: string }) {
  const m = (method ?? '').toUpperCase()
  const colorMap: Record<string, string> = {
    GET: 'bg-emerald-100 text-emerald-700 border-emerald-200 hover:bg-emerald-100',
    POST: 'bg-blue-100 text-blue-700 border-blue-200 hover:bg-blue-100',
    PUT: 'bg-amber-100 text-amber-700 border-amber-200 hover:bg-amber-100',
    PATCH: 'bg-orange-100 text-orange-700 border-orange-200 hover:bg-orange-100',
    DELETE: 'bg-red-100 text-red-700 border-red-200 hover:bg-red-100',
  }
  return <Badge className={cn('font-mono text-xs', colorMap[m] ?? 'bg-gray-100 text-gray-700 border-gray-200 hover:bg-gray-100')}>{m || 'N/A'}</Badge>
}

function StatusBadge({ status }: { status?: string }) {
  const s = (status ?? '').toLowerCase()
  if (s === 'completed' || s === 'done') return <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 hover:bg-emerald-100">{status}</Badge>
  if (s === 'in progress' || s === 'active') return <Badge className="bg-blue-100 text-blue-700 border-blue-200 hover:bg-blue-100">{status}</Badge>
  return <Badge variant="outline" className="text-[#64748b]">{status ?? 'Planned'}</Badge>
}

// =====================================================
// SUB-SECTION HEADER
// =====================================================

function SubSectionHeader({ icon, title, count }: { icon: React.ReactNode; title: string; count?: number }) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <span className="text-[#64748b]">{icon}</span>
      <h4 className="font-semibold text-sm text-[#0f172a]">{title}</h4>
      {(count ?? 0) > 0 && <Badge variant="secondary" className="text-xs">{count}</Badge>}
    </div>
  )
}

// =====================================================
// EMPTY & LOADING STATES
// =====================================================

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-center px-8">
      <div className="w-20 h-20 rounded-2xl bg-[#f1f5f9] flex items-center justify-center mb-6">
        <FiFileText className="w-8 h-8 text-[#64748b]" />
      </div>
      <h3 className="text-lg font-semibold text-[#0f172a] mb-2">No execution plan yet</h3>
      <p className="text-sm text-[#64748b] max-w-sm leading-relaxed">
        Fill in your feature brief on the left and click &quot;Generate Execution Plan&quot; to get a comprehensive technical plan, timeline, and risk assessment.
      </p>
    </div>
  )
}

function LoadingSkeleton() {
  return (
    <div className="space-y-4 p-2">
      {[1, 2, 3].map((i) => (
        <Card key={i} className="backdrop-blur-md bg-white/75 border border-white/[0.18] shadow-md">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-3">
              <Skeleton className="h-9 w-9 rounded-xl" />
              <div className="space-y-1.5">
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-3 w-64" />
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-5/6" />
            <div className="grid grid-cols-3 gap-3 mt-4">
              <Skeleton className="h-20 rounded-lg" />
              <Skeleton className="h-20 rounded-lg" />
              <Skeleton className="h-20 rounded-lg" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

// =====================================================
// SECTION RENDERERS
// =====================================================

function TechnicalSection({ data }: { data: PlanData['technical_implementation'] }) {
  if (!data) return <p className="text-sm text-[#64748b] p-4">No technical implementation data available.</p>

  const archDecisions = Array.isArray(data.architecture_decisions) ? data.architecture_decisions : []
  const components = Array.isArray(data.component_breakdown) ? data.component_breakdown : []
  const apis = Array.isArray(data.api_design) ? data.api_design : []
  const entities = Array.isArray(data.data_model) ? data.data_model : []
  const integrations = Array.isArray(data.integration_points) ? data.integration_points : []
  const steps = Array.isArray(data.implementation_sequence) ? data.implementation_sequence : []

  return (
    <div className="space-y-6 p-4 pt-5">
      {archDecisions.length > 0 && (
        <div>
          <SubSectionHeader icon={<FiLayers className="w-4 h-4" />} title="Architecture Decisions" count={archDecisions.length} />
          <div className="space-y-3">
            {archDecisions.map((item, idx) => (
              <div key={idx} className="rounded-xl bg-[#f8fafc] border border-[#e2e8f0] p-4">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <h5 className="font-medium text-sm text-[#0f172a]">{item.decision ?? 'Untitled Decision'}</h5>
                  {item.pattern && <Badge variant="outline" className="text-xs shrink-0">{item.pattern}</Badge>}
                </div>
                {item.justification && <p className="text-xs text-[#64748b] leading-relaxed">{item.justification}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {components.length > 0 && (
        <div>
          <SubSectionHeader icon={<FiGrid className="w-4 h-4" />} title="Component Breakdown" count={components.length} />
          <div className="overflow-x-auto rounded-xl border border-[#e2e8f0]">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#f1f5f9] border-b border-[#e2e8f0]">
                  <th className="text-left p-3 font-medium text-[#0f172a]">Component</th>
                  <th className="text-left p-3 font-medium text-[#0f172a]">Description</th>
                  <th className="text-left p-3 font-medium text-[#0f172a]">Complexity</th>
                </tr>
              </thead>
              <tbody>
                {components.map((c, idx) => (
                  <tr key={idx} className="border-b border-[#e2e8f0] last:border-b-0">
                    <td className="p-3 font-medium text-[#0f172a] whitespace-nowrap">{c.name ?? ''}</td>
                    <td className="p-3 text-[#64748b]">{c.description ?? ''}</td>
                    <td className="p-3"><ComplexityBadge complexity={c.complexity} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {apis.length > 0 && (
        <div>
          <SubSectionHeader icon={<FiZap className="w-4 h-4" />} title="API Design" count={apis.length} />
          <div className="overflow-x-auto rounded-xl border border-[#e2e8f0]">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#f1f5f9] border-b border-[#e2e8f0]">
                  <th className="text-left p-3 font-medium text-[#0f172a]">Method</th>
                  <th className="text-left p-3 font-medium text-[#0f172a]">Path</th>
                  <th className="text-left p-3 font-medium text-[#0f172a]">Purpose</th>
                </tr>
              </thead>
              <tbody>
                {apis.map((api, idx) => (
                  <tr key={idx} className="border-b border-[#e2e8f0] last:border-b-0">
                    <td className="p-3"><MethodBadge method={api.method} /></td>
                    <td className="p-3 font-mono text-xs text-[#0f172a]">{api.path ?? ''}</td>
                    <td className="p-3 text-[#64748b]">{api.purpose ?? ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {entities.length > 0 && (
        <div>
          <SubSectionHeader icon={<FiDatabase className="w-4 h-4" />} title="Data Model" count={entities.length} />
          <div className="overflow-x-auto rounded-xl border border-[#e2e8f0]">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#f1f5f9] border-b border-[#e2e8f0]">
                  <th className="text-left p-3 font-medium text-[#0f172a]">Entity</th>
                  <th className="text-left p-3 font-medium text-[#0f172a]">Attributes</th>
                  <th className="text-left p-3 font-medium text-[#0f172a]">Relationships</th>
                </tr>
              </thead>
              <tbody>
                {entities.map((ent, idx) => (
                  <tr key={idx} className="border-b border-[#e2e8f0] last:border-b-0">
                    <td className="p-3 font-medium text-[#0f172a] whitespace-nowrap">{ent.entity ?? ''}</td>
                    <td className="p-3 text-[#64748b] text-xs">{ent.attributes ?? ''}</td>
                    <td className="p-3 text-[#64748b] text-xs">{ent.relationships ?? ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {integrations.length > 0 && (
        <div>
          <SubSectionHeader icon={<FiLink className="w-4 h-4" />} title="Integration Points" count={integrations.length} />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {integrations.map((intg, idx) => (
              <div key={idx} className="rounded-xl bg-[#f8fafc] border border-[#e2e8f0] p-4">
                <h5 className="font-medium text-sm text-[#0f172a] mb-1">{intg.system ?? 'System'}</h5>
                <p className="text-xs text-[#64748b] mb-2">{intg.purpose ?? ''}</p>
                {intg.approach && (
                  <p className="text-xs text-[#64748b] bg-white/60 rounded-lg p-2 border border-[#e2e8f0]">
                    <span className="font-medium text-[#0f172a]">Approach:</span> {intg.approach}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {steps.length > 0 && (
        <div>
          <SubSectionHeader icon={<FiList className="w-4 h-4" />} title="Implementation Sequence" count={steps.length} />
          <div className="space-y-3">
            {steps.map((step, idx) => (
              <div key={idx} className="flex gap-4 items-start">
                <div className="w-8 h-8 rounded-full bg-[#0f172a] text-white flex items-center justify-center text-xs font-semibold shrink-0 mt-0.5">
                  {step.step_number ?? idx + 1}
                </div>
                <div className="flex-1 rounded-xl bg-[#f8fafc] border border-[#e2e8f0] p-4">
                  <h5 className="font-medium text-sm text-[#0f172a] mb-1">{step.title ?? 'Step'}</h5>
                  <p className="text-xs text-[#64748b] mb-2">{step.description ?? ''}</p>
                  {step.dependencies && (
                    <div className="flex items-center gap-1.5 text-xs text-[#64748b]">
                      <FiGitBranch className="w-3 h-3" />
                      <span>Depends on: {step.dependencies}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function TimelineSection({ data }: { data: PlanData['timeline_milestones'] }) {
  if (!data) return <p className="text-sm text-[#64748b] p-4">No timeline data available.</p>

  const phases = Array.isArray(data.phases) ? data.phases : []
  const sprints = Array.isArray(data.sprint_breakdown) ? data.sprint_breakdown : []
  const milestones = Array.isArray(data.milestones) ? data.milestones : []
  const resources = Array.isArray(data.resource_allocation) ? data.resource_allocation : []
  const criticalPath = Array.isArray(data.critical_path) ? data.critical_path : []
  const buffers = Array.isArray(data.buffer_recommendations) ? data.buffer_recommendations : []

  return (
    <div className="space-y-6 p-4 pt-5">
      {phases.length > 0 && (
        <div>
          <SubSectionHeader icon={<FiFlag className="w-4 h-4" />} title="Project Phases" count={phases.length} />
          <div className="overflow-x-auto rounded-xl border border-[#e2e8f0]">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#f1f5f9] border-b border-[#e2e8f0]">
                  <th className="text-left p-3 font-medium text-[#0f172a]">Phase</th>
                  <th className="text-left p-3 font-medium text-[#0f172a]">Duration</th>
                  <th className="text-left p-3 font-medium text-[#0f172a]">Key Deliverables</th>
                  <th className="text-left p-3 font-medium text-[#0f172a]">Dependencies</th>
                </tr>
              </thead>
              <tbody>
                {phases.map((phase, idx) => (
                  <tr key={idx} className="border-b border-[#e2e8f0] last:border-b-0">
                    <td className="p-3 font-medium text-[#0f172a] whitespace-nowrap">{phase.phase_name ?? ''}</td>
                    <td className="p-3"><Badge variant="outline" className="text-xs">{phase.duration_weeks ?? 0} weeks</Badge></td>
                    <td className="p-3 text-[#64748b] text-xs">{phase.key_deliverables ?? ''}</td>
                    <td className="p-3 text-[#64748b] text-xs">{phase.dependencies ?? 'None'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {sprints.length > 0 && (
        <div>
          <SubSectionHeader icon={<FiTrendingUp className="w-4 h-4" />} title="Sprint Breakdown" count={sprints.length} />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {sprints.map((sprint, idx) => (
              <div key={idx} className="rounded-xl bg-[#f8fafc] border border-[#e2e8f0] p-4">
                <div className="flex items-center justify-between mb-2">
                  <h5 className="font-medium text-sm text-[#0f172a]">Sprint {sprint.sprint_number ?? idx + 1}</h5>
                  <Badge variant="outline" className="text-xs">{sprint.duration_weeks ?? 0} weeks</Badge>
                </div>
                <p className="text-xs text-[#64748b] mb-2"><span className="font-medium text-[#0f172a]">Goals:</span> {sprint.goals ?? ''}</p>
                <p className="text-xs text-[#64748b]"><span className="font-medium text-[#0f172a]">Deliverables:</span> {sprint.deliverables ?? ''}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {milestones.length > 0 && (
        <div>
          <SubSectionHeader icon={<FiTarget className="w-4 h-4" />} title="Milestones" count={milestones.length} />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {milestones.map((ms, idx) => (
              <div key={idx} className="rounded-xl bg-[#f8fafc] border border-[#e2e8f0] p-4">
                <div className="flex items-center justify-between mb-2">
                  <h5 className="font-medium text-sm text-[#0f172a]">{ms.milestone_name ?? 'Milestone'}</h5>
                  <Badge className="bg-[hsl(197,37%,24%)] text-white hover:bg-[hsl(197,37%,24%)] text-xs">Week {ms.target_week ?? '?'}</Badge>
                </div>
                <p className="text-xs text-[#64748b] mb-2">{ms.success_criteria ?? ''}</p>
                <StatusBadge status={ms.status} />
              </div>
            ))}
          </div>
        </div>
      )}

      {resources.length > 0 && (
        <div>
          <SubSectionHeader icon={<FiUsers className="w-4 h-4" />} title="Resource Allocation" count={resources.length} />
          <div className="overflow-x-auto rounded-xl border border-[#e2e8f0]">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#f1f5f9] border-b border-[#e2e8f0]">
                  <th className="text-left p-3 font-medium text-[#0f172a]">Role</th>
                  <th className="text-left p-3 font-medium text-[#0f172a]">Count</th>
                  <th className="text-left p-3 font-medium text-[#0f172a]">Utilization</th>
                  <th className="text-left p-3 font-medium text-[#0f172a]">Responsibilities</th>
                </tr>
              </thead>
              <tbody>
                {resources.map((res, idx) => (
                  <tr key={idx} className="border-b border-[#e2e8f0] last:border-b-0">
                    <td className="p-3 font-medium text-[#0f172a] whitespace-nowrap">{res.role ?? ''}</td>
                    <td className="p-3 text-center"><Badge variant="secondary" className="text-xs">{res.count ?? 0}</Badge></td>
                    <td className="p-3 text-[#64748b]">{res.utilization ?? ''}</td>
                    <td className="p-3 text-[#64748b] text-xs">{res.responsibilities ?? ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {criticalPath.length > 0 && (
        <div>
          <SubSectionHeader icon={<FiActivity className="w-4 h-4" />} title="Critical Path" count={criticalPath.length} />
          <div className="space-y-2">
            {criticalPath.map((cp, idx) => (
              <div key={idx} className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-[hsl(12,76%,61%)] text-white flex items-center justify-center text-xs font-semibold shrink-0">
                  {idx + 1}
                </div>
                <div className="flex-1 flex items-center justify-between rounded-xl bg-[#f8fafc] border border-[#e2e8f0] p-3">
                  <div>
                    <span className="text-sm font-medium text-[#0f172a]">{cp.task ?? ''}</span>
                    {cp.depends_on && <span className="text-xs text-[#64748b] ml-3">Depends on: {cp.depends_on}</span>}
                  </div>
                  <Badge variant="outline" className="text-xs shrink-0 ml-2">{cp.duration_weeks ?? 0}w</Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {buffers.length > 0 && (
        <div>
          <SubSectionHeader icon={<FiClock className="w-4 h-4" />} title="Buffer Recommendations" count={buffers.length} />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {buffers.map((buf, idx) => (
              <div key={idx} className="rounded-xl bg-[#f8fafc] border border-[#e2e8f0] p-4">
                <div className="flex items-center justify-between mb-2">
                  <h5 className="font-medium text-sm text-[#0f172a]">{buf.area ?? 'Area'}</h5>
                  <div className="flex items-center gap-2">
                    <SeverityBadge severity={buf.risk_level} />
                    <Badge variant="outline" className="text-xs">+{buf.buffer_weeks ?? 0}w</Badge>
                  </div>
                </div>
                <p className="text-xs text-[#64748b]">{buf.reason ?? ''}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function RiskSection({ data }: { data: PlanData['risk_management'] }) {
  if (!data) return <p className="text-sm text-[#64748b] p-4">No risk management data available.</p>

  const risks = Array.isArray(data.risks) ? data.risks : []
  const summary = data.risk_summary
  const deps = Array.isArray(data.dependencies) ? data.dependencies : []

  return (
    <div className="space-y-6 p-4 pt-5">
      {summary && (
        <div className="rounded-xl bg-[#f8fafc] border border-[#e2e8f0] p-5">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-semibold text-sm text-[#0f172a]">Risk Summary</h4>
            <SeverityBadge severity={summary.overall_risk_level} />
          </div>
          {summary.top_risks && (
            <div className="mb-3">
              <p className="text-xs font-medium text-[#0f172a] mb-1">Top Risks</p>
              <p className="text-xs text-[#64748b] leading-relaxed">{summary.top_risks}</p>
            </div>
          )}
          {summary.recommendation && (
            <div>
              <p className="text-xs font-medium text-[#0f172a] mb-1">Recommendation</p>
              <p className="text-xs text-[#64748b] leading-relaxed">{summary.recommendation}</p>
            </div>
          )}
        </div>
      )}

      {risks.length > 0 && (
        <div>
          <SubSectionHeader icon={<FiAlertTriangle className="w-4 h-4" />} title="Identified Risks" count={risks.length} />
          <div className="space-y-3">
            {risks.map((risk, idx) => (
              <div key={idx} className="rounded-xl bg-[#f8fafc] border border-[#e2e8f0] p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h5 className="font-medium text-sm text-[#0f172a] mb-1">{risk.title ?? 'Untitled Risk'}</h5>
                    <p className="text-xs text-[#64748b] leading-relaxed">{risk.description ?? ''}</p>
                  </div>
                  <div className="flex items-center gap-2 ml-3 shrink-0">
                    <SeverityBadge severity={risk.severity} />
                    {risk.category && <Badge variant="outline" className="text-xs">{risk.category}</Badge>}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 mb-3">
                  <div className="text-xs">
                    <span className="text-[#64748b]">Likelihood: </span>
                    <span className="font-medium text-[#0f172a]">{risk.likelihood ?? 'N/A'}</span>
                  </div>
                  <div className="text-xs">
                    <span className="text-[#64748b]">Impact: </span>
                    <span className="font-medium text-[#0f172a]">{risk.impact ?? 'N/A'}</span>
                  </div>
                </div>
                <Separator className="my-3" />
                <div className="space-y-2">
                  {risk.mitigation_strategy && (
                    <div className="text-xs">
                      <span className="font-medium text-[#0f172a]">Mitigation: </span>
                      <span className="text-[#64748b]">{risk.mitigation_strategy}</span>
                    </div>
                  )}
                  {risk.contingency_plan && (
                    <div className="text-xs">
                      <span className="font-medium text-[#0f172a]">Contingency: </span>
                      <span className="text-[#64748b]">{risk.contingency_plan}</span>
                    </div>
                  )}
                  {risk.escalation_trigger && (
                    <div className="text-xs">
                      <span className="font-medium text-[#0f172a]">Escalation Trigger: </span>
                      <span className="text-[#64748b]">{risk.escalation_trigger}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {deps.length > 0 && (
        <div>
          <SubSectionHeader icon={<FiGitBranch className="w-4 h-4" />} title="Dependencies" count={deps.length} />
          <div className="overflow-x-auto rounded-xl border border-[#e2e8f0]">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#f1f5f9] border-b border-[#e2e8f0]">
                  <th className="text-left p-3 font-medium text-[#0f172a]">Dependency</th>
                  <th className="text-left p-3 font-medium text-[#0f172a]">Owner</th>
                  <th className="text-left p-3 font-medium text-[#0f172a]">Risk if Delayed</th>
                  <th className="text-left p-3 font-medium text-[#0f172a]">Mitigation</th>
                </tr>
              </thead>
              <tbody>
                {deps.map((dep, idx) => (
                  <tr key={idx} className="border-b border-[#e2e8f0] last:border-b-0">
                    <td className="p-3 font-medium text-[#0f172a]">{dep.dependency ?? ''}</td>
                    <td className="p-3 text-[#64748b]">{dep.owner ?? ''}</td>
                    <td className="p-3 text-[#64748b] text-xs">{dep.risk_if_delayed ?? ''}</td>
                    <td className="p-3 text-[#64748b] text-xs">{dep.mitigation ?? ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

// =====================================================
// ERROR BOUNDARY
// =====================================================

class PageErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-white text-[#0f172a]">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-[#64748b] mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-[#0f172a] text-white rounded-xl text-sm hover:opacity-90 transition-opacity"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// =====================================================
// MAIN PAGE
// =====================================================

export default function Page() {
  const [formData, setFormData] = useState({
    featureName: '',
    description: '',
    techStack: '',
    teamSize: 4,
    targetDeadline: '',
    additionalContext: ''
  })

  const [planData, setPlanData] = useState<PlanData | null>(null)
  const [loading, setLoading] = useState(false)
  const [refining, setRefining] = useState(false)
  const [refinementInput, setRefinementInput] = useState('')
  const [sessionId] = useState(() => generateUUID())
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [showSampleData, setShowSampleData] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  const [expandedSections, setExpandedSections] = useState({
    technical: true,
    timeline: true,
    risk: true
  })

  const agentActivity = useLyzrAgentEvents(sessionId)
  const outputRef = useRef<HTMLDivElement>(null)

  const displayPlan = showSampleData && !planData ? SAMPLE_PLAN : planData

  const parsePlanData = useCallback((result: any): PlanData | null => {
    if (!result?.success || !result?.response?.result) return null

    let raw = result.response.result
    if (typeof raw === 'string') {
      try { raw = JSON.parse(raw) } catch { return null }
    }

    if (raw?.plan_title) return raw as PlanData
    if (raw?.result && typeof raw.result === 'object' && raw.result?.plan_title) return raw.result as PlanData
    if (raw?.response?.result && typeof raw.response.result === 'object') return raw.response.result as PlanData

    if (typeof raw === 'object' && (raw?.technical_implementation || raw?.timeline_milestones || raw?.risk_management)) {
      return raw as PlanData
    }

    return raw as PlanData
  }, [])

  const handleGenerate = useCallback(async () => {
    if (!formData.featureName.trim() || !formData.description.trim()) {
      setError('Please provide at least a feature name and description.')
      return
    }

    setError(null)
    setLoading(true)
    setActiveAgentId(AGENT_ID)
    agentActivity.setProcessing(true)

    const parts = [
      `Feature Name: ${formData.featureName}`,
      `Feature Description: ${formData.description}`,
    ]
    if (formData.techStack.trim()) parts.push(`Technical Stack/Constraints: ${formData.techStack}`)
    parts.push(`Team Size: ${formData.teamSize}`)
    if (formData.targetDeadline) parts.push(`Target Deadline: ${formData.targetDeadline}`)
    if (formData.additionalContext.trim()) parts.push(`Additional Context: ${formData.additionalContext}`)
    parts.push('', 'Please generate a comprehensive execution plan for this feature.')

    const message = parts.join('\n')

    try {
      const result = await callAIAgent(message, AGENT_ID, { session_id: sessionId })
      const parsed = parsePlanData(result)
      if (parsed) {
        setPlanData(parsed)
        setShowSampleData(false)
      } else {
        setError('Failed to parse the execution plan response. Please try again.')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.')
    } finally {
      setLoading(false)
      setActiveAgentId(null)
      agentActivity.setProcessing(false)
    }
  }, [formData, sessionId, parsePlanData, agentActivity])

  const handleRefine = useCallback(async () => {
    if (!refinementInput.trim()) return

    setRefining(true)
    setError(null)
    setActiveAgentId(AGENT_ID)
    agentActivity.setProcessing(true)

    const message = `Based on the previously generated execution plan, please apply this refinement: ${refinementInput}`

    try {
      const result = await callAIAgent(message, AGENT_ID, { session_id: sessionId })
      const parsed = parsePlanData(result)
      if (parsed) {
        setPlanData(parsed)
        setRefinementInput('')
      } else {
        setError('Failed to parse the refined plan. The original plan is still shown.')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred during refinement.')
    } finally {
      setRefining(false)
      setActiveAgentId(null)
      agentActivity.setProcessing(false)
    }
  }, [refinementInput, sessionId, parsePlanData, agentActivity])

  const handleCopy = useCallback(async () => {
    if (!displayPlan) return
    const text = JSON.stringify(displayPlan, null, 2)
    const success = await copyToClipboard(text)
    if (success) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }, [displayPlan])

  const exportMarkdown = useCallback(() => {
    if (!displayPlan) return

    let md = `# ${displayPlan.plan_title ?? 'Execution Plan'}\n\n`
    md += `## Summary\n${displayPlan.feature_summary ?? ''}\n\n`

    const tech = displayPlan.technical_implementation
    if (tech) {
      md += `## Technical Implementation\n\n`
      const archDecisions = Array.isArray(tech.architecture_decisions) ? tech.architecture_decisions : []
      if (archDecisions.length > 0) {
        md += `### Architecture Decisions\n`
        archDecisions.forEach(d => { md += `- **${d.decision ?? ''}** (${d.pattern ?? ''}): ${d.justification ?? ''}\n` })
        md += '\n'
      }
      const comps = Array.isArray(tech.component_breakdown) ? tech.component_breakdown : []
      if (comps.length > 0) {
        md += `### Component Breakdown\n| Component | Description | Complexity |\n|---|---|---|\n`
        comps.forEach(c => { md += `| ${c.name ?? ''} | ${c.description ?? ''} | ${c.complexity ?? ''} |\n` })
        md += '\n'
      }
      const apis = Array.isArray(tech.api_design) ? tech.api_design : []
      if (apis.length > 0) {
        md += `### API Design\n| Method | Path | Purpose |\n|---|---|---|\n`
        apis.forEach(a => { md += `| ${a.method ?? ''} | ${a.path ?? ''} | ${a.purpose ?? ''} |\n` })
        md += '\n'
      }
      const entities = Array.isArray(tech.data_model) ? tech.data_model : []
      if (entities.length > 0) {
        md += `### Data Model\n| Entity | Attributes | Relationships |\n|---|---|---|\n`
        entities.forEach(e => { md += `| ${e.entity ?? ''} | ${e.attributes ?? ''} | ${e.relationships ?? ''} |\n` })
        md += '\n'
      }
      const intgs = Array.isArray(tech.integration_points) ? tech.integration_points : []
      if (intgs.length > 0) {
        md += `### Integration Points\n`
        intgs.forEach(i => { md += `- **${i.system ?? ''}**: ${i.purpose ?? ''} (${i.approach ?? ''})\n` })
        md += '\n'
      }
      const steps = Array.isArray(tech.implementation_sequence) ? tech.implementation_sequence : []
      if (steps.length > 0) {
        md += `### Implementation Sequence\n`
        steps.forEach(s => { md += `${s.step_number ?? 0}. **${s.title ?? ''}**: ${s.description ?? ''} (Dependencies: ${s.dependencies ?? 'None'})\n` })
        md += '\n'
      }
    }

    const tl = displayPlan.timeline_milestones
    if (tl) {
      md += `## Timeline & Milestones\n\n`
      const phases = Array.isArray(tl.phases) ? tl.phases : []
      if (phases.length > 0) {
        md += `### Phases\n| Phase | Duration | Deliverables | Dependencies |\n|---|---|---|---|\n`
        phases.forEach(p => { md += `| ${p.phase_name ?? ''} | ${p.duration_weeks ?? 0}w | ${p.key_deliverables ?? ''} | ${p.dependencies ?? ''} |\n` })
        md += '\n'
      }
      const sprints = Array.isArray(tl.sprint_breakdown) ? tl.sprint_breakdown : []
      if (sprints.length > 0) {
        md += `### Sprint Breakdown\n`
        sprints.forEach(s => { md += `- **Sprint ${s.sprint_number ?? 0}** (${s.duration_weeks ?? 0}w): ${s.goals ?? ''}\n  Deliverables: ${s.deliverables ?? ''}\n` })
        md += '\n'
      }
      const milestones = Array.isArray(tl.milestones) ? tl.milestones : []
      if (milestones.length > 0) {
        md += `### Milestones\n`
        milestones.forEach(m => { md += `- **${m.milestone_name ?? ''}** (Week ${m.target_week ?? '?'}): ${m.success_criteria ?? ''} [${m.status ?? 'Planned'}]\n` })
        md += '\n'
      }
      const resources = Array.isArray(tl.resource_allocation) ? tl.resource_allocation : []
      if (resources.length > 0) {
        md += `### Resources\n| Role | Count | Utilization | Responsibilities |\n|---|---|---|---|\n`
        resources.forEach(r => { md += `| ${r.role ?? ''} | ${r.count ?? 0} | ${r.utilization ?? ''} | ${r.responsibilities ?? ''} |\n` })
        md += '\n'
      }
      const cp = Array.isArray(tl.critical_path) ? tl.critical_path : []
      if (cp.length > 0) {
        md += `### Critical Path\n`
        cp.forEach((c, i) => { md += `${i + 1}. ${c.task ?? ''} (${c.duration_weeks ?? 0}w, depends on: ${c.depends_on ?? 'None'})\n` })
        md += '\n'
      }
      const buffers = Array.isArray(tl.buffer_recommendations) ? tl.buffer_recommendations : []
      if (buffers.length > 0) {
        md += `### Buffer Recommendations\n`
        buffers.forEach(b => { md += `- **${b.area ?? ''}** [${b.risk_level ?? 'Unknown'}]: +${b.buffer_weeks ?? 0}w - ${b.reason ?? ''}\n` })
        md += '\n'
      }
    }

    const rm = displayPlan.risk_management
    if (rm) {
      md += `## Risk Management\n\n`
      if (rm.risk_summary) {
        md += `### Summary\n- Overall Risk: ${rm.risk_summary.overall_risk_level ?? 'Unknown'}\n`
        md += `- Top Risks: ${rm.risk_summary.top_risks ?? ''}\n`
        md += `- Recommendation: ${rm.risk_summary.recommendation ?? ''}\n\n`
      }
      const risks = Array.isArray(rm.risks) ? rm.risks : []
      if (risks.length > 0) {
        md += `### Risks\n`
        risks.forEach(r => {
          md += `#### ${r.title ?? 'Risk'} [${r.severity ?? 'Unknown'}]\n`
          md += `${r.description ?? ''}\n`
          md += `- Category: ${r.category ?? ''}\n`
          md += `- Likelihood: ${r.likelihood ?? ''} | Impact: ${r.impact ?? ''}\n`
          md += `- Mitigation: ${r.mitigation_strategy ?? ''}\n`
          md += `- Contingency: ${r.contingency_plan ?? ''}\n`
          md += `- Escalation: ${r.escalation_trigger ?? ''}\n\n`
        })
      }
      const deps = Array.isArray(rm.dependencies) ? rm.dependencies : []
      if (deps.length > 0) {
        md += `### Dependencies\n| Dependency | Owner | Risk if Delayed | Mitigation |\n|---|---|---|---|\n`
        deps.forEach(d => { md += `| ${d.dependency ?? ''} | ${d.owner ?? ''} | ${d.risk_if_delayed ?? ''} | ${d.mitigation ?? ''} |\n` })
        md += '\n'
      }
    }

    const blob = new Blob([md], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${(displayPlan.plan_title ?? 'execution-plan').replace(/\s+/g, '-').toLowerCase()}.md`
    a.click()
    URL.revokeObjectURL(url)
  }, [displayPlan])

  return (
    <PageErrorBoundary>
      <div className="min-h-screen font-sans bg-gradient-to-br from-[hsl(210,20%,97%)] via-[hsl(220,25%,95%)] to-[hsl(230,15%,97%)]" style={{ letterSpacing: '-0.01em', lineHeight: '1.55' }}>
        {/* Header */}
        <header className="border-b border-[#e2e8f0] bg-white/70 backdrop-blur-md sticky top-0 z-30">
          <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#0f172a] flex items-center justify-center">
                <FiCpu className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-[#0f172a] tracking-tight">AI Feature Execution Planner</h1>
                <p className="text-xs text-[#64748b] hidden sm:block">Generate comprehensive execution plans from feature briefs</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Label htmlFor="sample-toggle" className="text-xs text-[#64748b] cursor-pointer select-none">Sample Data</Label>
              <Switch
                id="sample-toggle"
                checked={showSampleData}
                onCheckedChange={setShowSampleData}
              />
            </div>
          </div>
        </header>

        {/* Main Layout */}
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-6">
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Left Panel - Form */}
            <div className="w-full lg:w-[35%] lg:min-w-[360px] shrink-0">
              <div className="lg:sticky lg:top-[72px] space-y-4">
                <Card className="backdrop-blur-md bg-white/75 border border-white/[0.18] shadow-md rounded-xl">
                  <CardHeader className="pb-4">
                    <CardTitle className="text-base font-semibold text-[#0f172a] flex items-center gap-2">
                      <FiFileText className="w-4 h-4 text-[#64748b]" />
                      Feature Brief
                    </CardTitle>
                    <CardDescription className="text-xs text-[#64748b]">
                      Describe your feature to generate a detailed execution plan with technical architecture, timeline, and risk analysis.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="featureName" className="text-sm font-medium text-[#0f172a]">
                        Feature Name <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="featureName"
                        placeholder="e.g., AI-Powered Document Analysis"
                        value={formData.featureName}
                        onChange={(e) => setFormData(prev => ({ ...prev, featureName: e.target.value }))}
                        className="rounded-lg border-[#e2e8f0] bg-white"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="description" className="text-sm font-medium text-[#0f172a]">
                        Feature Description <span className="text-red-500">*</span>
                      </Label>
                      <Textarea
                        id="description"
                        placeholder="Describe the AI-powered feature, its purpose, and expected behavior"
                        value={formData.description}
                        onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                        rows={4}
                        className="rounded-lg border-[#e2e8f0] bg-white resize-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="techStack" className="text-sm font-medium text-[#0f172a]">
                        Technical Stack / Constraints
                      </Label>
                      <Textarea
                        id="techStack"
                        placeholder="e.g., Python backend, React frontend, must integrate with existing auth system"
                        value={formData.techStack}
                        onChange={(e) => setFormData(prev => ({ ...prev, techStack: e.target.value }))}
                        rows={3}
                        className="rounded-lg border-[#e2e8f0] bg-white resize-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label htmlFor="teamSize" className="text-sm font-medium text-[#0f172a]">Team Size</Label>
                        <Input
                          id="teamSize"
                          type="number"
                          min={1}
                          max={100}
                          value={formData.teamSize}
                          onChange={(e) => setFormData(prev => ({ ...prev, teamSize: parseInt(e.target.value) || 1 }))}
                          className="rounded-lg border-[#e2e8f0] bg-white"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="deadline" className="text-sm font-medium text-[#0f172a]">Target Deadline</Label>
                        <Input
                          id="deadline"
                          type="date"
                          value={formData.targetDeadline}
                          onChange={(e) => setFormData(prev => ({ ...prev, targetDeadline: e.target.value }))}
                          className="rounded-lg border-[#e2e8f0] bg-white"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="context" className="text-sm font-medium text-[#0f172a]">Additional Context</Label>
                      <Textarea
                        id="context"
                        placeholder="Budget constraints, compliance needs, dependencies on other teams..."
                        value={formData.additionalContext}
                        onChange={(e) => setFormData(prev => ({ ...prev, additionalContext: e.target.value }))}
                        rows={3}
                        className="rounded-lg border-[#e2e8f0] bg-white resize-none"
                      />
                    </div>

                    {error && (
                      <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-red-700 flex items-start gap-2">
                        <FiAlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{error}</span>
                      </div>
                    )}

                    <Button
                      onClick={handleGenerate}
                      disabled={loading || !formData.featureName.trim() || !formData.description.trim()}
                      className="w-full bg-[#0f172a] text-white hover:bg-[#1e293b] rounded-xl h-11 font-medium text-sm transition-all duration-200"
                    >
                      {loading ? (
                        <span className="flex items-center gap-2">
                          <FiLoader className="w-4 h-4 animate-spin" />
                          Generating Plan...
                        </span>
                      ) : (
                        <span className="flex items-center gap-2">
                          <FiZap className="w-4 h-4" />
                          Generate Execution Plan
                        </span>
                      )}
                    </Button>
                  </CardContent>
                </Card>

                {/* Agent Info Card */}
                <Card className="backdrop-blur-md bg-white/75 border border-white/[0.18] shadow-md rounded-xl">
                  <CardContent className="py-4 px-5">
                    <div className="flex items-center gap-2 mb-3">
                      <FiInfo className="w-4 h-4 text-[#64748b]" />
                      <h4 className="text-xs font-semibold text-[#0f172a]">Powered by AI Agents</h4>
                    </div>
                    <div className="space-y-2">
                      {[
                        { name: 'Execution Plan Coordinator', id: AGENT_ID, desc: 'Orchestrates sub-agents' },
                        { name: 'Technical Implementation', id: '699737e23081540a889f5037', desc: 'Architecture & components' },
                        { name: 'Timeline & Milestones', id: '699737e237d90bb3bde73166', desc: 'Scheduling & resources' },
                        { name: 'Risk Management', id: '699737e3d37913f19f485f75', desc: 'Risk analysis & mitigation' },
                      ].map((agent) => (
                        <div key={agent.id} className="flex items-center gap-2 text-xs">
                          <div className={cn(
                            'w-2 h-2 rounded-full shrink-0 transition-colors',
                            activeAgentId === agent.id ? 'bg-emerald-500 animate-pulse' : 'bg-[#e2e8f0]'
                          )} />
                          <span className="font-medium text-[#0f172a]">{agent.name}</span>
                          <span className="text-[#64748b] hidden xl:inline">- {agent.desc}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Agent Activity Panel */}
                <AgentActivityPanel
                  isConnected={agentActivity.isConnected}
                  events={agentActivity.events}
                  thinkingEvents={agentActivity.thinkingEvents}
                  lastThinkingMessage={agentActivity.lastThinkingMessage}
                  activeAgentId={agentActivity.activeAgentId}
                  activeAgentName={agentActivity.activeAgentName}
                  isProcessing={agentActivity.isProcessing}
                  className="rounded-xl"
                />
              </div>
            </div>

            {/* Right Panel - Output */}
            <div className="flex-1 min-w-0 flex flex-col" ref={outputRef}>
              {/* Action Bar */}
              {displayPlan && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-3">
                  <div className="min-w-0">
                    <h2 className="text-lg font-bold text-[#0f172a] tracking-tight truncate">{displayPlan.plan_title ?? 'Execution Plan'}</h2>
                    {displayPlan.feature_summary && (
                      <p className="text-xs text-[#64748b] mt-1 max-w-xl leading-relaxed line-clamp-2">{displayPlan.feature_summary}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleCopy}
                      className="rounded-lg border-[#e2e8f0] text-[#64748b] hover:text-[#0f172a] text-xs"
                    >
                      {copied ? <FiCheck className="w-3.5 h-3.5 mr-1.5 text-emerald-600" /> : <FiCopy className="w-3.5 h-3.5 mr-1.5" />}
                      {copied ? 'Copied' : 'Copy'}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={exportMarkdown}
                      className="rounded-lg border-[#e2e8f0] text-[#64748b] hover:text-[#0f172a] text-xs"
                    >
                      <FiDownload className="w-3.5 h-3.5 mr-1.5" />
                      Export MD
                    </Button>
                  </div>
                </div>
              )}

              {/* Content Area */}
              <div className="flex-1 min-h-0">
                {loading ? (
                  <LoadingSkeleton />
                ) : displayPlan ? (
                  <ScrollArea className="h-[calc(100vh-220px)]">
                    <div className="space-y-4 pr-4 pb-28">
                      {/* Summary Card */}
                      {displayPlan.feature_summary && (
                        <Card className="backdrop-blur-md bg-white/75 border border-white/[0.18] shadow-md rounded-xl">
                          <CardContent className="py-4 px-5">
                            <div className="flex items-start gap-3">
                              <div className="w-8 h-8 rounded-lg bg-[#f1f5f9] flex items-center justify-center shrink-0 mt-0.5">
                                <FiFileText className="w-4 h-4 text-[#64748b]" />
                              </div>
                              <div className="min-w-0">
                                <h4 className="text-xs font-semibold text-[#64748b] uppercase tracking-wide mb-1">Feature Summary</h4>
                                <div className="text-sm text-[#0f172a] leading-relaxed">
                                  {renderMarkdown(displayPlan.feature_summary)}
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      )}

                      {/* Section 1: Technical Implementation */}
                      <Collapsible
                        open={expandedSections.technical}
                        onOpenChange={(open) => setExpandedSections(prev => ({ ...prev, technical: open }))}
                      >
                        <Card className="backdrop-blur-md bg-white/75 border border-white/[0.18] shadow-md rounded-xl overflow-hidden">
                          <CollapsibleTrigger asChild>
                            <button className="flex items-center justify-between w-full p-5 text-left hover:bg-[#f8fafc]/50 transition-colors">
                              <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-xl bg-[hsl(197,37%,24%)] flex items-center justify-center">
                                  <FiCpu className="w-4 h-4 text-white" />
                                </div>
                                <div>
                                  <h3 className="font-semibold text-sm text-[#0f172a]">Technical Implementation</h3>
                                  <p className="text-xs text-[#64748b]">Architecture, components, APIs, and data models</p>
                                </div>
                              </div>
                              {expandedSections.technical ? <FiChevronUp className="w-5 h-5 text-[#64748b]" /> : <FiChevronDown className="w-5 h-5 text-[#64748b]" />}
                            </button>
                          </CollapsibleTrigger>
                          <CollapsibleContent>
                            <Separator />
                            <TechnicalSection data={displayPlan.technical_implementation} />
                          </CollapsibleContent>
                        </Card>
                      </Collapsible>

                      {/* Section 2: Timeline & Milestones */}
                      <Collapsible
                        open={expandedSections.timeline}
                        onOpenChange={(open) => setExpandedSections(prev => ({ ...prev, timeline: open }))}
                      >
                        <Card className="backdrop-blur-md bg-white/75 border border-white/[0.18] shadow-md rounded-xl overflow-hidden">
                          <CollapsibleTrigger asChild>
                            <button className="flex items-center justify-between w-full p-5 text-left hover:bg-[#f8fafc]/50 transition-colors">
                              <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-xl bg-[hsl(173,58%,39%)] flex items-center justify-center">
                                  <FiCalendar className="w-4 h-4 text-white" />
                                </div>
                                <div>
                                  <h3 className="font-semibold text-sm text-[#0f172a]">Timeline & Milestones</h3>
                                  <p className="text-xs text-[#64748b]">Phases, sprints, resources, and critical path</p>
                                </div>
                              </div>
                              {expandedSections.timeline ? <FiChevronUp className="w-5 h-5 text-[#64748b]" /> : <FiChevronDown className="w-5 h-5 text-[#64748b]" />}
                            </button>
                          </CollapsibleTrigger>
                          <CollapsibleContent>
                            <Separator />
                            <TimelineSection data={displayPlan.timeline_milestones} />
                          </CollapsibleContent>
                        </Card>
                      </Collapsible>

                      {/* Section 3: Risk Management */}
                      <Collapsible
                        open={expandedSections.risk}
                        onOpenChange={(open) => setExpandedSections(prev => ({ ...prev, risk: open }))}
                      >
                        <Card className="backdrop-blur-md bg-white/75 border border-white/[0.18] shadow-md rounded-xl overflow-hidden">
                          <CollapsibleTrigger asChild>
                            <button className="flex items-center justify-between w-full p-5 text-left hover:bg-[#f8fafc]/50 transition-colors">
                              <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-xl bg-[hsl(12,76%,61%)] flex items-center justify-center">
                                  <FiShield className="w-4 h-4 text-white" />
                                </div>
                                <div>
                                  <h3 className="font-semibold text-sm text-[#0f172a]">Risk Management</h3>
                                  <p className="text-xs text-[#64748b]">Risks, mitigation, and dependency analysis</p>
                                </div>
                              </div>
                              {expandedSections.risk ? <FiChevronUp className="w-5 h-5 text-[#64748b]" /> : <FiChevronDown className="w-5 h-5 text-[#64748b]" />}
                            </button>
                          </CollapsibleTrigger>
                          <CollapsibleContent>
                            <Separator />
                            <RiskSection data={displayPlan.risk_management} />
                          </CollapsibleContent>
                        </Card>
                      </Collapsible>
                    </div>
                  </ScrollArea>
                ) : (
                  <EmptyState />
                )}
              </div>

              {/* Refinement Chat Bar */}
              {(planData || (showSampleData && displayPlan)) && !loading && (
                <div className="sticky bottom-0 pt-3 pb-1 bg-gradient-to-t from-[hsl(220,25%,95%)] via-[hsl(220,25%,95%)]/90 to-transparent">
                  <Card className="backdrop-blur-md bg-white/90 border border-white/[0.18] shadow-lg rounded-xl">
                    <CardContent className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <Input
                          placeholder="Refine the plan... (e.g., 'Add more detail on security' or 'Reduce timeline to 8 weeks')"
                          value={refinementInput}
                          onChange={(e) => setRefinementInput(e.target.value)}
                          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleRefine(); } }}
                          disabled={refining}
                          className="flex-1 rounded-lg border-[#e2e8f0] bg-white text-sm"
                        />
                        <Button
                          onClick={handleRefine}
                          disabled={refining || !refinementInput.trim()}
                          size="sm"
                          className="bg-[#0f172a] text-white hover:bg-[#1e293b] rounded-lg px-4 shrink-0"
                        >
                          {refining ? (
                            <FiLoader className="w-4 h-4 animate-spin" />
                          ) : (
                            <FiSend className="w-4 h-4" />
                          )}
                        </Button>
                      </div>
                      {refining && (
                        <p className="text-xs text-[#64748b] mt-2 flex items-center gap-1.5">
                          <FiLoader className="w-3 h-3 animate-spin" />
                          Refining your execution plan...
                        </p>
                      )}
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </PageErrorBoundary>
  )
}

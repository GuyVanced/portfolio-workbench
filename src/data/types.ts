export interface IdentityLink {
  id: string;
  label: string;
  url: string;
}

export interface Identity {
  name: string;
  handle: string;
  role: string;
  location: string;
  status: string;
  headline: string;
  summary: string;
  domain: string;
  email: string;
  resumeUrl: string;
  links: IdentityLink[];
}

export interface TelemetryMetric {
  id: string;
  label: string;
  value: string;
  unit: string;
}

export interface Telemetry {
  primaryStack: string[];
  metrics: TelemetryMetric[];
}

export interface SystemBenchmark {
  metric: string;
  value: string;
  baseline: string;
}

export interface DagNode {
  id: string;
  label: string;
  stage: string;
  latencyMs: number;
  summary: string;
  invariant: string;
  codeSnippet: string;
}

export interface DagEdge {
  from: string;
  to: string;
  label: string;
}

export interface SystemDag {
  nodes: DagNode[];
  edges: DagEdge[];
}

export interface TraceFailureScenario {
  label: string;
  failedSpanId: string;
  recoverySpanLabel: string;
}

export type SpanStatus = 'ok' | 'warn' | 'err';

export interface TraceSpan {
  id: string;
  name: string;
  startMs: number;
  durationMs: number;
  status: SpanStatus;
  detail: string;
}

export interface SystemTrace {
  title: string;
  failureScenario: TraceFailureScenario;
  spans: TraceSpan[];
}

export type SystemStatus = 'PRODUCTION' | 'CAPSTONE' | 'LIVE' | string;

export interface SystemEntry {
  slug: string;
  code: string;
  name: string;
  tagline: string;
  year: string;
  status: SystemStatus;
  stack: string[];
  repoUrl: string;
  liveUrl: string;
  problem: string;
  solution: string;
  benchmarks: SystemBenchmark[];
  dag: SystemDag;
  trace: SystemTrace;
}

export type SandboxControlId = 'sttChunkMs' | 'ragTopK' | 'quantBits';

export interface SandboxControl {
  id: SandboxControlId;
  label: string;
  min: number;
  max: number;
  step: number;
  default: number;
  unit: string;
}

export interface SandboxConfig {
  title: string;
  description: string;
  controls: SandboxControl[];
}

export interface ExperienceEntry {
  period: string;
  role: string;
  org: string;
  location: string;
  commitHash: string;
  highlights: string[];
}

export interface SkillGroup {
  group: string;
  items: string[];
}

export interface EducationEntry {
  institution: string;
  degree: string;
  period: string;
  gpa: string;
  honors: string[];
}

export interface CertificationEntry {
  name: string;
  date: string;
  detail: string;
}

export interface CliCommand {
  cmd: string;
  description: string;
}

export interface PortfolioContent {
  $schema_version: string;
  identity: Identity;
  telemetry: Telemetry;
  systems: SystemEntry[];
  sandbox: SandboxConfig;
  experience: ExperienceEntry[];
  skills: SkillGroup[];
  education: EducationEntry[];
  certifications: CertificationEntry[];
  cliCommands: CliCommand[];
}

export type WorkbenchView =
  | 'overview'
  | 'systems'
  | 'traces'
  | 'log'
  | 'sandbox'
  | 'specs';

export type ThemeMode = 'dark' | 'light';

export interface WorkbenchEvent {
  id: string;
  timestamp: string;
  source: string;
  action: string;
  detail: string;
}

export interface LearningStep {
  id: string;
  number: number;
  title: string;
  shortDescription: string;
}

export interface FileItem {
  name: string;
  type: "file" | "folder";
  children?: FileItem[];
  verified?: boolean;
  notes?: string;
}

export interface GitCommand {
  cmd: string;
  description: string;
  simulatedOutput?: string;
}

export interface AWSSecret {
  name: string;
  description: string;
  required: boolean;
  type: string;
  placeholder: string;
  helpText: string;
}

export interface PipelineStage {
  id: string;
  name: string;
  status: "idle" | "running" | "success" | "failed";
  duration: string;
  logs: string[];
}

export interface EvidenceItem {
  id: string;
  title: string;
  description: string;
  checked: boolean;
  category: string;
  recommendation: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: Date;
}

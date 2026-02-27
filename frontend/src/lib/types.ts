export type Constraints = {
  time: string;
  tools: string;
  ability: string;
};

export type MaterialItem = {
  type: "text" | "file";
  name: string;
  path: string;
};

export type InputPackage = {
  round_id: string;
  goal: string;
  materials: MaterialItem[];
  constraints: Constraints;
  cognition_focus: string;
};

export type MinimumPractice = {
  input: string;
  action: string;
  output: string;
};

export type ActionCard = {
  single_goal: string;
  one_key_point: string;
  minimum_practice: MinimumPractice;
  done_criteria: string[];
  result_evidence: string[];
  next_action: string;
  learning_prep?: {
    learning_topic: string;
    core_understanding: string;
    mini_practice_result: string;
  };
  process_guard?: {
    task_id: string;
    learning_object: string;
    phase: "启动" | "对齐" | "执行" | "阻塞恢复" | "验收" | "复盘";
    dependency_status: "未满足" | "已满足";
    risk_level: "低" | "中" | "高";
    cognition_heat: number;
    learning_fatigue: number;
    next_key_action: string;
    coverage_percent: number;
    single_task_name: string;
    evidence_summary: string;
    previous_round_diff: string;
    diff_explanation: string;
    stable_gain_note: string;
  };
  recovery?: {
    trigger_reason: string;
    unique_point: string;
    restated_goal: string;
    reduced_task: string;
    replacement_path: string;
    restart_note: string;
  };
};

export type Diagnosis = {
  gap_type: "understanding" | "judgment";
  coverage_percent: number;
  gates: {
    g1: number;
    g2: number;
    g3: number;
    g4: number;
    total: number;
  };
  blockers: string[];
  insight: string;
  optimization_next_round: string;
};

export type Submission = {
  text_result: string;
  table_result_markdown: string;
  code_snippet: string;
  image_paths: string[];
};

export type SessionData = {
  session_id: string;
  title: string;
  current_round: number;
  status: "active" | "paused" | "completed";
  created_at: string;
};

import { Project, TaskComplexity, TaskPriority } from '../types';

export interface ProjectTemplate {
  id: string;
  name: string;
  badge: string;
  description: string;
  build: (ownerName: string) => Project;
}

function futureDate(daysAhead: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().split('T')[0];
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export const PROJECT_TEMPLATES: ProjectTemplate[] = [
  {
    id: 'sih-hackathon',
    name: 'SIH Hackathon MVP',
    badge: 'Hackathon',
    description: 'Rapid 36-hour prototype template with MVP milestones, pitch deck tasks, and demo prep.',
    build: (ownerName) => {
      const t1 = makeId('t');
      const t2 = makeId('t');
      const t3 = makeId('t');
      const t4 = makeId('t');
      return {
        id: makeId('proj'),
        title: 'Smart Civic Issue Resolver (SIH Template)',
        problemStatement: 'Citizens lack a fast, transparent channel to report local infrastructure issues and track resolution SLAs in real time.',
        innovationAngle: 'Geo-tagged image triage with priority scoring and live SLA escalation dashboard.',
        solutionIdea: 'A web platform enabling instant issue reporting, automated category routing, and municipal analytics.',
        abstract: `BACKGROUND:\nUrban municipalities receive thousands of citizen complaints daily across scattered channels.\n\nPROBLEM STATEMENT:\nDelayed routing and lack of transparent status updates reduce citizen trust and service efficiency.\n\nPROPOSED SOLUTION:\nA unified geo-tagged reporting platform with automated prioritization and live status dashboards.\n\nMETHODOLOGY:\nReact frontend, REST API backend, rule-based severity scoring, and real-time notification workflows.\n\nEXPECTED RESULTS:\nFaster triage, improved SLA adherence, and clear visibility for both citizens and officials.`,
        prd: `1. Introduction\n\n1.1 Purpose\n- Deliver a functional SIH hackathon MVP demonstrating end-to-end civic issue resolution.\n\n2. Functional Requirements\n- FR1: Users can submit geo-tagged issues with photo attachments.\n- FR2: Admin dashboard ranks issues by urgency and age.\n- FR3: Real-time status notifications update reporters on every milestone.\n\n3. Non-Functional Requirements\n- Mobile-responsive UI with fast load times.\n- Clear error handling and input validation.`,
        designDoc: `1. System Overview\n- Modular React frontend communicating with a lightweight REST backend.\n\n2. Data Flow Description\n- Step 1 → Citizen submits report with image and location\n- Step 2 → Priority engine scores severity\n- Step 3 → Authority dashboard updates assignment\n- Step 4 → Status notifications sent back to citizen`,
        techStack: [
          { name: 'React + TypeScript', role: 'Frontend', description: 'Fast responsive web UI for citizens and admins.' },
          { name: 'Node.js / Express', role: 'Backend', description: 'REST APIs for issue submission, triage, and status tracking.' },
          { name: 'PostgreSQL / Supabase', role: 'Database', description: 'Persistent storage for issues, users, and audit logs.' },
        ],
        algorithms: [
          {
            name: 'Weighted Priority Scoring',
            description: 'Ranks civic complaints by severity, crowd upvotes, and age.',
            implementationLogic: 'score = 0.4 * severity + 0.35 * ageFactor + 0.25 * upvotes',
          },
        ],
        datasets: [
          { name: 'Open311 Civic Datasets', source: 'Open311', url: 'https://www.open311.org/', description: 'Public municipal service request schemas and sample records.' },
        ],
        roadmap: [
          { id: makeId('m'), phase: 'Phase 1', title: 'Problem Validation & Wireframes', duration: '4 hours', description: 'Define MVP scope, roles, and UI screens.' },
          { id: makeId('m'), phase: 'Phase 2', title: 'Core Prototype Build', duration: '16 hours', description: 'Implement submission flow, dashboard, and triage logic.' },
          { id: makeId('m'), phase: 'Phase 3', title: 'Testing & Polish', duration: '8 hours', description: 'Fix bugs, seed demo data, and polish visual hierarchy.' },
          { id: makeId('m'), phase: 'Phase 4', title: 'Pitch Deck & Live Demo', duration: '8 hours', description: 'Prepare slides, rehearse Q&A, and verify demo reliability.' },
        ],
        vivaQuestions: [],
        tasks: [
          { id: t1, title: 'Finalize MVP Scope & Wireframes', description: 'Lock user stories for judge demo.', assignedTo: ownerName, status: 'done', deadline: futureDate(1), priority: TaskPriority.High, priorityScore: 75, complexity: TaskComplexity.Simple, estimatedHours: 4, dependencies: [], tags: ['design', 'mvp'] },
          { id: t2, title: 'Build Issue Submission & Upload Form', description: 'Geo-tag and image attachment UI.', assignedTo: ownerName, status: 'in-progress', deadline: futureDate(3), priority: TaskPriority.Critical, priorityScore: 90, complexity: TaskComplexity.Moderate, estimatedHours: 8, dependencies: [t1], tags: ['frontend'], criticalPath: true },
          { id: t3, title: 'Implement Priority Triage Dashboard', description: 'Sort complaints with severity weights.', assignedTo: ownerName, status: 'todo', deadline: futureDate(5), priority: TaskPriority.High, priorityScore: 78, complexity: TaskComplexity.Moderate, estimatedHours: 10, dependencies: [t2], tags: ['core'], criticalPath: true },
          { id: t4, title: 'Prepare Pitch Slides & Rehearse Demo', description: 'Export review deck and rehearse viva Q&A.', assignedTo: ownerName, status: 'todo', deadline: futureDate(7), priority: TaskPriority.Medium, priorityScore: 55, complexity: TaskComplexity.Simple, estimatedHours: 4, dependencies: [t3], tags: ['pitch', 'demo'] },
        ],
        status: 'planning',
      };
    },
  },
  {
    id: 'ml-capstone',
    name: 'ML / DL Capstone',
    badge: 'AI / Research',
    description: 'Structured template for final-year machine learning projects with dataset, training, and paper review stages.',
    build: (ownerName) => {
      const t1 = makeId('t');
      const t2 = makeId('t');
      const t3 = makeId('t');
      const t4 = makeId('t');
      return {
        id: makeId('proj'),
        title: 'Intelligent Predictive Analytics System (ML Template)',
        problemStatement: 'Existing rule-based prediction workflows fail to capture nonlinear patterns in real-world datasets.',
        innovationAngle: 'Comparative evaluation of lightweight ML baselines vs. tuned deep models with explainability.',
        solutionIdea: 'End-to-end training, evaluation, and interactive inference dashboard with SHAP/feature importance insights.',
        abstract: `BACKGROUND:\nData-driven decision making relies on accurate, interpretable predictive models.\n\nPROBLEM STATEMENT:\nConventional threshold rules yield high false-positive rates on complex, shifting datasets.\n\nPROPOSED SOLUTION:\nAn end-to-end ML pipeline combining reproducible preprocessing, cross-validated modeling, and an interactive web dashboard.\n\nMETHODOLOGY:\nData cleaning, feature engineering, baseline vs. ensemble comparison, and error analysis.\n\nEXPECTED RESULTS:\nImproved F1/RMSE performance with transparent visual explanations for stakeholders.`,
        prd: `1. Introduction\n- Build a reproducible ML capstone with clear baseline comparisons.\n\n2. Functional Requirements\n- FR1: Ingest and validate CSV datasets.\n- FR2: Train and compare at least two ML models.\n- FR3: Display confusion matrix, ROC/PR metrics, and sample predictions.`,
        designDoc: `1. Pipeline Architecture\n- Step 1 → Raw dataset ingestion & schema validation\n- Step 2 → Feature scaling, encoding & train/val/test split\n- Step 3 → Model training & hyperparameter tuning\n- Step 4 → REST inference endpoint & dashboard visualization`,
        techStack: [
          { name: 'Python + scikit-learn', role: 'ML Pipeline', description: 'Baseline models, cross-validation, and metrics.' },
          { name: 'FastAPI', role: 'Inference API', description: 'Lightweight REST server for model predictions.' },
          { name: 'React + Recharts', role: 'Dashboard', description: 'Interactive visualizations of predictions and evaluation metrics.' },
        ],
        algorithms: [
          {
            name: 'Random Forest / XGBoost Ensemble',
            description: 'Gradient-boosted and bagged trees for robust tabular classification.',
            implementationLogic: 'k-fold CV -> tune max_depth, learning_rate -> evaluate F1 & AUC',
          },
        ],
        datasets: [
          { name: 'UCI Machine Learning Repository', source: 'UCI', url: 'https://archive.ics.uci.edu/', description: 'Curated benchmark datasets for academic ML projects.' },
          { name: 'Kaggle Open Datasets', source: 'Kaggle', url: 'https://www.kaggle.com/datasets', description: 'Community datasets with exploratory notebooks.' },
        ],
        roadmap: [
          { id: makeId('m'), phase: 'Phase 1', title: 'Literature Survey & Dataset Selection', duration: '2 weeks', description: 'Collect 8–12 papers and finalize clean dataset.' },
          { id: makeId('m'), phase: 'Phase 2', title: 'EDA & Baseline Models', duration: '3 weeks', description: 'Build preprocessing and baseline benchmarks.' },
          { id: makeId('m'), phase: 'Phase 3', title: 'Model Optimization & Explainability', duration: '3 weeks', description: 'Tune models and add feature-importance plots.' },
          { id: makeId('m'), phase: 'Phase 4', title: 'Web App Integration & Viva Report', duration: '2 weeks', description: 'Deploy demo UI and finalize thesis documentation.' },
        ],
        vivaQuestions: [],
        tasks: [
          { id: t1, title: 'Literature Survey (10 IEEE/arXiv Papers)', description: 'Use Literature Review tab to gather BibTeX citations.', assignedTo: ownerName, status: 'in-progress', deadline: futureDate(7), priority: TaskPriority.High, priorityScore: 76, complexity: TaskComplexity.Moderate, estimatedHours: 12, dependencies: [], tags: ['research'], criticalPath: true },
          { id: t2, title: 'Dataset Cleaning & EDA Notebook', description: 'Handle missing values, outliers, and class balance.', assignedTo: ownerName, status: 'todo', deadline: futureDate(14), priority: TaskPriority.Critical, priorityScore: 88, complexity: TaskComplexity.Moderate, estimatedHours: 10, dependencies: [t1], tags: ['data'], criticalPath: true },
          { id: t3, title: 'Train Baseline & Tuned Models', description: 'Log F1, Precision, Recall, and Confusion Matrix.', assignedTo: ownerName, status: 'todo', deadline: futureDate(24), priority: TaskPriority.High, priorityScore: 74, complexity: TaskComplexity.Complex, estimatedHours: 16, dependencies: [t2], tags: ['ml'], criticalPath: true },
          { id: t4, title: 'Integrate Inference UI & Final Report', description: 'Connect live demo and export PDF report.', assignedTo: ownerName, status: 'todo', deadline: futureDate(32), priority: TaskPriority.Medium, priorityScore: 52, complexity: TaskComplexity.Moderate, estimatedHours: 12, dependencies: [t3], tags: ['frontend', 'docs'] },
        ],
        status: 'ideation',
      };
    },
  },
];

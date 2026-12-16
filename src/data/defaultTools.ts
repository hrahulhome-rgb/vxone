import {AgentTool} from '../types/tools';

export const DEFAULT_AGENT_TOOLS: AgentTool[] = [
  {
    id: 'kpi-audit-form',
    name: 'KPI Audit Form',
    url: 'https://vxkpiaudit.netlify.app/#/login',
    category: 'Audit & QA',
    description:
      'Submit and review agent quality assurance KPI evaluations and compliance audit records.',
    buttonLabel: 'Open Here',
    statusLabel: 'Now Live',
    iconKey: 'clipboard-check',
    isDefault: true,
  },
  {
    id: 'login-exception-tracker',
    name: 'Login Exception Tracker',
    url: 'https://vxexceptionstracker.netlify.app',
    category: 'Operations',
    description:
      'Log and monitor shift login exceptions, downtime incidents, and attendance escalations.',
    buttonLabel: 'Open Here',
    statusLabel: 'Now Live',
    iconKey: 'shield-alert',
    isDefault: true,
  },
  {
    id: 'vertex-outlier-finder',
    name: 'Vertex Outlier Finder',
    url: 'https://vertex-outlier-finder1.netlify.app',
    category: 'Analytics',
    description:
      'Identify performance anomalies, outlier metrics, and coaching opportunities across teams.',
    buttonLabel: 'Open Here',
    statusLabel: 'Now Live',
    iconKey: 'radar',
    isDefault: true,
  },
  {
    id: 'canned-responses',
    name: 'Canned Responses',
    url: 'https://cd-canned-responses.netlify.app',
    category: 'Support',
    description:
      'Browse and copy approved customer delight response templates for faster ticket handling.',
    buttonLabel: 'Open Here',
    statusLabel: 'Now Live',
    iconKey: 'message-square-text',
    isDefault: true,
  },
  {
    id: 'cd-issues-handbook',
    name: 'Customer Delight Issues Handbook 2.0',
    url: 'https://cd-issues-logs.netlify.app/',
    category: 'Support',
    description:
      'Reference documented customer delight issue workflows, escalation paths, and resolution steps.',
    buttonLabel: 'Open Here',
    statusLabel: 'Now Live',
    iconKey: 'book-open',
    isDefault: true,
  },
  {
    id: 'rebuttal-sheet',
    name: 'Rebuttal Sheet',
    url: 'https://docs.google.com/spreadsheets/d/1erjLiHkRNi4BnlaCT0417FRcMDrq1pnWWobIazN4o-k/edit?gid=1489307229#gid=1489307229',
    category: 'Audit & QA',
    description:
      'Review and submit QA audit rebuttals and calibration feedback in the shared tracker.',
    buttonLabel: 'Open Here',
    statusLabel: 'Now Live',
    iconKey: 'file-spreadsheet',
    isDefault: true,
  },
  {
    id: 'roster-attendance-desk',
    name: 'Roster & Attendance Desk',
    url: 'https://vxrosterdesk.netlify.app/',
    category: 'Operations',
    description:
      'Check shift schedules, roster allocations, and daily team attendance updates.',
    buttonLabel: 'Open Here',
    statusLabel: 'Now Live',
    iconKey: 'calendar-days',
    isDefault: true,
  },
];

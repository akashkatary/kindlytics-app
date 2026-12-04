import { User, Assessment, AssessmentAssignment, PeerInvitation, ResponseRecord, DispatchedEmail } from '../types';
import { INITIAL_QUESTIONS } from './questions';
import { TAXONOMY_VERSION } from './taxonomy';

export const INITIAL_USERS: User[] = [
  {
    id: 'user-admin',
    firstName: 'Kindlytics',
    lastName: 'Admin',
    email: 'admin@kindlytics.com',
    systemRole: 'ADMIN',
    status: 'ACTIVE',
    createdAt: '2026-01-01T00:00:00Z',
    lastLogin: '2026-09-07T22:00:00Z',
    temporaryPassword: 'Admin-924-k9Rt',
  },
  {
    id: 'user-sarah',
    firstName: 'Sarah',
    lastName: 'Ahmed',
    email: 'sarah@kindlytics.com',
    systemRole: 'USER',
    status: 'ACTIVE',
    createdAt: '2026-08-16T10:30:00Z',
    lastLogin: '2026-09-07T20:45:00Z',
    temporaryPassword: 'Lead-381-m4Zx',
  },
  {
    id: 'user-alex',
    firstName: 'Alex',
    lastName: 'Morgan',
    email: 'alex@kindlytics.com',
    systemRole: 'USER',
    status: 'ACTIVE',
    createdAt: '2026-08-15T09:00:00Z',
    lastLogin: '2026-09-07T21:15:00Z',
    temporaryPassword: 'Pulse-715-v2Kq',
  },
  {
    id: 'user-elena',
    firstName: 'Elena',
    lastName: 'Rostova',
    email: 'elena.rostova@meridian.io',
    systemRole: 'USER',
    status: 'ACTIVE',
    createdAt: '2026-08-18T11:00:00Z',
    lastLogin: '2026-09-07T19:30:00Z',
    temporaryPassword: 'Nova-462-p8Jn',
  },
  {
    id: 'user-david-zhao',
    firstName: 'David',
    lastName: 'Zhao',
    email: 'david.zhao@kindlytics.com',
    systemRole: 'USER',
    status: 'ACTIVE',
    createdAt: '2026-07-15T09:00:00Z',
    lastLogin: '2026-09-07T16:00:00Z',
    temporaryPassword: 'Apex-829-x5Wb',
  },
  {
    id: 'user-david-chen',
    firstName: 'David',
    lastName: 'Chen',
    email: 'david@company.com',
    systemRole: 'USER',
    status: 'ACTIVE',
    createdAt: '2026-08-20T14:15:00Z',
    lastLogin: '2026-09-06T18:30:00Z',
    temporaryPassword: 'Prime-193-t7Dy',
  },
  {
    id: 'user-michelle-wong',
    firstName: 'Michelle',
    lastName: 'Wong',
    email: 'michelle@company.com',
    systemRole: 'USER',
    status: 'ACTIVE',
    createdAt: '2026-08-22T11:00:00Z',
    lastLogin: '2026-09-05T09:20:00Z',
    temporaryPassword: 'Core-548-r3Nh',
  },
  {
    id: 'user-david-johnson',
    firstName: 'David',
    lastName: 'Johnson',
    email: 'd.johnson@kindlytics.com',
    systemRole: 'USER',
    status: 'ACTIVE',
    createdAt: '2026-08-10T08:00:00Z',
    lastLogin: '2026-09-04T12:00:00Z',
    temporaryPassword: 'Kndly-632-y1Fz',
  },
  {
    id: 'user-priya-sharma',
    firstName: 'Priya',
    lastName: 'Sharma',
    email: 'priya.sharma@meridian.io',
    systemRole: 'USER',
    status: 'ACTIVE',
    createdAt: '2026-08-01T08:00:00Z',
    lastLogin: '2026-09-06T14:00:00Z',
    temporaryPassword: 'Pulse-921-s4Lk',
  },
  {
    id: 'user-liam-patel',
    firstName: 'Liam',
    lastName: 'Patel',
    email: 'liam.patel@meridian.io',
    systemRole: 'USER',
    status: 'ACTIVE',
    createdAt: '2026-08-02T09:00:00Z',
    lastLogin: '2026-09-06T15:30:00Z',
    temporaryPassword: 'Apex-340-b6Vm',
  },
];

export const INITIAL_DISPATCHED_EMAILS: DispatchedEmail[] = [
  {
    id: 'email-seed-1',
    toEmail: 'elena.rostova@meridian.io',
    recipientName: 'Elena Rostova',
    subject: 'Welcome to Kindlytics – Your Leadership Diagnostic Access',
    bodyText: 'Hello Elena,\n\nYour Kindlytics Leadership Intelligence account has been created.\n\nWeb App Link: https://kindlytics.app\nUsername (Email): elena.rostova@meridian.io\nTemporary Password: Nova-462-p8Jn\n\nPlease use these credentials to sign in and begin your diagnostic track.\n\nBest regards,\nKindlytics Leadership Advisory Team',
    webAppUrl: 'https://kindlytics.app',
    username: 'elena.rostova@meridian.io',
    password: 'Nova-462-p8Jn',
    dispatchedAt: '2026-08-18T11:00:00Z',
    status: 'DELIVERED',
  },
  {
    id: 'email-seed-2',
    toEmail: 'd.johnson@kindlytics.com',
    recipientName: 'David Johnson',
    subject: 'Welcome to Kindlytics – Your Leadership Diagnostic Access',
    bodyText: 'Hello David,\n\nYour Kindlytics Leadership Intelligence account has been created.\n\nWeb App Link: https://kindlytics.app\nUsername (Email): d.johnson@kindlytics.com\nTemporary Password: Kndly-632-y1Fz\n\nPlease use these credentials to sign in and begin your diagnostic track.\n\nBest regards,\nKindlytics Leadership Advisory Team',
    webAppUrl: 'https://kindlytics.app',
    username: 'd.johnson@kindlytics.com',
    password: 'Kndly-632-y1Fz',
    dispatchedAt: '2026-08-10T08:00:00Z',
    status: 'DELIVERED',
  },
];

export const INITIAL_ASSESSMENTS: Assessment[] = [
  // Alex's CXO 360 Assessment (In Progress - 43%)
  {
    assessmentId: 'asm-alex-cxo',
    subjectUserId: 'user-alex',
    assessmentType: 'CXO_360',
    taxonomyVersion: TAXONOMY_VERSION,
    status: 'IN_PROGRESS',
    totalQuestions: 150,
    createdAt: '2026-08-20T10:00:00Z',
    startedAt: '2026-08-21T11:15:00Z',
  },
  // Sarah's CXO 360 Assessment (In Progress - 17%)
  {
    assessmentId: 'asm-sarah-cxo',
    subjectUserId: 'user-sarah',
    assessmentType: 'CXO_360',
    taxonomyVersion: TAXONOMY_VERSION,
    status: 'IN_PROGRESS',
    totalQuestions: 150,
    createdAt: '2026-08-25T09:30:00Z',
    startedAt: '2026-08-26T14:00:00Z',
  },
  // Elena's CXO 360 Assessment (In Progress - 65%)
  {
    assessmentId: 'asm-elena-cxo',
    subjectUserId: 'user-elena',
    assessmentType: 'CXO_360',
    taxonomyVersion: TAXONOMY_VERSION,
    status: 'IN_PROGRESS',
    totalQuestions: 150,
    createdAt: '2026-08-22T08:00:00Z',
    startedAt: '2026-08-23T09:15:00Z',
  },
  // David Zhao's CXO 360 Assessment (Completed 100% with full reports unlocked)
  {
    assessmentId: 'asm-davidz-cxo',
    subjectUserId: 'user-david-zhao',
    assessmentType: 'CXO_360',
    taxonomyVersion: TAXONOMY_VERSION,
    status: 'COMPLETED',
    totalQuestions: 150,
    createdAt: '2026-07-20T09:00:00Z',
    startedAt: '2026-07-21T10:00:00Z',
    completedAt: '2026-08-05T14:30:00Z',
  },
  // David Johnson's CXO Assessment (Not started)
  {
    assessmentId: 'asm-davidj-cxo',
    subjectUserId: 'user-david-johnson',
    assessmentType: 'CXO_360',
    taxonomyVersion: TAXONOMY_VERSION,
    status: 'IN_PROGRESS',
    totalQuestions: 150,
    createdAt: '2026-08-28T16:00:00Z',
  },
];

export const INITIAL_ASSIGNMENTS: AssessmentAssignment[] = [
  // Alex: SELF assignment for his own assessment (64 answered, page 7)
  {
    assignmentId: 'asg-alex-self',
    assessmentId: 'asm-alex-cxo',
    respondentUserId: 'user-alex',
    respondentType: 'SELF',
    status: 'IN_PROGRESS',
    invitedAt: '2026-08-20T10:00:00Z',
    startedAt: '2026-08-21T11:15:00Z',
    currentPage: 7, // on page 7 (questions 61-70)
  },
  // Sarah: PEER assignment evaluating Alex (32 answered, page 4)
  {
    assignmentId: 'asg-sarah-for-alex',
    assessmentId: 'asm-alex-cxo',
    respondentUserId: 'user-sarah',
    respondentType: 'PEER',
    relationship: 'Peer',
    status: 'IN_PROGRESS',
    invitedAt: '2026-08-22T09:00:00Z',
    startedAt: '2026-08-23T16:40:00Z',
    currentPage: 4,
  },
  // David Chen: PEER assignment evaluating Alex (completed 150)
  {
    assignmentId: 'asg-davidchen-for-alex',
    assessmentId: 'asm-alex-cxo',
    respondentUserId: 'user-david-chen',
    respondentType: 'PEER',
    relationship: 'Manager',
    status: 'COMPLETED',
    invitedAt: '2026-08-21T12:00:00Z',
    startedAt: '2026-08-22T10:00:00Z',
    completedAt: '2026-08-24T15:30:00Z',
    currentPage: 15,
  },
  // Michelle Wong: PEER assignment evaluating Alex (not started)
  {
    assignmentId: 'asg-michelle-for-alex',
    assessmentId: 'asm-alex-cxo',
    respondentUserId: 'user-michelle-wong',
    respondentType: 'PEER',
    relationship: 'Direct Report',
    status: 'NOT_STARTED',
    invitedAt: '2026-08-24T14:00:00Z',
    currentPage: 1,
  },
  // Jordan Hayes: PEER assignment evaluating Alex (invitation sent / not started)
  {
    assignmentId: 'asg-jordan-pending',
    assessmentId: 'asm-alex-cxo',
    respondentUserId: 'user-jordan',
    respondentType: 'PEER',
    relationship: 'Peer',
    status: 'NOT_STARTED',
    invitedAt: '2026-08-25T11:00:00Z',
    currentPage: 1,
  },
  // Sarah: SELF assignment for her own assessment (25 answered, page 3)
  {
    assignmentId: 'asg-sarah-self',
    assessmentId: 'asm-sarah-cxo',
    respondentUserId: 'user-sarah',
    respondentType: 'SELF',
    status: 'IN_PROGRESS',
    invitedAt: '2026-08-25T09:30:00Z',
    startedAt: '2026-08-26T14:00:00Z',
    currentPage: 3,
  },
  // Sarah: PEER assignment evaluating David Johnson (not started)
  {
    assignmentId: 'asg-sarah-for-davidj',
    assessmentId: 'asm-davidj-cxo',
    respondentUserId: 'user-sarah',
    respondentType: 'PEER',
    relationship: 'Peer',
    status: 'NOT_STARTED',
    invitedAt: '2026-08-29T10:00:00Z',
    currentPage: 1,
  },
  // Elena: SELF assignment for her own assessment (98 answered, page 10 - 65%)
  {
    assignmentId: 'asg-elena-self',
    assessmentId: 'asm-elena-cxo',
    respondentUserId: 'user-elena',
    respondentType: 'SELF',
    status: 'IN_PROGRESS',
    invitedAt: '2026-08-22T08:00:00Z',
    startedAt: '2026-08-23T09:15:00Z',
    currentPage: 10,
  },
  // David Zhao: SELF assignment (COMPLETED 150)
  {
    assignmentId: 'asg-davidz-self',
    assessmentId: 'asm-davidz-cxo',
    respondentUserId: 'user-david-zhao',
    respondentType: 'SELF',
    status: 'COMPLETED',
    invitedAt: '2026-07-20T09:00:00Z',
    startedAt: '2026-07-21T10:00:00Z',
    completedAt: '2026-08-01T11:00:00Z',
    currentPage: 15,
  },
  // Priya Sharma: PEER for David Zhao (COMPLETED 150)
  {
    assignmentId: 'asg-priya-for-davidz',
    assessmentId: 'asm-davidz-cxo',
    respondentUserId: 'user-priya-sharma',
    respondentType: 'PEER',
    relationship: 'Direct Report',
    status: 'COMPLETED',
    invitedAt: '2026-07-21T10:00:00Z',
    startedAt: '2026-07-22T14:00:00Z',
    completedAt: '2026-07-28T16:00:00Z',
    currentPage: 15,
  },
  // Liam Patel: PEER for David Zhao (COMPLETED 150)
  {
    assignmentId: 'asg-liam-for-davidz',
    assessmentId: 'asm-davidz-cxo',
    respondentUserId: 'user-liam-patel',
    respondentType: 'PEER',
    relationship: 'Manager',
    status: 'COMPLETED',
    invitedAt: '2026-07-21T10:00:00Z',
    startedAt: '2026-07-23T09:00:00Z',
    completedAt: '2026-07-29T11:30:00Z',
    currentPage: 15,
  },
  // David Johnson: SELF assignment (not started)
  {
    assignmentId: 'asg-davidj-self',
    assessmentId: 'asm-davidj-cxo',
    respondentUserId: 'user-david-johnson',
    respondentType: 'SELF',
    status: 'NOT_STARTED',
    invitedAt: '2026-08-28T16:00:00Z',
    currentPage: 1,
  },
];

export const INITIAL_PEER_INVITATIONS: PeerInvitation[] = [
  // Alex's peers
  {
    invitationId: 'inv-1',
    assessmentId: 'asm-alex-cxo',
    subjectUserId: 'user-alex',
    respondentUserId: 'user-sarah',
    name: 'Sarah Ahmed',
    email: 'sarah@kindlytics.com',
    relationship: 'Peer',
    assignmentId: 'asg-sarah-for-alex',
    status: 'IN_PROGRESS',
    invitedAt: '2026-08-22T09:00:00Z',
  },
  {
    invitationId: 'inv-2',
    assessmentId: 'asm-alex-cxo',
    subjectUserId: 'user-alex',
    respondentUserId: 'user-david-chen',
    name: 'David Chen',
    email: 'david@company.com',
    relationship: 'Manager',
    assignmentId: 'asg-davidchen-for-alex',
    status: 'COMPLETED',
    invitedAt: '2026-08-21T12:00:00Z',
    completedAt: '2026-08-24T15:30:00Z',
  },
  {
    invitationId: 'inv-3',
    assessmentId: 'asm-alex-cxo',
    subjectUserId: 'user-alex',
    respondentUserId: 'user-michelle-wong',
    name: 'Michelle Wong',
    email: 'michelle@company.com',
    relationship: 'Direct Report',
    assignmentId: 'asg-michelle-for-alex',
    status: 'NOT_STARTED',
    invitedAt: '2026-08-24T14:00:00Z',
  },
  {
    invitationId: 'inv-4',
    assessmentId: 'asm-alex-cxo',
    subjectUserId: 'user-alex',
    respondentUserId: 'user-jordan',
    name: 'Jordan Hayes',
    email: 'jordan@company.com',
    relationship: 'Peer',
    assignmentId: 'asg-jordan-pending',
    status: 'INVITATION_SENT',
    invitedAt: '2026-08-25T11:00:00Z',
  },
  // David Zhao's peers (all completed for full composite profile)
  {
    invitationId: 'inv-5',
    assessmentId: 'asm-davidz-cxo',
    subjectUserId: 'user-david-zhao',
    respondentUserId: 'user-priya-sharma',
    name: 'Priya Sharma',
    email: 'priya.sharma@meridian.io',
    relationship: 'Direct Report',
    assignmentId: 'asg-priya-for-davidz',
    status: 'COMPLETED',
    invitedAt: '2026-07-21T10:00:00Z',
    completedAt: '2026-07-28T16:00:00Z',
  },
  {
    invitationId: 'inv-6',
    assessmentId: 'asm-davidz-cxo',
    subjectUserId: 'user-david-zhao',
    respondentUserId: 'user-liam-patel',
    name: 'Liam Patel',
    email: 'liam.patel@meridian.io',
    relationship: 'Manager',
    assignmentId: 'asg-liam-for-davidz',
    status: 'COMPLETED',
    invitedAt: '2026-07-21T10:00:00Z',
    completedAt: '2026-07-29T11:30:00Z',
  },
  // Elena's peers
  {
    invitationId: 'inv-7',
    assessmentId: 'asm-elena-cxo',
    subjectUserId: 'user-elena',
    respondentUserId: 'user-david-chen',
    name: 'David Chen',
    email: 'david@company.com',
    relationship: 'Peer',
    assignmentId: 'asg-davidchen-for-elena',
    status: 'IN_PROGRESS',
    invitedAt: '2026-08-24T10:00:00Z',
  },
];

// Helper to generate seed answers
export function generateInitialResponses(): ResponseRecord[] {
  const responses: ResponseRecord[] = [];

  // 1. Alex's SELF responses: 64 answered questions (matching page 7: 43% complete)
  for (let i = 0; i < Math.min(64, INITIAL_QUESTIONS.length); i++) {
    const q = INITIAL_QUESTIONS[i];
    if (!q) continue;
    const val = (i % 7 === 0 || i % 11 === 0) ? 'NO' : 'YES';
    responses.push({
      assessmentId: 'asm-alex-cxo',
      assignmentId: 'asg-alex-self',
      subjectUserId: 'user-alex',
      respondentUserId: 'user-alex',
      respondentType: 'SELF',
      questionId: q.questionId,
      responseValue: val,
      timestamp: '2026-08-22T14:00:00Z',
    });
  }

  // 2. Sarah's PEER responses for Alex: 32 completed (21% complete)
  for (let i = 0; i < Math.min(32, INITIAL_QUESTIONS.length); i++) {
    const q = INITIAL_QUESTIONS[i];
    if (!q) continue;
    const val = (i % 5 === 0) ? 'NO' : 'YES';
    responses.push({
      assessmentId: 'asm-alex-cxo',
      assignmentId: 'asg-sarah-for-alex',
      subjectUserId: 'user-alex',
      respondentUserId: 'user-sarah',
      respondentType: 'PEER',
      questionId: q.questionId,
      responseValue: val,
      timestamp: '2026-08-24T16:00:00Z',
    });
  }

  // 3. David Chen's PEER responses for Alex: 150 completed!
  for (let i = 0; i < Math.min(150, INITIAL_QUESTIONS.length); i++) {
    const q = INITIAL_QUESTIONS[i];
    if (!q) continue;
    const val = (i % 6 === 0) ? 'NO' : 'YES';
    responses.push({
      assessmentId: 'asm-alex-cxo',
      assignmentId: 'asg-davidchen-for-alex',
      subjectUserId: 'user-alex',
      respondentUserId: 'user-david-chen',
      respondentType: 'PEER',
      questionId: q.questionId,
      responseValue: val,
      timestamp: '2026-08-24T15:30:00Z',
    });
  }

  // 4. Sarah's own SELF responses: 25 completed (17% complete, Page 3)
  for (let i = 0; i < Math.min(25, INITIAL_QUESTIONS.length); i++) {
    const q = INITIAL_QUESTIONS[i];
    if (!q) continue;
    const val = (i % 4 === 0) ? 'NO' : 'YES';
    responses.push({
      assessmentId: 'asm-sarah-cxo',
      assignmentId: 'asg-sarah-self',
      subjectUserId: 'user-sarah',
      respondentUserId: 'user-sarah',
      respondentType: 'SELF',
      questionId: q.questionId,
      responseValue: val,
      timestamp: '2026-08-27T10:00:00Z',
    });
  }

  // 5. Elena's SELF responses: 98 completed (65% complete, Page 10)
  for (let i = 0; i < Math.min(98, INITIAL_QUESTIONS.length); i++) {
    const q = INITIAL_QUESTIONS[i];
    if (!q) continue;
    const val = (i % 8 === 0 || i % 13 === 0) ? 'NO' : 'YES';
    responses.push({
      assessmentId: 'asm-elena-cxo',
      assignmentId: 'asg-elena-self',
      subjectUserId: 'user-elena',
      respondentUserId: 'user-elena',
      respondentType: 'SELF',
      questionId: q.questionId,
      responseValue: val,
      timestamp: '2026-08-23T12:00:00Z',
    });
  }

  // 6. David Zhao's SELF responses: 150 completed (100% complete!)
  for (let i = 0; i < Math.min(150, INITIAL_QUESTIONS.length); i++) {
    const q = INITIAL_QUESTIONS[i];
    if (!q) continue;
    // High executive performer: strategic, decisive, occasional candid humility
    const val = (i % 9 === 0 || i % 17 === 0) ? 'NO' : 'YES';
    responses.push({
      assessmentId: 'asm-davidz-cxo',
      assignmentId: 'asg-davidz-self',
      subjectUserId: 'user-david-zhao',
      respondentUserId: 'user-david-zhao',
      respondentType: 'SELF',
      questionId: q.questionId,
      responseValue: val,
      timestamp: '2026-08-01T11:00:00Z',
    });
  }

  // 7. Priya Sharma PEER responses for David Zhao: 150 completed
  for (let i = 0; i < Math.min(150, INITIAL_QUESTIONS.length); i++) {
    const q = INITIAL_QUESTIONS[i];
    if (!q) continue;
    const val = (i % 7 === 0 || i % 19 === 0) ? 'NO' : 'YES';
    responses.push({
      assessmentId: 'asm-davidz-cxo',
      assignmentId: 'asg-priya-for-davidz',
      subjectUserId: 'user-david-zhao',
      respondentUserId: 'user-priya-sharma',
      respondentType: 'PEER',
      questionId: q.questionId,
      responseValue: val,
      timestamp: '2026-07-28T16:00:00Z',
    });
  }

  // 8. Liam Patel PEER responses for David Zhao: 150 completed
  for (let i = 0; i < Math.min(150, INITIAL_QUESTIONS.length); i++) {
    const q = INITIAL_QUESTIONS[i];
    if (!q) continue;
    const val = (i % 6 === 0 || i % 23 === 0) ? 'NO' : 'YES';
    responses.push({
      assessmentId: 'asm-davidz-cxo',
      assignmentId: 'asg-liam-for-davidz',
      subjectUserId: 'user-david-zhao',
      respondentUserId: 'user-liam-patel',
      respondentType: 'PEER',
      questionId: q.questionId,
      responseValue: val,
      timestamp: '2026-07-29T11:30:00Z',
    });
  }

  return responses;
}


export enum UserRole {
  ADMIN = 'ADMIN',
  USER = 'USER'
}

export enum ElectionStatus {
  LIVE = 'LIVE',
  ENDED = 'ENDED'
}

export interface Candidate {
  id: string;
  name: string;
  party: string;
  votes: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  aadhaar?: string;
  pan?: string;
  voterId?: string;
}

export interface Election {
  id: string;
  title: string;
  description: string;
  status: ElectionStatus;
  candidates: Candidate[];
  winnerId?: string;
  createdAt: number;
}

export interface VoteRecord {
  id: string;
  userId: string;
  electionId: string;
  candidateId: string;
  timestamp: number;
}

export interface IdentityRegistry {
  aadhaar: string[];
  pan: string[];
  voterId: string[];
}

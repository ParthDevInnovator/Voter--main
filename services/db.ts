import {
  User,
  Election,
  VoteRecord,
  UserRole,
  ElectionStatus,
  Candidate
} from "../types";

const STORAGE_KEYS = {
  USERS: "vote_sys_users",
  ELECTIONS: "vote_sys_elections",
  VOTES: "vote_sys_votes",
  IDENTITIES: "vote_sys_identities",
  SEED_VERSION: "vote_sys_seed_version"
};

// 🔁 CHANGE THIS VALUE WHENEVER YOU UPDATE SAMPLE DATA
const SEED_VERSION = "v2";

class MockDB {
  private static instance: MockDB;

  private constructor() {
    if (typeof window !== "undefined") {
      this.initialize();
    }
  }

  public static getInstance(): MockDB {
    if (!MockDB.instance) {
      MockDB.instance = new MockDB();
    }
    return MockDB.instance;
  }

  private initialize() {
    const storedVersion = localStorage.getItem(STORAGE_KEYS.SEED_VERSION);

    if (storedVersion !== SEED_VERSION) {
      // 🔥 RESET ALL MOCK DATA (DEV ONLY)
      localStorage.removeItem(STORAGE_KEYS.USERS);
      localStorage.removeItem(STORAGE_KEYS.ELECTIONS);
      localStorage.removeItem(STORAGE_KEYS.VOTES);
      localStorage.removeItem(STORAGE_KEYS.IDENTITIES);

      // ---------- USERS ----------
      const admin: User = {
        id: "admin-1",
        name: "System Admin",
        email: "admin@securevote.com",
        password: "password123",
        role: UserRole.ADMIN
      };

      localStorage.setItem(
        STORAGE_KEYS.USERS,
        JSON.stringify([admin])
      );

      // ---------- ELECTIONS ----------
      const elections: Election[] = [
        {
          id: "e-1",
          title: "General Presidential Election 2024",
          description: "The primary election to select the next national leader.",
          status: ElectionStatus.LIVE,
          candidates: [
            {
              id: "c-1",
              name: "Yagnik Patel",
              party: "Innovation Party",
              votes: 0
            },
            {
              id: "c-2",
              name: "Shivam Sharma",
              party: "Heritage Union",
              votes: 0
            },
            {
              id: "c-3",
              name: "Yash Mehta",
              party: "Green Future",
              votes: 0
            }
          ],
          createdAt: Date.now()
        }
      ];

      localStorage.setItem(
        STORAGE_KEYS.ELECTIONS,
        JSON.stringify(elections)
      );

      // ---------- VOTES ----------
      localStorage.setItem(
        STORAGE_KEYS.VOTES,
        JSON.stringify([])
      );

      // ---------- IDENTITIES ----------
      localStorage.setItem(
        STORAGE_KEYS.IDENTITIES,
        JSON.stringify({
          aadhaar: [],
          pan: [],
          voterId: []
        })
      );

      // Save seed version
      localStorage.setItem(
        STORAGE_KEYS.SEED_VERSION,
        SEED_VERSION
      );
    }
  }

  // ---------- HELPERS ----------
  private get<T>(key: string): T[] {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  }

  private set<T>(key: string, data: T[]): void {
    localStorage.setItem(key, JSON.stringify(data));
  }

  // ---------- USERS ----------
  getUsers(): User[] {
    return this.get<User>(STORAGE_KEYS.USERS);
  }

  addUser(user: User): void {
    const users = this.getUsers();
    users.push(user);
    this.set(STORAGE_KEYS.USERS, users);
  }

  // ---------- ELECTIONS ----------
  getElections(): Election[] {
    return this.get<Election>(STORAGE_KEYS.ELECTIONS);
  }

  updateElection(updated: Election): void {
    const elections = this.getElections();
    const index = elections.findIndex(e => e.id === updated.id);
    if (index !== -1) {
      elections[index] = updated;
      this.set(STORAGE_KEYS.ELECTIONS, elections);
    }
  }

  // ---------- VOTES ----------
  getVotes(): VoteRecord[] {
    return this.get<VoteRecord>(STORAGE_KEYS.VOTES);
  }

  addVote(vote: VoteRecord): void {
    const votes = this.getVotes();
    votes.push(vote);
    this.set(STORAGE_KEYS.VOTES, votes);

    const elections = this.getElections();
    const election = elections.find(e => e.id === vote.electionId);

    if (election) {
      const candidate = election.candidates.find(
        c => c.id === vote.candidateId
      );
      if (candidate) {
        candidate.votes += 1;
        this.updateElection(election);
      }
    }
  }

  // ---------- IDENTITIES ----------
  getIdentities() {
    return JSON.parse(
      localStorage.getItem(STORAGE_KEYS.IDENTITIES) ||
        '{"aadhaar":[],"pan":[],"voterId":[]}'
    );
  }

  registerIdentities(
    aadhaar: string,
    pan: string,
    voterId: string
  ): void {
    const ids = this.getIdentities();
    ids.aadhaar.push(aadhaar);
    ids.pan.push(pan);
    ids.voterId.push(voterId);
    localStorage.setItem(
      STORAGE_KEYS.IDENTITIES,
      JSON.stringify(ids)
    );
  }
}

export const db = MockDB.getInstance();

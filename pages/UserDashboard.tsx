
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { db } from '../services/db';
import { User, Election, ElectionStatus } from '../types';

interface UserDashboardProps {
  user: User;
}

const UserDashboard: React.FC<UserDashboardProps> = ({ user }) => {
  const [elections, setElections] = useState<Election[]>([]);
  const [votedIds, setVotedIds] = useState<string[]>([]);

  useEffect(() => {
    const allElections = db.getElections();
    setElections(allElections);

    const votes = db.getVotes();
    const userVoted = votes.filter(v => v.userId === user.id).map(v => v.electionId);
    setVotedIds(userVoted);
  }, [user.id]);

  const liveElections = elections.filter(e => e.status === ElectionStatus.LIVE);
  const endedElections = elections.filter(e => e.status === ElectionStatus.ENDED);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-10">
        <h1 className="text-3xl font-extrabold text-slate-900">Voter Dashboard</h1>
        <p className="text-slate-600 mt-2">Welcome, {user.name}. Participate in active elections below.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Active Elections */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            <h2 className="text-xl font-bold text-slate-800">Live Elections</h2>
          </div>

          {liveElections.length === 0 ? (
            <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center shadow-sm">
              <i className="fas fa-inbox text-slate-300 text-4xl mb-4"></i>
              <p className="text-slate-500">No elections are currently live.</p>
            </div>
          ) : (
            liveElections.map(election => (
              <div key={election.id} className="bg-white rounded-2xl border border-slate-200 p-6 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-slate-800">{election.title}</h3>
                    <p className="text-slate-500 text-sm mt-1">{election.description}</p>
                  </div>
                  {votedIds.includes(election.id) ? (
                    <span className="bg-green-100 text-green-700 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
                      <i className="fas fa-check-circle"></i> Voted
                    </span>
                  ) : (
                    <span className="bg-indigo-100 text-indigo-700 text-xs font-bold px-3 py-1 rounded-full">Active</span>
                  )}
                </div>

                <div className="flex items-center justify-between mt-6">
                  <div className="flex items-center gap-4 text-sm text-slate-500">
                    <span className="flex items-center gap-1">
                      <i className="fas fa-users"></i> {election.candidates.length} Candidates
                    </span>
                  </div>
                  {votedIds.includes(election.id) ? (
                    <button disabled className="bg-slate-100 text-slate-400 px-6 py-2 rounded-lg text-sm font-bold cursor-not-allowed">
                      Vote Submitted
                    </button>
                  ) : (
                    <Link 
                      to={`/vote/${election.id}`}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-2 rounded-lg text-sm font-bold shadow-sm transition-all"
                    >
                      Cast Vote
                    </Link>
                  )}
                </div>
              </div>
            ))
          )}

          {/* Past Elections */}
          {endedElections.length > 0 && (
            <div className="mt-12">
              <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                <i className="fas fa-history text-slate-400"></i> Past Elections
              </h2>
              <div className="space-y-4">
                {endedElections.map(election => (
                  <div key={election.id} className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-slate-700">{election.title}</h4>
                      <p className="text-xs text-slate-500 mt-1">Concluded on {new Date(election.createdAt).toLocaleDateString()}</p>
                    </div>
                    <Link 
                      to={`/results/${election.id}`}
                      className="text-indigo-600 text-sm font-bold hover:underline flex items-center gap-1"
                    >
                      View Results <i className="fas fa-arrow-right text-xs"></i>
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Voter Stats Sidebar */}
        <div className="space-y-6">
          <div className="bg-indigo-600 rounded-2xl p-6 text-white shadow-lg shadow-indigo-100">
            <h3 className="font-bold text-lg mb-4">Your Voting Power</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center pb-4 border-b border-indigo-500/50">
                <span className="text-indigo-100 text-sm">Status</span>
                <span className="font-bold px-2 py-0.5 bg-indigo-400 rounded text-xs">Verified</span>
              </div>
              <div className="flex justify-between items-center pb-4 border-b border-indigo-500/50">
                <span className="text-indigo-100 text-sm">Votes Cast</span>
                <span className="font-bold text-xl">{votedIds.length}</span>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6">
            <h3 className="font-bold text-slate-800 mb-4">Election Safety</h3>
            <ul className="space-y-3 text-sm text-slate-600">
              <li className="flex gap-2">
                <i className="fas fa-shield-alt text-indigo-500 mt-1"></i>
                <span>All votes are encrypted and anonymous.</span>
              </li>
              <li className="flex gap-2">
                <i className="fas fa-id-card text-indigo-500 mt-1"></i>
                <span>Triple-ID verification prevents identity fraud.</span>
              </li>
              <li className="flex gap-2">
                <i className="fas fa-clock text-indigo-500 mt-1"></i>
                <span>Results are only visible after verification.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;

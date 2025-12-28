
import React, { useState, useEffect } from 'react';
import { db } from '../services/db';
import { User, Election, ElectionStatus } from '../types';

const AdminDashboard: React.FC = () => {
  const [elections, setElections] = useState<Election[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [activeTab, setActiveTab] = useState<'elections' | 'users'>('elections');

  useEffect(() => {
    setElections(db.getElections());
    setUsers(db.getUsers());
  }, []);

  const handleEndElection = (id: string) => {
    const election = elections.find(e => e.id === id);
    if (!election) return;

    // Determine winner
    let winner = election.candidates[0];
    election.candidates.forEach(c => {
      if (c.votes > winner.votes) winner = c;
    });

    const updated: Election = {
      ...election,
      status: ElectionStatus.ENDED,
      winnerId: winner.id
    };

    db.updateElection(updated);
    setElections(db.getElections());
  };

  const totalVotes = db.getVotes().length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Admin Control Panel</h1>
          <p className="text-slate-500 mt-1">Manage platform security and election integrity.</p>
        </div>
        <div className="flex gap-4">
          <div className="bg-white px-4 py-2 rounded-xl border border-slate-200 text-center">
            <span className="block text-xs font-bold text-slate-400 uppercase">Total Users</span>
            <span className="text-xl font-bold text-slate-800">{users.length}</span>
          </div>
          <div className="bg-white px-4 py-2 rounded-xl border border-slate-200 text-center">
            <span className="block text-xs font-bold text-slate-400 uppercase">Votes Cast</span>
            <span className="text-xl font-bold text-indigo-600">{totalVotes}</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 mb-8">
        <button 
          onClick={() => setActiveTab('elections')}
          className={`px-6 py-3 font-bold text-sm transition-all ${activeTab === 'elections' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
        >
          Elections
        </button>
        <button 
          onClick={() => setActiveTab('users')}
          className={`px-6 py-3 font-bold text-sm transition-all ${activeTab === 'users' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
        >
          User Management
        </button>
      </div>

      {activeTab === 'elections' ? (
        <div className="space-y-6">
          {elections.map(election => (
            <div key={election.id} className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
              <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <h3 className="font-bold text-slate-800">{election.title}</h3>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                    election.status === ElectionStatus.LIVE ? 'bg-green-100 text-green-700' : 'bg-slate-200 text-slate-600'
                  }`}>
                    {election.status}
                  </span>
                </div>
                {election.status === ElectionStatus.LIVE && (
                  <button 
                    onClick={() => handleEndElection(election.id)}
                    className="bg-red-500 hover:bg-red-600 text-white px-4 py-1.5 rounded-lg text-xs font-bold shadow-sm shadow-red-100 transition-all"
                  >
                    End Election
                  </button>
                )}
              </div>
              
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {election.candidates.map(candidate => (
                    <div key={candidate.id} className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-xs font-bold text-slate-400 uppercase">{candidate.party}</span>
                        {election.winnerId === candidate.id && (
                          <span className="bg-amber-100 text-amber-700 p-1 rounded-full text-[10px]">
                            <i className="fas fa-crown"></i>
                          </span>
                        )}
                      </div>
                      <p className="font-bold text-slate-800">{candidate.name}</p>
                      <div className="mt-4 flex items-end justify-between">
                        <span className="text-2xl font-black text-slate-900">{candidate.votes}</span>
                        <span className="text-xs text-slate-400">Total Votes</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">Name</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">Email</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">Role</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">ID Verified</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map(u => (
                <tr key={u.id}>
                  <td className="px-6 py-4 text-sm font-semibold text-slate-700">{u.name}</td>
                  <td className="px-6 py-4 text-sm text-slate-500">{u.email}</td>
                  <td className="px-6 py-4">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                      u.role === 'ADMIN' ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <i className="fas fa-check-circle text-green-500 text-sm"></i>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;

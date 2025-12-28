
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { db } from '../services/db';
import { Election, ElectionStatus, Candidate } from '../types';
import { getElectionInsight } from '../services/geminiService';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const ResultsPage: React.FC = () => {
  const { electionId } = useParams<{ electionId: string }>();
  const navigate = useNavigate();
  const [election, setElection] = useState<Election | null>(null);
  const [insight, setInsight] = useState<string>('Analyzing results...');
  const [loadingInsight, setLoadingInsight] = useState(true);

  useEffect(() => {
    const allElections = db.getElections();
    const found = allElections.find(e => e.id === electionId);
    
    if (!found) {
      navigate('/dashboard');
      return;
    }

    if (found.status === ElectionStatus.LIVE) {
      navigate('/dashboard');
      return;
    }

    setElection(found);

    // Fetch AI Insight
    getElectionInsight(found).then(res => {
      setInsight(res);
      setLoadingInsight(false);
    });
  }, [electionId, navigate]);

  if (!election) return null;

  const totalVotes = election.candidates.reduce((sum, c) => sum + c.votes, 0);
  const sortedCandidates = [...election.candidates].sort((a, b) => b.votes - a.votes);
  const winner = sortedCandidates[0];

  const chartData = election.candidates.map(c => ({
    name: c.name,
    votes: c.votes
  }));

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="flex items-center gap-4 mb-8">
        <button 
          onClick={() => navigate(-1)}
          className="bg-white border border-slate-200 p-2 rounded-lg text-slate-500 hover:text-indigo-600 transition-colors"
        >
          <i className="fas fa-arrow-left"></i>
        </button>
        <div>
          <h1 className="text-3xl font-black text-slate-900">Election Results</h1>
          <p className="text-slate-500">Official verified final count.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Results */}
        <div className="lg:col-span-2 space-y-8">
          {/* Winner Card */}
          <div className="bg-gradient-to-br from-indigo-600 to-blue-700 rounded-3xl p-8 text-white shadow-2xl shadow-indigo-200 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-10">
              <i className="fas fa-trophy text-9xl"></i>
            </div>
            
            <span className="bg-white/20 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest border border-white/30">Declared Winner</span>
            <h2 className="text-4xl font-black mt-4">{winner.name}</h2>
            <p className="text-xl text-indigo-100 opacity-80 mt-1">{winner.party}</p>
            
            <div className="mt-8 flex gap-8">
              <div>
                <span className="block text-indigo-200 text-xs font-bold uppercase">Candidate Votes</span>
                <span className="text-3xl font-black">{winner.votes}</span>
              </div>
              <div>
                <span className="block text-indigo-200 text-xs font-bold uppercase">Popular Share</span>
                <span className="text-3xl font-black">{totalVotes > 0 ? ((winner.votes / totalVotes) * 100).toFixed(1) : 0}%</span>
              </div>
            </div>
          </div>

          {/* Visualization */}
          <div className="bg-white border border-slate-200 rounded-3xl p-8">
            <h3 className="text-lg font-bold text-slate-800 mb-8">Vote Distribution</h3>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                  <Tooltip 
                    cursor={{fill: '#f8fafc'}}
                    contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                  />
                  <Bar dataKey="votes" radius={[8, 8, 0, 0]} barSize={40}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.name === winner.name ? '#4f46e5' : '#cbd5e1'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Sidebar Insights */}
        <div className="space-y-6">
          <div className="bg-amber-50 border border-amber-100 rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <i className="fas fa-robot text-amber-600"></i>
              <h3 className="font-bold text-amber-900">Virtual Officer Insight</h3>
            </div>
            {loadingInsight ? (
              <div className="space-y-2 animate-pulse">
                <div className="h-4 bg-amber-200/50 rounded w-full"></div>
                <div className="h-4 bg-amber-200/50 rounded w-5/6"></div>
                <div className="h-4 bg-amber-200/50 rounded w-4/6"></div>
              </div>
            ) : (
              <p className="text-amber-800 text-sm leading-relaxed italic">
                "{insight}"
              </p>
            )}
            <div className="mt-4 pt-4 border-t border-amber-200/30 flex items-center justify-between">
              <span className="text-[10px] text-amber-600 font-bold uppercase">Model: Gemini 3 Flash</span>
              <span className="text-[10px] text-amber-600 font-bold uppercase">Confidence: High</span>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6">
            <h3 className="font-bold text-slate-800 mb-6">Full Scoreboard</h3>
            <div className="space-y-6">
              {sortedCandidates.map((candidate, idx) => (
                <div key={candidate.id} className="relative">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-bold text-slate-700">{candidate.name}</span>
                    <span className="text-sm font-bold text-slate-900">{candidate.votes}</span>
                  </div>
                  <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${idx === 0 ? 'bg-indigo-600' : 'bg-slate-300'}`}
                      style={{ width: `${totalVotes > 0 ? (candidate.votes / totalVotes) * 100 : 0}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-6 bg-slate-50 border border-slate-200 rounded-2xl text-center">
            <i className="fas fa-stamp text-slate-300 text-2xl mb-2"></i>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Verified & Certified Digital Result</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultsPage;

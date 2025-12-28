
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { db } from '../services/db';
import { User, Election, Candidate } from '../types';

interface VotePageProps {
  user: User;
}

const VotePage: React.FC<VotePageProps> = ({ user }) => {
  const { electionId } = useParams<{ electionId: string }>();
  const navigate = useNavigate();
  const [election, setElection] = useState<Election | null>(null);
  const [selectedCandidate, setSelectedCandidate] = useState<string>('');
  const [aadhaar, setAadhaar] = useState('');
  const [pan, setPan] = useState('');
  const [voterId, setVoterId] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const allElections = db.getElections();
    const found = allElections.find(e => e.id === electionId);
    if (!found) {
      navigate('/dashboard');
    } else {
      setElection(found);
    }
  }, [electionId, navigate]);

  const validateIDs = () => {
    const identities = db.getIdentities();
    
    // Aadhaar check
    if (identities.aadhaar.includes(aadhaar)) return "Aadhaar Card already used for a vote.";
    if (!/^\d{12}$/.test(aadhaar)) return "Aadhaar must be exactly 12 digits.";

    // PAN check
    if (identities.pan.includes(pan.toUpperCase())) return "PAN Card already used for a vote.";
    if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(pan.toUpperCase())) return "Invalid PAN format (ABCDE1234F).";

    // Voter ID check
    if (identities.voterId.includes(voterId.toUpperCase())) return "Voter ID already used for a vote.";
    if (voterId.length < 5) return "Invalid Voter ID length.";

    return null;
  };

  const handleVote = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!selectedCandidate) {
      setError('Please select a candidate');
      return;
    }

    const validationError = validateIDs();
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsSubmitting(true);
    
    // Simulate processing
    setTimeout(() => {
      db.addVote({
        id: `v-${Date.now()}`,
        userId: user.id,
        electionId: electionId!,
        candidateId: selectedCandidate,
        timestamp: Date.now()
      });

      db.registerIdentities(aadhaar, pan.toUpperCase(), voterId.toUpperCase());
      
      setIsSubmitting(false);
      navigate('/dashboard');
    }, 1500);
  };

  if (!election) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100">
        <div className="bg-indigo-600 px-8 py-10 text-white text-center">
          <h1 className="text-3xl font-extrabold">{election.title}</h1>
          <p className="mt-2 text-indigo-100 opacity-90">Verify your identity and cast your confidential vote.</p>
        </div>

        <form onSubmit={handleVote} className="p-8">
          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-8 rounded-lg flex items-center gap-3">
              <i className="fas fa-exclamation-triangle text-red-500"></i>
              <p className="text-red-700 text-sm font-medium">{error}</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            {/* Candidate Selection */}
            <div>
              <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                <i className="fas fa-user-check text-indigo-500"></i> 1. Select Candidate
              </h2>
              <div className="space-y-4">
                {election.candidates.map(candidate => (
                  <label 
                    key={candidate.id}
                    className={`block p-4 border-2 rounded-2xl cursor-pointer transition-all ${
                      selectedCandidate === candidate.id 
                      ? 'border-indigo-600 bg-indigo-50 shadow-sm' 
                      : 'border-slate-100 hover:border-slate-200 bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <input 
                        type="radio" 
                        name="candidate" 
                        value={candidate.id}
                        checked={selectedCandidate === candidate.id}
                        onChange={(e) => setSelectedCandidate(e.target.value)}
                        className="w-5 h-5 text-indigo-600 focus:ring-indigo-500"
                      />
                      <div>
                        <p className="font-bold text-slate-800">{candidate.name}</p>
                        <p className="text-sm text-slate-500">{candidate.party}</p>
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* ID Verification */}
            <div>
              <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                <i className="fas fa-fingerprint text-indigo-500"></i> 2. Identity Verification
              </h2>
              <p className="text-xs text-slate-400 mb-6 uppercase tracking-widest font-bold">Required Documents</p>
              
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-slate-600 mb-2">Aadhaar Card (12 Digits)</label>
                  <input 
                    type="text" 
                    required
                    maxLength={12}
                    value={aadhaar}
                    onChange={(e) => setAadhaar(e.target.value.replace(/\D/g, ''))}
                    placeholder="0000 0000 0000"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-600 mb-2">PAN Card Number</label>
                  <input 
                    type="text" 
                    required
                    maxLength={10}
                    value={pan}
                    onChange={(e) => setPan(e.target.value.toUpperCase())}
                    placeholder="ABCDE1234F"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-600 mb-2">Voter ID Number</label>
                  <input 
                    type="text" 
                    required
                    value={voterId}
                    onChange={(e) => setVoterId(e.target.value.toUpperCase())}
                    placeholder="EPIC/00000/000"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-12 pt-8 border-t border-slate-100 flex flex-col items-center">
            <p className="text-slate-500 text-xs text-center max-w-lg mb-6">
              By clicking "Submit Secure Vote", you verify that the information provided is accurate. 
              Duplicate voting or identity theft is a punishable offense.
            </p>
            <button 
              type="submit"
              disabled={isSubmitting}
              className={`w-full max-w-sm py-4 rounded-2xl text-white font-extrabold text-lg shadow-xl transition-all transform hover:-translate-y-1 ${
                isSubmitting ? 'bg-indigo-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200'
              }`}
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center gap-2">
                  <i className="fas fa-circle-notch fa-spin"></i> Encrypting Vote...
                </span>
              ) : 'Submit Secure Vote'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default VotePage;

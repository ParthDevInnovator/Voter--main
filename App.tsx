
import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { User, UserRole } from './types';
import Login from './pages/Login';
import Register from './pages/Register';
import UserDashboard from './pages/UserDashboard';
import AdminDashboard from './pages/AdminDashboard';
import VotePage from './pages/VotePage';
import ResultsPage from './pages/ResultsPage';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('current_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLogin = (userData: User) => {
    setUser(userData);
    localStorage.setItem('current_user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('current_user');
  };

  return (
    <Router>
      <div className="min-h-screen bg-slate-50 flex flex-col">
        {/* Navigation */}
        <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16 items-center">
              <Link to="/" className="flex items-center gap-2 group">
                <div className="bg-indigo-600 p-2 rounded-lg group-hover:bg-indigo-700 transition-colors">
                  <i className="fas fa-vote-yea text-white text-xl"></i>
                </div>
                <span className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-blue-500 bg-clip-text text-transparent">
                  SecureVote
                </span>
              </Link>

              <div className="flex items-center gap-4">
                {user ? (
                  <>
                    <div className="hidden md:flex flex-col text-right">
                      <span className="text-sm font-semibold text-slate-700">{user.name}</span>
                      <span className="text-xs text-slate-500 uppercase tracking-wider">{user.role}</span>
                    </div>
                    <button 
                      onClick={handleLogout}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-600 px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
                    >
                      <i className="fas fa-sign-out-alt"></i>
                      Logout
                    </button>
                  </>
                ) : (
                  <Link 
                    to="/login"
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-lg text-sm font-medium shadow-sm transition-all"
                  >
                    Login
                  </Link>
                )}
              </div>
            </div>
          </div>
        </nav>

        {/* Main Content */}
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={
              user ? (
                user.role === UserRole.ADMIN ? <Navigate to="/admin" /> : <Navigate to="/dashboard" />
              ) : (
                <Navigate to="/login" />
              )
            } />
            <Route path="/login" element={!user ? <Login onLogin={handleLogin} /> : <Navigate to="/" />} />
            <Route path="/register" element={!user ? <Register onLogin={handleLogin} /> : <Navigate to="/" />} />
            
            {/* User Routes */}
            <Route path="/dashboard" element={user && user.role === UserRole.USER ? <UserDashboard user={user} /> : <Navigate to="/login" />} />
            <Route path="/vote/:electionId" element={user && user.role === UserRole.USER ? <VotePage user={user} /> : <Navigate to="/login" />} />
            <Route path="/results/:electionId" element={user ? <ResultsPage /> : <Navigate to="/login" />} />

            {/* Admin Routes */}
            <Route path="/admin" element={user && user.role === UserRole.ADMIN ? <AdminDashboard /> : <Navigate to="/login" />} />
          </Routes>
        </main>

        <footer className="bg-white border-t border-slate-200 py-8">
          <div className="max-w-7xl mx-auto px-4 text-center">
            <p className="text-slate-500 text-sm">© 2024 SecureVote Identity-Verified Voting Platform. Government Standard Security.</p>
          </div>
        </footer>
      </div>
    </Router>
  );
};

export default App;

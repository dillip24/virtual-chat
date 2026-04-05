import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Join = () => {
  const [name, setName] = useState('');
  const navigate = useNavigate();

  const handleJoin = (e) => {
    e.preventDefault();
    if (name.trim()) {
      // Navigate to the cosmos and pass the name in state
      navigate('/cosmos', { state: { username: name } });
    }
  };

  return (
    <div className="h-screen w-full bg-black flex items-center justify-center font-mono">
      <div className="p-8 border-2 border-cyan-500 bg-slate-900/50 shadow-[0_0_30px_rgba(6,182,212,0.2)] text-center max-w-sm w-full">
        <h1 className="text-cyan-400 text-2xl mb-6 uppercase tracking-widest animate-pulse">
          Station Entry
        </h1>
        <form onSubmit={handleJoin}>
          <input
            type="text"
            placeholder="ENTER CREWMATE ID..."
            className="w-full bg-black border border-cyan-800 p-3 mb-6 text-cyan-300 focus:outline-none focus:border-cyan-400 uppercase"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <button 
            type="submit"
            className="w-full py-3 bg-cyan-600 hover:bg-cyan-500 text-white font-bold uppercase transition-colors"
          >
            Enter Cosmos
          </button>
        </form>
      </div>
    </div>
  );
};

export default Join;
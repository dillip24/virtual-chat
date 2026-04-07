import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Join = () => {
  const [name, setName] = useState('');

  const navigate = useNavigate();

  const handleJoin = (e) => {
    e.preventDefault();
    if (name.trim()) {
      navigate('/cosmos', { state: { username: name } });
    }
  };

  return (
    <div className="h-screen w-full bg-black flex items-center justify-center font-mono overflow-hidden">
      {/* Subtle background glow */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-cyan-500 rounded-full mix-blend-multiply filter blur-3xl animate-pulse"></div>
      </div>

      {/* Minimal box */}
      <div className="relative z-10 w-96 bg-slate-950/80 backdrop-blur-xl rounded-2xl border border-cyan-500/30 p-8 shadow-2xl shadow-cyan-500/10">
        {/* Title */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-cyan-400 uppercase tracking-wide">
            COSMOS
          </h1>
          <p className="text-cyan-400/60 text-xs uppercase tracking-widest mt-2">Enter the void</p>
        </div>

        {/* Form */}
        <form onSubmit={handleJoin} className="space-y-6">
          {/* Input */}
          <div>
            <input
              type="text"
              placeholder="Your ID"
              className="w-full bg-black/40 border border-cyan-500/30 rounded-lg px-4 py-3 text-cyan-300 placeholder-cyan-600/40 focus:outline-none focus:border-cyan-400/70 transition-colors uppercase text-sm tracking-wide"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              maxLength={20}
              autoFocus
            />
          </div>

          {/* Button */}
          <button
            type="submit"
            disabled={!name.trim()}
            className="w-full py-3 bg-cyan-600 hover:bg-cyan-500 disabled:bg-cyan-700/50 disabled:cursor-not-allowed text-white font-bold uppercase text-sm tracking-wider rounded-lg transition-all duration-200"
          >
            ENTER
          </button>
        </form>

        {/* Divider */}
        <div className="my-6 border-t border-cyan-500/20"></div>

        {/* Footer */}
        <p className="text-center text-cyan-400/50 text-xs uppercase tracking-wider">Use WASD to move · Chat when near</p>
      </div>
    </div>
  );
};

export default Join;
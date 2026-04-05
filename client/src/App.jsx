import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Join from './pages/join';
import Cosmos from './pages/Cosmos';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Join />} />
        <Route path="/cosmos" element={<Cosmos />} />
      </Routes>
    </BrowserRouter>
  );
}

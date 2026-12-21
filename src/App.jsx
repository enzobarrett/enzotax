import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { WorksheetRoute } from './components/WorksheetRoute';

export default function App() {
  return (
      <BrowserRouter>
        <Routes>
          <Route path="/:pub/:ws" element={<WorksheetRoute />} />
          <Route path="*" element={<Navigate to="/pub523/ws2" replace />} />
        </Routes>
      </BrowserRouter>
  );
}

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import FolderView from './components/FolderView';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/root" replace />} />
        <Route path="/*" element={<Layout />}>
          <Route path="*" element={<FolderView />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;

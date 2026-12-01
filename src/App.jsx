import { Routes, Route } from 'react-router-dom';
import Layout from './layout/Layout.jsx';
import Home from './pages/Home.jsx';
import Productos from './pages/Productos.jsx';
import Contactos from './pages/Contactos.jsx';
import Admin from './pages/Admin.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="productos" element={<Productos />} />
        <Route path="contactos" element={<Contactos />} />
        <Route path="admin" element={<Admin />} />
      </Route>
    </Routes>
  );
}

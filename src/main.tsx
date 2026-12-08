import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { applyThemeToDocument, getSavedThemeMode } from './utils/theme';

applyThemeToDocument(getSavedThemeMode());

createRoot(document.getElementById('root')!).render(<App />);

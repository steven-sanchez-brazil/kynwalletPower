import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@/ui/styles/tokens.css';
import '@/ui/styles/global.css';
import { App } from './App';
import { createComposition } from './composition';

const { authenticate, registerUser } = createComposition({
  demoUsers: import.meta.env.VITE_DEMO_USERS,
});

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <StrictMode>
      <App authenticate={authenticate} registerUser={registerUser} />
    </StrictMode>,
  );
}

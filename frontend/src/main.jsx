/* ============================================================
   EXPLANATION: main.jsx is React's entry point.
   
   The component tree shows our provider nesting:
   
   <BrowserRouter>            ← Enables React Router
     <ThemeProvider>          ← Wraps app with ThemeContext
       <AuthProvider>         ← Wraps app with AuthContext
         <App />              ← Contains Routes + Navbar
       </AuthProvider>
     </ThemeProvider>
   </BrowserRouter>
   
   Why this order?
   - BrowserRouter must be outermost for routing to work
   - ThemeProvider doesn't depend on auth state
   - AuthProvider needs to be inside BrowserRouter (for Navigate to work)
   - App is the innermost consumer of both contexts
   ============================================================ */

import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  </React.StrictMode>
);

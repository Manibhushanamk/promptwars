import React from 'react';
import { Route, Switch } from 'wouter';
import { Navigation } from './components/Navigation';
import { Home } from './pages/Home';
import { Analyze } from './pages/Analyze';
import { Results } from './pages/Results';
import { Feed } from './pages/Feed';
import { Role } from './pages/Role';
import { Learn } from './pages/Learn';

export default function App() {
  return (
    <div style={{ background: 'var(--ink)', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navigation />
      
      <main className="flex-1 flex flex-col">
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/analyze" component={Analyze} />
          <Route path="/results" component={Results} />
          <Route path="/feed" component={Feed} />
          <Route path="/role" component={Role} />
          <Route path="/learn" component={Learn} />
          <Route>
            <div className="flex-1 flex items-center justify-center">
              <h1 className="text-4xl text-gray-500 font-bold">404 - NOT FOUND</h1>
            </div>
          </Route>
        </Switch>
      </main>

      <footer style={{ borderTop: '1px solid var(--border)' }}>
        <div className="page-width py-6 flex items-center justify-between">
          <p className="text-xs" style={{ color: 'var(--dim)' }}>Prompt Wars — The Algorithm Knows You Too Well</p>
          <p className="text-xs" style={{ color: 'var(--dim)' }}>NVIDIA NIM · GLM-5.2</p>
        </div>
      </footer>
    </div>
  );
}

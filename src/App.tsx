/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Home } from './pages/Home';
import { Reports } from './pages/Reports';
import { Tasks } from './pages/Tasks';
import { Calendar } from './pages/Calendar';
import { Workspace } from './pages/Workspace';
import { Simulation } from './pages/Simulation';
import { Settings } from './pages/Settings';

export default function App() {
  const [activeTab, setActiveTab] = useState('Home');
  const mainRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (mainRef.current) {
      mainRef.current.scrollTo(0, 0);
    }
  }, [activeTab]);

  const renderContent = () => {
    switch (activeTab) {
      case 'Home': return <Home />;
      case 'Reports': return <Reports />;
      case 'Tasks': return <Tasks />;
      case 'Calendar': return <Calendar />;
      case 'Workspace': return <Workspace />;
      case 'Simulation': return <Simulation />;
      case 'Settings': return <Settings />;
      default:
        return <Home />;
    }
  };

  return (
    <div className="flex h-screen w-full bg-[#060b28] text-on-surface overflow-hidden relative selection:bg-primary/30 selection:text-primary">
      {/* Atmospheric Background */}
      <div className="fixed inset-0 z-[-1] pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,_var(--tw-gradient-stops))] from-primary/10 via-background to-background"></div>
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[120px] mix-blend-screen transform translate-x-1/3 -translate-y-1/3"></div>
        <div className="absolute bottom-0 left-1/4 w-[600px] h-[600px] bg-tertiary/5 rounded-full blur-[100px] mix-blend-screen transform -translate-y-1/4"></div>
        <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px)', backgroundSize: '32px 32px', opacity: 0.5 }}></div>
      </div>
      <div className="ambient-glow"></div>

      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      <main ref={mainRef} className="flex-1 md:ml-64 flex flex-col h-screen overflow-y-auto overflow-x-hidden relative z-10 w-full max-w-full">
        <Header activeTab={activeTab} setActiveTab={setActiveTab} />
        <div className="flex-1 flex flex-col relative min-h-0">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}

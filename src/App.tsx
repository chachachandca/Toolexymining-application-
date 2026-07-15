/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import AuthView from './components/AuthView';
import Sidebar from './components/Sidebar';
import DashboardView from './components/DashboardView';
import AdminPortal from './components/AdminPortal';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  return (
    <div className="flex flex-col md:flex-row min-h-screen overscroll-none">
      <AnimatePresence mode="wait">
        {!isAuthenticated ? (
          <motion.div
            key="auth"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.5 }}
            className="flex-1"
          >
            <AuthView onUnlock={(admin) => {
              setIsAdmin(admin);
              setIsAuthenticated(true);
            }} />
          </motion.div>
        ) : (
          isAdmin ? (
            <motion.div
              key="admin-dashboard"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="w-full h-screen overflow-hidden"
            >
              <AdminPortal />
            </motion.div>
          ) : (
            <motion.div
              key="user-dashboard"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col md:flex-row w-full h-screen overflow-hidden"
            >
              <Sidebar />
              <div className="flex-1 overflow-y-auto">
                <DashboardView />
              </div>
            </motion.div>
          )
        )}
      </AnimatePresence>
    </div>
  );
}

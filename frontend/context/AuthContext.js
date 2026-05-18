"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useWeb3 } from "./Web3Context";
import { useRouter, usePathname } from "next/navigation";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const { account } = useWeb3();
  const router = useRouter();
  const pathname = usePathname();
  
  const [userRole, setUserRole] = useState(null); // 'user' or 'organizer'
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);

  // Synchronize identity with cryptographic wallet connection
  useEffect(() => {
    if (account) {
      const storedRole = localStorage.getItem(`nftix_role_${account}`);
      if (storedRole) {
        setUserRole(storedRole);
        setIsAuthenticated(true);
      } else {
        setUserRole(null);
        setIsAuthenticated(false);
      }
    } else {
      setUserRole(null);
      setIsAuthenticated(false);
    }
    setIsInitializing(false);
  }, [account]);

  // Secure Route Interceptor
  useEffect(() => {
    if (isInitializing) return;

    const publicPaths = ['/auth', '/', '/contact']; // Allow landing page, auth gateway, and contact support
    
    // 1. Force unauthenticated users to the Auth Gateway
    if (!isAuthenticated && !publicPaths.includes(pathname)) {
      router.push('/auth');
    }
    
    // 2. Auto-redirect authenticated users away from the Auth Gateway
    if (isAuthenticated && pathname === '/auth') {
      router.push('/events');
    }
    
    // 3. Strict Role-Based Access Control (RBAC): Block attendees from organizer dashboards
    if (isAuthenticated && pathname.startsWith('/dashboard/organizer') && userRole !== 'organizer') {
      router.push('/events');
    }
  }, [isAuthenticated, pathname, isInitializing, userRole, router]);

  const login = (role) => {
    if (!account) return false;
    
    localStorage.setItem(`nftix_role_${account}`, role);
    setUserRole(role);
    setIsAuthenticated(true);
    router.push('/events');
    return true;
  };

  const logout = () => {
    if (account) {
      localStorage.removeItem(`nftix_role_${account}`);
    }
    setUserRole(null);
    setIsAuthenticated(false);
    router.push('/auth');
  };

  return (
    <AuthContext.Provider value={{ userRole, isAuthenticated, login, logout, isInitializing }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

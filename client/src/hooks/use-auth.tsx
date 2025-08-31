import { createContext, ReactNode, useContext, useEffect } from "react";
import {
  useQuery,
  useMutation,
  UseMutationResult,
} from "@tanstack/react-query";
import { insertUserSchema, User as SelectUser, InsertUser } from "@shared/schema";
import { getQueryFn, apiRequest, queryClient } from "../lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { handleRedirect } from "@/lib/handleRedirect";
import { auth } from "@/lib/firebase";

type AuthContextType = {
  user: SelectUser | null;
  isLoading: boolean;
  error: Error | null;
  loginMutation: UseMutationResult<SelectUser, Error, LoginData>;
  logoutMutation: UseMutationResult<void, Error, void>;
  registerMutation: UseMutationResult<SelectUser, Error, InsertUser>;
  googleAuthMutation: UseMutationResult<SelectUser, Error, GoogleAuthData>;
};

type GoogleAuthData = { email: string; displayName: string; firebaseUid: string };

type LoginData = { username: string; password: string };

export const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { toast } = useToast();
  const {
    data: user,
    error,
    isLoading,
  } = useQuery<SelectUser | undefined, Error>({
    queryKey: ["/api/user"],
    queryFn: getQueryFn({ on401: "returnNull" }),
  });

  const googleAuthMutation = useMutation({
    mutationFn: async (credentials: GoogleAuthData) => {
      const res = await apiRequest("POST", "/api/auth/google", credentials);
      
      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(errorText || "Authentication failed");
      }
      
      return await res.json();
    },
    onSuccess: (user: SelectUser) => {
      queryClient.setQueryData(["/api/user"], user);
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      toast({
        title: "Welcome to UnderShep!",
        description: "Successfully signed in with Google",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Google Sign In failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Handle Firebase authentication - only for redirect flow (popup handles its own auth)
  useEffect(() => {
    const handleFirebaseRedirect = async () => {
      try {
        const result = await handleRedirect();
        
        if (result?.user) {
          // User signed in with Google via redirect, send to backend
          googleAuthMutation.mutate({
            email: result.user.email!,
            displayName: result.user.displayName || result.user.email!,
            firebaseUid: result.user.uid,
          });
        }
      } catch (error) {
        console.error("Firebase redirect error:", error);
        toast({
          title: "Authentication error",
          description: "Failed to sign in with Google",
          variant: "destructive",
        });
      }
    };

    // Only check for redirect result once on page load, not continuously
    if (!user) {
      handleFirebaseRedirect();
    }
  }, []); // Remove dependencies to prevent re-running

  const loginMutation = useMutation({
    mutationFn: async (credentials: LoginData) => {
      const res = await apiRequest("POST", "/api/login", credentials);
      return await res.json();
    },
    onSuccess: (user: SelectUser) => {
      queryClient.setQueryData(["/api/user"], user);
    },
    onError: (error: Error) => {
      toast({
        title: "Login failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (credentials: InsertUser) => {
      const res = await apiRequest("POST", "/api/register", credentials);
      return await res.json();
    },
    onSuccess: (user: SelectUser) => {
      queryClient.setQueryData(["/api/user"], user);
    },
    onError: (error: Error) => {
      toast({
        title: "Registration failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      // Sign out from Firebase first
      try {
        await auth.signOut();
      } catch (error) {
        console.error("Firebase signout error:", error);
      }
      // Then sign out from our backend
      await apiRequest("POST", "/api/logout");
    },
    onSuccess: () => {
      // Clear all cached data
      queryClient.clear();
      // Explicitly set user to null
      queryClient.setQueryData(["/api/user"], null);
      // Force a page reload to redirect to auth
      window.location.href = "/auth";
      toast({
        title: "Signed out successfully",
        description: "You have been signed out of your account.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Logout failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return (
    <AuthContext.Provider
      value={{
        user: user ?? null,
        isLoading,
        error,
        loginMutation,
        logoutMutation,
        registerMutation,
        googleAuthMutation,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
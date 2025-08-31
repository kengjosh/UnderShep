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
      console.log("Sending Google auth to backend:", credentials);
      const res = await apiRequest("POST", "/api/auth/google", credentials);
      
      if (!res.ok) {
        const errorText = await res.text();
        console.error("Backend auth error:", errorText);
        throw new Error(errorText || "Authentication failed");
      }
      
      const user = await res.json();
      console.log("Backend auth success:", user);
      return user;
    },
    onSuccess: (user: SelectUser) => {
      console.log("Setting user data in cache:", user);
      queryClient.setQueryData(["/api/user"], user);
      toast({
        title: "Welcome to UnderShep!",
        description: "Successfully signed in with Google",
      });
    },
    onError: (error: Error) => {
      console.error("Google auth mutation error:", error);
      toast({
        title: "Google Sign In failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Handle Firebase authentication
  useEffect(() => {
    let unsubscribe: (() => void) | undefined;

    const setupFirebaseAuth = async () => {
      try {
        console.log("Checking for Firebase redirect result...");
        const result = await handleRedirect();
        
        if (result?.user) {
          console.log("Firebase user found:", {
            email: result.user.email,
            displayName: result.user.displayName,
            uid: result.user.uid
          });
          
          // User signed in with Google, send to backend
          googleAuthMutation.mutate({
            email: result.user.email!,
            displayName: result.user.displayName || result.user.email!,
            firebaseUid: result.user.uid,
          });
        } else {
          console.log("No Firebase redirect result found");
        }

        // Set up auth state listener as backup
        const { auth } = await import("@/lib/firebase");
        const { onAuthStateChanged } = await import("firebase/auth");
        
        unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
          console.log("Firebase auth state changed:", firebaseUser);
          
          if (firebaseUser && !user) {
            console.log("Firebase user detected, sending to backend:", {
              email: firebaseUser.email,
              displayName: firebaseUser.displayName,
              uid: firebaseUser.uid
            });
            
            // User signed in with Google, send to backend
            googleAuthMutation.mutate({
              email: firebaseUser.email!,
              displayName: firebaseUser.displayName || firebaseUser.email!,
              firebaseUid: firebaseUser.uid,
            });
          }
        });

      } catch (error) {
        console.error("Firebase redirect error:", error);
        toast({
          title: "Authentication error",
          description: "Failed to sign in with Google",
          variant: "destructive",
        });
      }
    };

    setupFirebaseAuth();

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [googleAuthMutation, toast, user]);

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
      await apiRequest("POST", "/api/logout");
    },
    onSuccess: () => {
      queryClient.setQueryData(["/api/user"], null);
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
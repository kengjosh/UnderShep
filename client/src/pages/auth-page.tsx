import { useState } from "react";
import { Redirect } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { insertUserSchema } from "@shared/schema";
import logoImage from "@assets/9461d274-5720-43b0-a513-05fc6adb112a_1756598006326.png";
import appIcon from "@assets/ChatGPT Image Aug 29, 2025, 05_16_49 PM_1756503508770.png";
import { Users, Check, Cross, BookOpen, MessageCircle, Calendar, Eye, EyeOff, Mail, Lock, User, Sparkles, ArrowRight, CheckCircle2, UserCheck } from "lucide-react";
import { signInWithGoogle } from "@/lib/signIn";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1, "Password is required"),
});

const registerSchema = insertUserSchema.extend({
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type LoginForm = z.infer<typeof loginSchema>;
type RegisterForm = z.infer<typeof registerSchema>;

export default function AuthPage() {
  const { user, loginMutation, registerMutation, googleAuthMutation } = useAuth();
  const [activeTab, setActiveTab] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [nameCheckResult, setNameCheckResult] = useState<{ exists: boolean; canClaim: boolean; userId?: string } | null>(null);
  const [showClaimForm, setShowClaimForm] = useState(false);

  const loginForm = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const registerForm = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: "",
      displayName: "",
      password: "",
      confirmPassword: "",
    },
  });

  // Check name mutation
  const checkNameMutation = useMutation({
    mutationFn: async (displayName: string) => {
      const res = await apiRequest('POST', '/api/check-name', { displayName });
      return await res.json();
    },
    onSuccess: (data) => {
      setNameCheckResult(data);
    },
  });

  // Claim user mutation
  const claimMutation = useMutation({
    mutationFn: async (data: { email: string; password: string; displayName: string; importedUserId: string }) => {
      const res = await apiRequest('POST', '/api/claim', data);
      if (!res.ok) {
        const error = await res.text();
        throw new Error(error);
      }
      return await res.json();
    },
    onSuccess: (user) => {
      // The user should now be logged in automatically
      window.location.reload();
    },
    onError: (error) => {
      console.error("Claim error:", error);
      // The error will be displayed in the UI automatically by React Query
    },
  });

  // Redirect if already logged in
  if (user) {
    return <Redirect to="/" />;
  }

  const onLogin = (data: LoginForm) => {
    loginMutation.mutate({
      username: data.email, // The backend expects username but we use email
      password: data.password,
    });
  };

  const onRegister = (data: RegisterForm) => {
    const { confirmPassword, ...registerData } = data;
    
    // If we found a claimable user, show claim form instead
    if (nameCheckResult?.canClaim) {
      setShowClaimForm(true);
      return;
    }
    
    registerMutation.mutate(registerData);
  };

  const onClaim = (data: RegisterForm) => {
    const { confirmPassword, ...claimData } = data;
    if (nameCheckResult?.userId) {
      claimMutation.mutate({
        ...claimData,
        importedUserId: nameCheckResult.userId,
      });
    }
  };

  // Check name when display name changes
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    registerForm.setValue('displayName', value);
    
    // Reset previous check results
    setNameCheckResult(null);
    setShowClaimForm(false);
    
    // Check name if it's not empty
    if (value.trim()) {
      checkNameMutation.mutate(value.trim());
    }
  };

  return (
    <div className="min-h-screen flex relative overflow-hidden">
      {/* Ultra-Modern Animated Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary/95 to-primary/80">
        <div className="absolute inset-0 opacity-20" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.03'%3E%3Ccircle cx='20' cy='20' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
        }}></div>
        <div className="absolute top-10 left-10 w-64 h-64 bg-white/5 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-10 right-10 w-80 h-80 bg-white/3 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/3 left-1/3 w-40 h-40 bg-white/7 rounded-full blur-2xl animate-pulse delay-2000"></div>
        <div className="absolute bottom-1/3 left-1/5 w-32 h-32 bg-white/4 rounded-full blur-xl animate-pulse delay-3000"></div>
      </div>
      
      {/* Left side - Forms */}
      <div className="flex-1 flex items-center justify-center p-6 relative z-10">
        <div className="w-full max-w-md">
          <div className="text-center mb-6">
            <div className="flex items-center justify-center mb-6">
              <img 
                src={logoImage} 
                alt="UnderShep Logo" 
                className="h-16 w-auto object-contain filter drop-shadow-xl transition-transform duration-500 hover:scale-105"
              />
            </div>
            <h1 className="text-3xl font-bold text-white drop-shadow-2xl mb-2">
              Welcome to UnderShep
            </h1>
            <p className="text-white/80 text-base font-medium drop-shadow-lg">Your spiritual journey accountability platform</p>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <div className="flex mb-6 p-1 bg-white/8 backdrop-blur-xl rounded-2xl border border-white/15 shadow-xl">
              <button
                onClick={() => setActiveTab("login")}
                className={`flex-1 py-2.5 px-4 rounded-xl font-medium text-sm transition-all duration-500 ${
                  activeTab === "login"
                    ? "bg-white text-primary shadow-lg transform scale-[1.02] font-semibold"
                    : "text-white/70 hover:text-white hover:bg-white/5 hover:scale-[1.01]"
                }`}
              >
                Sign In
              </button>
              <button
                onClick={() => setActiveTab("register")}
                className={`flex-1 py-2.5 px-4 rounded-xl font-medium text-sm transition-all duration-500 ${
                  activeTab === "register"
                    ? "bg-white text-primary shadow-lg transform scale-[1.02] font-semibold"
                    : "text-white/70 hover:text-white hover:bg-white/5 hover:scale-[1.01]"
                }`}
              >
                Sign Up
              </button>
            </div>

            {activeTab === "login" && (
              <div className="animate-in fade-in-50 slide-in-from-bottom-4 duration-500">
                <div className="space-y-4">
                  <div className="text-center mb-5">
                    <h2 className="text-xl font-semibold text-white mb-1.5">Welcome Back</h2>
                    <p className="text-white/70 text-sm">Continue your spiritual journey</p>
                  </div>
                  
                  <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-4">
                    {/* Email Card */}
                    <div className="group">
                      <div className="bg-white/8 backdrop-blur-xl rounded-2xl p-5 border border-white/15 shadow-lg transition-all duration-500 hover:bg-white/12 hover:scale-[1.01] hover:shadow-xl hover:border-white/25">
                        <div className="flex items-center space-x-3.5">
                          <div className="w-10 h-10 bg-white/15 rounded-xl flex items-center justify-center group-hover:bg-white/25 transition-colors duration-300">
                            <Mail className="h-5 w-5 text-white" />
                          </div>
                          <div className="flex-1">
                            <label className="block text-white/80 text-sm font-medium mb-1.5">Email</label>
                            <input
                              type="email"
                              {...loginForm.register("email")}
                              data-testid="input-login-email"
                              className="w-full bg-transparent text-white text-base placeholder-white/40 focus:outline-none"
                              placeholder="Enter your email address"
                            />
                          </div>
                        </div>
                        {loginForm.formState.errors.email && (
                          <div className="mt-3 text-red-300 text-sm animate-in slide-in-from-left-2">
                            {loginForm.formState.errors.email.message}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Password Card */}
                    <div className="group">
                      <div className="bg-white/8 backdrop-blur-xl rounded-2xl p-5 border border-white/15 shadow-lg transition-all duration-500 hover:bg-white/12 hover:scale-[1.01] hover:shadow-xl hover:border-white/25">
                        <div className="flex items-center space-x-3.5">
                          <div className="w-10 h-10 bg-white/15 rounded-xl flex items-center justify-center group-hover:bg-white/25 transition-colors duration-300">
                            <Lock className="h-5 w-5 text-white" />
                          </div>
                          <div className="flex-1">
                            <label className="block text-white/80 text-sm font-medium mb-1.5">Password</label>
                            <div className="flex items-center">
                              <input
                                type={showPassword ? "text" : "password"}
                                {...loginForm.register("password")}
                                data-testid="input-login-password"
                                className="flex-1 bg-transparent text-white text-base placeholder-white/40 focus:outline-none"
                                placeholder="Enter your password"
                              />
                              <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="ml-3 p-1.5 hover:bg-white/15 rounded-lg transition-all duration-300 hover:scale-110"
                              >
                                {showPassword ? (
                                  <EyeOff className="h-5 w-5 text-white/60 hover:text-white" />
                                ) : (
                                  <Eye className="h-5 w-5 text-white/60 hover:text-white" />
                                )}
                              </button>
                            </div>
                          </div>
                        </div>
                        {loginForm.formState.errors.password && (
                          <div className="mt-3 text-red-300 text-sm animate-in slide-in-from-left-2">
                            {loginForm.formState.errors.password.message}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Action Button */}
                    <div className="pt-3">
                      <button
                        type="submit"
                        disabled={loginMutation.isPending}
                        data-testid="button-login"
                        className="w-full bg-white text-primary font-semibold py-4 px-6 rounded-2xl transform transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed group relative overflow-hidden"
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-white to-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        {loginMutation.isPending ? (
                          <div className="flex items-center justify-center relative z-10">
                            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mr-3"></div>
                            <span className="text-base font-medium">Signing you in...</span>
                          </div>
                        ) : (
                          <div className="flex items-center justify-center relative z-10">
                            <span className="text-base font-medium mr-3">Continue to UnderShep</span>
                            <ArrowRight className="h-6 w-6 group-hover:translate-x-1 transition-transform" />
                          </div>
                        )}
                      </button>
                    </div>
                  </form>
                  
                  {/* Divider */}
                  <div className="my-6 flex items-center">
                    <div className="flex-1 border-t border-white/20"></div>
                    <span className="px-4 text-white/60 text-sm font-medium">or continue with</span>
                    <div className="flex-1 border-t border-white/20"></div>
                  </div>
                  
                  {/* Google Sign In Button */}
                  <button
                    type="button"
                    onClick={async () => {
                      if (googleAuthMutation.isPending) return; // Prevent duplicate clicks
                      
                      try {
                        const result = await signInWithGoogle();
                        if (result?.user) {
                          googleAuthMutation.mutate({
                            email: result.user.email!,
                            displayName: result.user.displayName || result.user.email!,
                            firebaseUid: result.user.uid,
                          });
                        }
                      } catch (error) {
                        console.error("Google sign-in failed:", error);
                      }
                    }}
                    disabled={googleAuthMutation.isPending}
                    data-testid="button-google-signin-login"
                    className="w-full bg-white/10 backdrop-blur-xl border border-white/20 text-white font-semibold py-4 px-6 rounded-2xl transform transition-all duration-500 hover:scale-[1.02] hover:bg-white/15 hover:shadow-2xl group relative overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-white/5 to-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    <div className="flex items-center justify-center relative z-10">
                      <svg className="w-6 h-6 mr-3" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                      </svg>
                      <span className="text-base font-medium">Continue with Google</span>
                    </div>
                  </button>
                </div>
              </div>
            )}

            {activeTab === "register" && (
              <div className="animate-in fade-in-50 slide-in-from-bottom-4 duration-500">
                <div className="space-y-4">
                  <div className="text-center mb-5">
                    <h2 className="text-xl font-semibold text-white mb-1.5">Join UnderShep</h2>
                    <p className="text-white/70 text-sm">Start your accountability journey today</p>
                  </div>
                  
                  <form onSubmit={registerForm.handleSubmit(onRegister)} className="space-y-4">
                    {/* Email Card */}
                    <div className="group">
                      <div className="bg-white/8 backdrop-blur-xl rounded-2xl p-5 border border-white/15 shadow-lg transition-all duration-500 hover:bg-white/12 hover:scale-[1.01] hover:shadow-xl hover:border-white/25">
                        <div className="flex items-center space-x-3.5">
                          <div className="w-10 h-10 bg-white/15 rounded-xl flex items-center justify-center group-hover:bg-white/25 transition-colors duration-300">
                            <Mail className="h-5 w-5 text-white" />
                          </div>
                          <div className="flex-1">
                            <label className="block text-white/80 text-sm font-medium mb-1.5">Email</label>
                            <input
                              type="email"
                              {...registerForm.register("email")}
                              data-testid="input-register-email"
                              className="w-full bg-transparent text-white text-base placeholder-white/40 focus:outline-none"
                              placeholder="Enter your email address"
                            />
                          </div>
                        </div>
                        {registerForm.formState.errors.email && (
                          <div className="mt-3 text-red-300 text-sm animate-in slide-in-from-left-2">
                            {registerForm.formState.errors.email.message}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Name Card */}
                    <div className="group">
                      <div className="bg-white/8 backdrop-blur-xl rounded-2xl p-5 border border-white/15 shadow-lg transition-all duration-500 hover:bg-white/12 hover:scale-[1.01] hover:shadow-xl hover:border-white/25">
                        <div className="flex items-center space-x-3.5">
                          <div className="w-10 h-10 bg-white/15 rounded-xl flex items-center justify-center group-hover:bg-white/25 transition-colors duration-300">
                            <User className="h-5 w-5 text-white" />
                          </div>
                          <div className="flex-1">
                            <label className="block text-white/80 text-sm font-medium mb-1.5">Name</label>
                            <input
                              type="text"
                              {...registerForm.register("displayName")}
                              onChange={handleNameChange}
                              data-testid="input-register-name"
                              className="w-full bg-transparent text-white text-base placeholder-white/40 focus:outline-none"
                              placeholder="Enter your full name"
                            />
                          </div>
                        </div>
                        {registerForm.formState.errors.displayName && (
                          <div className="mt-3 text-red-300 text-sm animate-in slide-in-from-left-2">
                            {registerForm.formState.errors.displayName.message}
                          </div>
                        )}
                        
                        {/* Name check feedback */}
                        {checkNameMutation.isPending && (
                          <div className="mt-3 text-white/70 text-sm animate-in slide-in-from-left-2">
                            <div className="flex items-center">
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white/50 mr-2"></div>
                              Checking name availability...
                            </div>
                          </div>
                        )}
                        
                        {nameCheckResult && (
                          <div className="mt-3 animate-in slide-in-from-left-2">
                            {nameCheckResult.canClaim ? (
                              <div className="bg-green-500/20 border border-green-400/30 rounded-xl p-3">
                                <div className="flex items-center text-green-200 text-sm">
                                  <UserCheck className="h-4 w-4 mr-2" />
                                  This name has existing data that you can claim!
                                </div>
                              </div>
                            ) : nameCheckResult.exists ? (
                              <div className="bg-red-500/20 border border-red-400/30 rounded-xl p-3">
                                <div className="flex items-center text-red-200 text-sm">
                                  <Cross className="h-4 w-4 mr-2" />
                                  This name is already taken and cannot be claimed
                                </div>
                              </div>
                            ) : (
                              <div className="bg-green-500/20 border border-green-400/30 rounded-xl p-3">
                                <div className="flex items-center text-green-200 text-sm">
                                  <Check className="h-4 w-4 mr-2" />
                                  Name is available!
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Password Card */}
                    <div className="group">
                      <div className="bg-white/8 backdrop-blur-xl rounded-2xl p-5 border border-white/15 shadow-lg transition-all duration-500 hover:bg-white/12 hover:scale-[1.01] hover:shadow-xl hover:border-white/25">
                        <div className="flex items-center space-x-3.5">
                          <div className="w-10 h-10 bg-white/15 rounded-xl flex items-center justify-center group-hover:bg-white/25 transition-colors duration-300">
                            <Lock className="h-5 w-5 text-white" />
                          </div>
                          <div className="flex-1">
                            <label className="block text-white/80 text-sm font-medium mb-1.5">Password</label>
                            <div className="flex items-center">
                              <input
                                type={showPassword ? "text" : "password"}
                                {...registerForm.register("password")}
                                data-testid="input-register-password"
                                className="flex-1 bg-transparent text-white text-base placeholder-white/40 focus:outline-none"
                                placeholder="Choose a secure password"
                              />
                              <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="ml-3 p-1.5 hover:bg-white/15 rounded-lg transition-all duration-300 hover:scale-110"
                              >
                                {showPassword ? (
                                  <EyeOff className="h-5 w-5 text-white/60 hover:text-white" />
                                ) : (
                                  <Eye className="h-5 w-5 text-white/60 hover:text-white" />
                                )}
                              </button>
                            </div>
                          </div>
                        </div>
                        {registerForm.formState.errors.password && (
                          <div className="mt-3 text-red-300 text-sm animate-in slide-in-from-left-2">
                            {registerForm.formState.errors.password.message}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Confirm Password Card */}
                    <div className="group">
                      <div className="bg-white/8 backdrop-blur-xl rounded-2xl p-5 border border-white/15 shadow-lg transition-all duration-500 hover:bg-white/12 hover:scale-[1.01] hover:shadow-xl hover:border-white/25">
                        <div className="flex items-center space-x-3.5">
                          <div className="w-10 h-10 bg-white/15 rounded-xl flex items-center justify-center group-hover:bg-white/25 transition-colors duration-300">
                            <CheckCircle2 className="h-5 w-5 text-white" />
                          </div>
                          <div className="flex-1">
                            <label className="block text-white/80 text-sm font-medium mb-1.5">Confirm</label>
                            <div className="flex items-center">
                              <input
                                type={showConfirmPassword ? "text" : "password"}
                                {...registerForm.register("confirmPassword")}
                                data-testid="input-register-confirm"
                                className="flex-1 bg-transparent text-white text-base placeholder-white/40 focus:outline-none"
                                placeholder="Confirm your password"
                              />
                              <button
                                type="button"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                className="ml-3 p-1.5 hover:bg-white/15 rounded-lg transition-all duration-300 hover:scale-110"
                              >
                                {showConfirmPassword ? (
                                  <EyeOff className="h-5 w-5 text-white/60 hover:text-white" />
                                ) : (
                                  <Eye className="h-5 w-5 text-white/60 hover:text-white" />
                                )}
                              </button>
                            </div>
                          </div>
                        </div>
                        {registerForm.formState.errors.confirmPassword && (
                          <div className="mt-3 text-red-300 text-sm animate-in slide-in-from-left-2">
                            {registerForm.formState.errors.confirmPassword.message}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Action Button */}
                    <div className="pt-3">
                      {nameCheckResult?.canClaim && !showClaimForm ? (
                        <button
                          type="button"
                          onClick={() => setShowClaimForm(true)}
                          data-testid="button-claim"
                          className="w-full bg-green-500 text-white font-semibold py-4 px-6 rounded-2xl transform transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl group relative overflow-hidden"
                        >
                          <div className="absolute inset-0 bg-gradient-to-r from-green-400 to-green-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                          <div className="flex items-center justify-center relative z-10">
                            <span className="text-base font-medium mr-3">Claim Your Account</span>
                            <UserCheck className="h-6 w-6 group-hover:scale-110 transition-transform" />
                          </div>
                        </button>
                      ) : showClaimForm ? (
                        <button
                          type="button"
                          disabled={claimMutation.isPending}
                          onClick={() => registerForm.handleSubmit(onClaim)()}
                          data-testid="button-claim-submit"
                          className="w-full bg-green-500 text-white font-semibold py-4 px-6 rounded-2xl transform transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed group relative overflow-hidden"
                        >
                          <div className="absolute inset-0 bg-gradient-to-r from-green-400 to-green-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                          {claimMutation.isPending ? (
                            <div className="flex items-center justify-center relative z-10">
                              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mr-3"></div>
                              <span className="text-base font-medium">Claiming your account...</span>
                            </div>
                          ) : (
                            <div className="flex items-center justify-center relative z-10">
                              <span className="text-base font-medium mr-3">Complete Claim</span>
                              <UserCheck className="h-6 w-6 group-hover:scale-110 transition-transform" />
                            </div>
                          )}
                        </button>
                      ) : (
                        <button
                          type="submit"
                          disabled={registerMutation.isPending || (nameCheckResult?.exists && !nameCheckResult?.canClaim)}
                          data-testid="button-register"
                          className="w-full bg-white text-primary font-semibold py-4 px-6 rounded-2xl transform transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed group relative overflow-hidden"
                        >
                          <div className="absolute inset-0 bg-gradient-to-r from-white to-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                          {registerMutation.isPending ? (
                            <div className="flex items-center justify-center relative z-10">
                              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mr-3"></div>
                              <span className="text-base font-medium">Creating your account...</span>
                            </div>
                          ) : (
                            <div className="flex items-center justify-center relative z-10">
                              <span className="text-base font-medium mr-3">Start Your Journey</span>
                              <Sparkles className="h-6 w-6 group-hover:rotate-12 transition-transform" />
                            </div>
                          )}
                        </button>
                      )}
                      
                      {/* Back button for claim form */}
                      {showClaimForm && (
                        <button
                          type="button"
                          onClick={() => setShowClaimForm(false)}
                          className="w-full mt-3 text-white/70 hover:text-white text-sm font-medium py-2 transition-colors duration-300"
                        >
                          ← Back to regular signup
                        </button>
                      )}
                    </div>
                  </form>
                  
                  {/* Divider */}
                  <div className="my-6 flex items-center">
                    <div className="flex-1 border-t border-white/20"></div>
                    <span className="px-4 text-white/60 text-sm font-medium">or continue with</span>
                    <div className="flex-1 border-t border-white/20"></div>
                  </div>
                  
                  {/* Google Sign In Button */}
                  <button
                    type="button"
                    onClick={async () => {
                      if (googleAuthMutation.isPending) return; // Prevent duplicate clicks
                      
                      try {
                        const result = await signInWithGoogle();
                        if (result?.user) {
                          googleAuthMutation.mutate({
                            email: result.user.email!,
                            displayName: result.user.displayName || result.user.email!,
                            firebaseUid: result.user.uid,
                          });
                        }
                      } catch (error) {
                        console.error("Google sign-in failed:", error);
                      }
                    }}
                    disabled={googleAuthMutation.isPending}
                    data-testid="button-google-signin-register"
                    className="w-full bg-white/10 backdrop-blur-xl border border-white/20 text-white font-semibold py-4 px-6 rounded-2xl transform transition-all duration-500 hover:scale-[1.02] hover:bg-white/15 hover:shadow-2xl group relative overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-white/5 to-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    <div className="flex items-center justify-center relative z-10">
                      <svg className="w-6 h-6 mr-3" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                      </svg>
                      <span className="text-base font-medium">Continue with Google</span>
                    </div>
                  </button>
                </div>
              </div>
            )}
          </Tabs>
        </div>
      </div>

      {/* Right side - Hero */}
      <div className="flex-1 flex items-center justify-center p-8 relative z-10">
        <div className="text-center text-white max-w-2xl">
          <div className="w-32 h-32 bg-white/10 backdrop-blur-xl rounded-3xl flex items-center justify-center mx-auto mb-8 border border-white/20 shadow-2xl">
            <img 
              src={logoImage} 
              alt="UnderShep App Icon" 
              className="w-20 h-20 object-contain drop-shadow-2xl"
            />
          </div>
          <h2 className="text-5xl font-bold mb-8 drop-shadow-2xl">Join Your Faith Community</h2>
          <p className="text-2xl mb-12 text-white/90 leading-relaxed drop-shadow-lg font-light">
            Track your spiritual disciplines, connect with your commander, and grow in accountability with fellow believers.
          </p>
          <div className="grid grid-cols-1 gap-6 text-left max-w-md mx-auto">
            <div className="flex items-center bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-xl transform transition-all duration-300 hover:scale-105 hover:bg-white/15">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center mr-4">
                <BookOpen className="w-6 h-6" />
              </div>
              <span className="font-semibold text-lg">Daily discipline tracking</span>
            </div>
            <div className="flex items-center bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-xl transform transition-all duration-300 hover:scale-105 hover:bg-white/15">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center mr-4">
                <MessageCircle className="w-6 h-6" />
              </div>
              <span className="font-semibold text-lg">Commander guidance</span>
            </div>
            <div className="flex items-center bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-xl transform transition-all duration-300 hover:scale-105 hover:bg-white/15">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center mr-4">
                <Users className="w-6 h-6" />
              </div>
              <span className="font-semibold text-lg">Community support</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

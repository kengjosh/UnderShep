import { useState } from "react";
import { Redirect } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { insertUserSchema } from "@shared/schema";
import logoImage from "@assets/ChatGPT Image Aug 29, 2025, 05_32_25 PM_1756503200272.png";
import { Users, Check, Cross, BookOpen, MessageCircle, Calendar, Eye, EyeOff, Mail, Lock, User, Sparkles } from "lucide-react";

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
  const { user, loginMutation, registerMutation } = useAuth();
  const [activeTab, setActiveTab] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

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
    registerMutation.mutate(registerData);
  };

  return (
    <div className="min-h-screen flex relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary/90 to-primary/70">
        <div className="absolute inset-0 opacity-30" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Ccircle cx='30' cy='30' r='4'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
        }}></div>
        <div className="absolute top-20 left-20 w-72 h-72 bg-white/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-white/5 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/4 w-48 h-48 bg-white/10 rounded-full blur-2xl animate-pulse delay-2000"></div>
      </div>
      
      {/* Left side - Forms */}
      <div className="flex-1 flex items-center justify-center p-8 relative z-10">
        <div className="w-full max-w-lg">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-8">
              <img 
                src={logoImage} 
                alt="WAYMARK Logo" 
                className="h-20 w-auto object-contain filter drop-shadow-xl"
              />
            </div>
            <h1 className="text-5xl font-bold text-white drop-shadow-2xl mb-3">
              Welcome to WAYMARK
            </h1>
            <p className="text-white/80 text-xl font-medium drop-shadow-lg">Your spiritual journey accountability platform</p>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <div className="flex mb-8 p-1 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20">
              <button
                onClick={() => setActiveTab("login")}
                className={`flex-1 py-3 px-6 rounded-xl font-semibold transition-all duration-300 ${
                  activeTab === "login"
                    ? "bg-white text-primary shadow-lg transform scale-105"
                    : "text-white/70 hover:text-white hover:bg-white/5"
                }`}
              >
                Sign In
              </button>
              <button
                onClick={() => setActiveTab("register")}
                className={`flex-1 py-3 px-6 rounded-xl font-semibold transition-all duration-300 ${
                  activeTab === "register"
                    ? "bg-white text-primary shadow-lg transform scale-105"
                    : "text-white/70 hover:text-white hover:bg-white/5"
                }`}
              >
                Sign Up
              </button>
            </div>

            {activeTab === "login" && (
              <div className="animate-in fade-in-50 slide-in-from-bottom-4 duration-500">
                <div className="backdrop-blur-xl bg-white/10 p-8 rounded-3xl border border-white/20 shadow-2xl">
                  <div className="text-center mb-8">
                    <h2 className="text-2xl font-bold text-white mb-2">Welcome Back</h2>
                    <p className="text-white/70">Sign in to continue your spiritual journey</p>
                  </div>
                  
                  <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-6">
                    {/* Modern Email Input */}
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Mail className="h-5 w-5 text-white/40 group-focus-within:text-white/70 transition-colors" />
                      </div>
                      <input
                        type="email"
                        {...loginForm.register("email")}
                        data-testid="input-login-email"
                        className="w-full pl-12 pr-4 py-4 bg-white/5 backdrop-blur-md border border-white/20 rounded-2xl text-white placeholder-transparent focus:outline-none focus:border-white/40 focus:bg-white/10 transition-all duration-300 peer"
                        placeholder="your@email.com"
                      />
                      <label className="absolute left-12 top-4 text-white/60 transition-all duration-300 pointer-events-none peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-focus:-top-2 peer-focus:left-4 peer-focus:text-xs peer-focus:text-white/80 peer-focus:bg-primary/20 peer-focus:px-2 peer-focus:rounded-md">
                        Email Address
                      </label>
                      {loginForm.formState.errors.email && (
                        <div className="absolute -bottom-6 left-0 text-red-300 text-sm animate-in slide-in-from-left-2">
                          {loginForm.formState.errors.email.message}
                        </div>
                      )}
                    </div>

                    {/* Modern Password Input */}
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Lock className="h-5 w-5 text-white/40 group-focus-within:text-white/70 transition-colors" />
                      </div>
                      <input
                        type={showPassword ? "text" : "password"}
                        {...loginForm.register("password")}
                        data-testid="input-login-password"
                        className="w-full pl-12 pr-12 py-4 bg-white/5 backdrop-blur-md border border-white/20 rounded-2xl text-white placeholder-transparent focus:outline-none focus:border-white/40 focus:bg-white/10 transition-all duration-300 peer"
                        placeholder="••••••••"
                      />
                      <label className="absolute left-12 top-4 text-white/60 transition-all duration-300 pointer-events-none peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-focus:-top-2 peer-focus:left-4 peer-focus:text-xs peer-focus:text-white/80 peer-focus:bg-primary/20 peer-focus:px-2 peer-focus:rounded-md">
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 pr-4 flex items-center"
                      >
                        {showPassword ? (
                          <EyeOff className="h-5 w-5 text-white/40 hover:text-white/70 transition-colors" />
                        ) : (
                          <Eye className="h-5 w-5 text-white/40 hover:text-white/70 transition-colors" />
                        )}
                      </button>
                      {loginForm.formState.errors.password && (
                        <div className="absolute -bottom-6 left-0 text-red-300 text-sm animate-in slide-in-from-left-2">
                          {loginForm.formState.errors.password.message}
                        </div>
                      )}
                    </div>

                    <div className="pt-4">
                      <button
                        type="submit"
                        disabled={loginMutation.isPending}
                        data-testid="button-login"
                        className="w-full bg-gradient-to-r from-white to-white/90 text-primary font-bold py-4 px-6 rounded-2xl transform transition-all duration-300 hover:scale-105 hover:shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed group"
                      >
                        {loginMutation.isPending ? (
                          <div className="flex items-center justify-center">
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary mr-2"></div>
                            Signing in...
                          </div>
                        ) : (
                          <div className="flex items-center justify-center">
                            <Sparkles className="h-5 w-5 mr-2 group-hover:rotate-12 transition-transform" />
                            Sign In
                          </div>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {activeTab === "register" && (
              <div className="animate-in fade-in-50 slide-in-from-bottom-4 duration-500">
                <div className="backdrop-blur-xl bg-white/10 p-8 rounded-3xl border border-white/20 shadow-2xl">
                  <div className="text-center mb-8">
                    <h2 className="text-2xl font-bold text-white mb-2">Join WAYMARK</h2>
                    <p className="text-white/70">Start your accountability journey today</p>
                  </div>
                  
                  <form onSubmit={registerForm.handleSubmit(onRegister)} className="space-y-6">
                    {/* Modern Email Input */}
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Mail className="h-5 w-5 text-white/40 group-focus-within:text-white/70 transition-colors" />
                      </div>
                      <input
                        type="email"
                        {...registerForm.register("email")}
                        data-testid="input-register-email"
                        className="w-full pl-12 pr-4 py-4 bg-white/5 backdrop-blur-md border border-white/20 rounded-2xl text-white placeholder-transparent focus:outline-none focus:border-white/40 focus:bg-white/10 transition-all duration-300 peer"
                        placeholder="your@email.com"
                      />
                      <label className="absolute left-12 top-4 text-white/60 transition-all duration-300 pointer-events-none peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-focus:-top-2 peer-focus:left-4 peer-focus:text-xs peer-focus:text-white/80 peer-focus:bg-primary/20 peer-focus:px-2 peer-focus:rounded-md">
                        Email Address
                      </label>
                      {registerForm.formState.errors.email && (
                        <div className="absolute -bottom-6 left-0 text-red-300 text-sm animate-in slide-in-from-left-2">
                          {registerForm.formState.errors.email.message}
                        </div>
                      )}
                    </div>

                    {/* Modern Name Input */}
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <User className="h-5 w-5 text-white/40 group-focus-within:text-white/70 transition-colors" />
                      </div>
                      <input
                        type="text"
                        {...registerForm.register("displayName")}
                        data-testid="input-register-name"
                        className="w-full pl-12 pr-4 py-4 bg-white/5 backdrop-blur-md border border-white/20 rounded-2xl text-white placeholder-transparent focus:outline-none focus:border-white/40 focus:bg-white/10 transition-all duration-300 peer"
                        placeholder="John Doe"
                      />
                      <label className="absolute left-12 top-4 text-white/60 transition-all duration-300 pointer-events-none peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-focus:-top-2 peer-focus:left-4 peer-focus:text-xs peer-focus:text-white/80 peer-focus:bg-primary/20 peer-focus:px-2 peer-focus:rounded-md">
                        Full Name
                      </label>
                      {registerForm.formState.errors.displayName && (
                        <div className="absolute -bottom-6 left-0 text-red-300 text-sm animate-in slide-in-from-left-2">
                          {registerForm.formState.errors.displayName.message}
                        </div>
                      )}
                    </div>

                    {/* Modern Password Input */}
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Lock className="h-5 w-5 text-white/40 group-focus-within:text-white/70 transition-colors" />
                      </div>
                      <input
                        type={showPassword ? "text" : "password"}
                        {...registerForm.register("password")}
                        data-testid="input-register-password"
                        className="w-full pl-12 pr-12 py-4 bg-white/5 backdrop-blur-md border border-white/20 rounded-2xl text-white placeholder-transparent focus:outline-none focus:border-white/40 focus:bg-white/10 transition-all duration-300 peer"
                        placeholder="••••••••"
                      />
                      <label className="absolute left-12 top-4 text-white/60 transition-all duration-300 pointer-events-none peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-focus:-top-2 peer-focus:left-4 peer-focus:text-xs peer-focus:text-white/80 peer-focus:bg-primary/20 peer-focus:px-2 peer-focus:rounded-md">
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 pr-4 flex items-center"
                      >
                        {showPassword ? (
                          <EyeOff className="h-5 w-5 text-white/40 hover:text-white/70 transition-colors" />
                        ) : (
                          <Eye className="h-5 w-5 text-white/40 hover:text-white/70 transition-colors" />
                        )}
                      </button>
                      {registerForm.formState.errors.password && (
                        <div className="absolute -bottom-6 left-0 text-red-300 text-sm animate-in slide-in-from-left-2">
                          {registerForm.formState.errors.password.message}
                        </div>
                      )}
                    </div>

                    {/* Modern Confirm Password Input */}
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Lock className="h-5 w-5 text-white/40 group-focus-within:text-white/70 transition-colors" />
                      </div>
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        {...registerForm.register("confirmPassword")}
                        data-testid="input-register-confirm"
                        className="w-full pl-12 pr-12 py-4 bg-white/5 backdrop-blur-md border border-white/20 rounded-2xl text-white placeholder-transparent focus:outline-none focus:border-white/40 focus:bg-white/10 transition-all duration-300 peer"
                        placeholder="••••••••"
                      />
                      <label className="absolute left-12 top-4 text-white/60 transition-all duration-300 pointer-events-none peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-focus:-top-2 peer-focus:left-4 peer-focus:text-xs peer-focus:text-white/80 peer-focus:bg-primary/20 peer-focus:px-2 peer-focus:rounded-md">
                        Confirm Password
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute inset-y-0 right-0 pr-4 flex items-center"
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="h-5 w-5 text-white/40 hover:text-white/70 transition-colors" />
                        ) : (
                          <Eye className="h-5 w-5 text-white/40 hover:text-white/70 transition-colors" />
                        )}
                      </button>
                      {registerForm.formState.errors.confirmPassword && (
                        <div className="absolute -bottom-6 left-0 text-red-300 text-sm animate-in slide-in-from-left-2">
                          {registerForm.formState.errors.confirmPassword.message}
                        </div>
                      )}
                    </div>

                    <div className="pt-4">
                      <button
                        type="submit"
                        disabled={registerMutation.isPending}
                        data-testid="button-register"
                        className="w-full bg-gradient-to-r from-white to-white/90 text-primary font-bold py-4 px-6 rounded-2xl transform transition-all duration-300 hover:scale-105 hover:shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed group"
                      >
                        {registerMutation.isPending ? (
                          <div className="flex items-center justify-center">
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary mr-2"></div>
                            Creating account...
                          </div>
                        ) : (
                          <div className="flex items-center justify-center">
                            <Sparkles className="h-5 w-5 mr-2 group-hover:rotate-12 transition-transform" />
                            Create Account
                          </div>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </Tabs>
        </div>
      </div>

      {/* Right side - Hero */}
      <div className="flex-1 flex items-center justify-center p-8 relative z-10">
        <div className="text-center text-white max-w-2xl">
          <div className="w-32 h-32 bg-white/10 backdrop-blur-xl rounded-full flex items-center justify-center mx-auto mb-8 border border-white/20 shadow-2xl">
            <Cross className="w-16 h-16 text-white drop-shadow-xl" />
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

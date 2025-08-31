import { signInWithPopup, GoogleAuthProvider } from "firebase/auth";
import { auth } from "./firebase";

const provider = new GoogleAuthProvider();

// Call this function when the user clicks on the "Login with Google" button
export async function signInWithGoogle() {
  try {
    console.log("Starting Google popup sign-in...");
    const result = await signInWithPopup(auth, provider);
    console.log("Google sign-in successful:", result.user);
    return result;
  } catch (error) {
    console.error("Error signing in with Google:", error);
    throw error;
  }
}
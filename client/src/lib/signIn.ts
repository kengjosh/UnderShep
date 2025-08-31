import { signInWithRedirect, GoogleAuthProvider } from "firebase/auth";
import { auth } from "./firebase";

const provider = new GoogleAuthProvider();

// Call this function when the user clicks on the "Login with Google" button
export function signInWithGoogle() {
  return signInWithRedirect(auth, provider);
}
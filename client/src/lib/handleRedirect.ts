import { getRedirectResult, GoogleAuthProvider } from "firebase/auth";
import { auth } from "./firebase";

// Call this function on page load when the user is redirected back to your site
export async function handleRedirect() {
  try {
    console.log("Firebase auth state:", auth.currentUser);
    console.log("Getting redirect result...");
    
    const result = await getRedirectResult(auth);
    console.log("Redirect result:", result);
    
    if (result) {
      console.log("Found redirect result with user:", result.user);
      // This gives you a Google Access Token. You can use it to access Google APIs.
      const credential = GoogleAuthProvider.credentialFromResult(result);
      const token = credential?.accessToken;

      // The signed-in user info.
      const user = result.user;
      
      return { user, token };
    }
    
    // Check if user is already signed in from a previous session
    if (auth.currentUser) {
      console.log("User already signed in:", auth.currentUser);
      return { user: auth.currentUser, token: null };
    }
    
    console.log("No redirect result and no current user");
    return null;
  } catch (error: any) {
    // Handle Errors here.
    const errorCode = error.code;
    const errorMessage = error.message;
    // The email of the user's account used.
    const email = error.customData?.email;
    // The AuthCredential type that was used.
    const credential = GoogleAuthProvider.credentialFromError(error);
    
    console.error("Firebase auth redirect error:", { errorCode, errorMessage, email });
    throw error;
  }
}
import { auth, db, googleProvider } from './firebase-config.js';
import { 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    signInWithPopup, 
    onAuthStateChanged,
    updateProfile
} from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";
import { doc, setDoc, getDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

// DOM Elements
const signupForm = document.getElementById('signup-form');
const loginForm = document.getElementById('login-form');
const showLoginBtn = document.getElementById('show-login');
const showSignupBtn = document.getElementById('show-signup');

// Toggle between Login and Signup
if (showLoginBtn && showSignupBtn) {
    showLoginBtn.addEventListener('click', () => {
        signupForm.classList.remove('active');
        signupForm.classList.add('hidden');
        loginForm.classList.remove('hidden');
        loginForm.classList.add('active');
    });

    showSignupBtn.addEventListener('click', () => {
        loginForm.classList.remove('active');
        loginForm.classList.add('hidden');
        signupForm.classList.remove('hidden');
        signupForm.classList.add('active');
    });
}

// Redirect if user is already logged in
onAuthStateChanged(auth, (user) => {
    if (user) {
        window.location.href = "index.html"; // Redirect to app if authenticated
    }
});

// Utility to create user doc in Firestore
async function createUserDocument(user, additionalData = {}) {
    if (!user) return;
    const userRef = doc(db, "users", user.uid);
    const snapShot = await getDoc(userRef);
    if (!snapShot.exists()) {
        const { displayName, email } = user;
        try {
            await setDoc(userRef, {
                displayName,
                email,
                createdAt: serverTimestamp(),
                ...additionalData
            });
        } catch (error) {
            console.error("Error creating user document", error);
        }
    }
}

// Sign Up Logic
const signupBtn = document.getElementById('signup-btn');
if (signupBtn) {
    signupBtn.addEventListener('click', async () => {
        const name = document.getElementById('signup-name').value;
        const email = document.getElementById('signup-email').value;
        const password = document.getElementById('signup-password').value;
        const errorMsg = document.getElementById('signup-error');
        errorMsg.innerText = '';

        if(!name || !email || !password) {
            errorMsg.innerText = 'Please fill all fields.';
            return;
        }

        try {
            signupBtn.innerText = 'Loading...';
            signupBtn.disabled = true;
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            await updateProfile(userCredential.user, { displayName: name });
            await createUserDocument(userCredential.user, { displayName: name });
            // onAuthStateChanged will redirect
        } catch (error) {
            signupBtn.innerText = 'Sign Up';
            signupBtn.disabled = false;
            errorMsg.innerText = error.message.replace('Firebase: ', '');
        }
    });
}

// Log In Logic
const loginBtn = document.getElementById('login-btn');
if (loginBtn) {
    loginBtn.addEventListener('click', async () => {
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        const errorMsg = document.getElementById('login-error');
        errorMsg.innerText = '';

        if(!email || !password) {
            errorMsg.innerText = 'Please fill all fields.';
            return;
        }

        try {
            loginBtn.innerText = 'Loading...';
            loginBtn.disabled = true;
            await signInWithEmailAndPassword(auth, email, password);
            // onAuthStateChanged will handle redirection
        } catch (error) {
            loginBtn.innerText = 'Log In';
            loginBtn.disabled = false;
            errorMsg.innerText = "Invalid email or password.";
        }
    });
}

// Google Sign-In Logic
async function handleGoogleSignIn() {
    try {
        const result = await signInWithPopup(auth, googleProvider);
        await createUserDocument(result.user);
        // onAuthStateChanged redirects
    } catch (error) {
        console.error("Google Sign In Error:", error);
        alert(error.message);
    }
}

const googleSignupBtn = document.getElementById('google-signup-btn');
const googleLoginBtn = document.getElementById('google-login-btn');

if (googleSignupBtn) googleSignupBtn.addEventListener('click', handleGoogleSignIn);
if (googleLoginBtn) googleLoginBtn.addEventListener('click', handleGoogleSignIn);

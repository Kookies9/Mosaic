import { auth } from "./firebase/main.js";
import {
  GoogleAuthProvider,
  signInWithRedirect,
  getRedirectResult,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  onAuthStateChanged
} from "firebase/auth";

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

const messages = $("#messages");
const tabSignin = $("#tab-signin");
const tabSignup = $("#tab-signup");
const panelSignin = $("#panel-signin");
const panelSignup = $("#panel-signup");
const formSignin = $("#form-signin");
const formSignup = $("#form-signup");
const btnGoogle = $("#btn-google");

function setMessage(text, type = "info") {
  messages.innerHTML = "";
  if (!text) return;
  const div = document.createElement("div");
  div.className = `message ${type}`;
  div.textContent = text;
  messages.appendChild(div);
}

function setLoading(loading) {
  const buttons = $$('button[type="submit"], #btn-google');
  buttons.forEach((b) => {
    b.disabled = loading;
    b.classList.toggle("loading", loading);
  });
}

function switchTab(which) {
  const signinActive = which === "signin";
  tabSignin.classList.toggle("active", signinActive);
  tabSignup.classList.toggle("active", !signinActive);
  tabSignin.setAttribute("aria-selected", String(signinActive));
  tabSignup.setAttribute("aria-selected", String(!signinActive));
  panelSignin.classList.toggle("hidden", !signinActive);
  panelSignup.classList.toggle("hidden", signinActive);
}

function mapFirebaseError(code) {
  const map = {
    "auth/invalid-credential": "The email or password is incorrect.",
    "auth/invalid-email": "The email address is not valid.",
    "auth/missing-password": "Please enter your password.",
    "auth/weak-password": "Password should be at least 6 characters.",
    "auth/email-already-in-use": "That email is already in use. Try signing in instead.",
    "auth/popup-closed-by-user": "The sign-in popup was closed before completing.",
  };
  return map[code] || "Authentication failed. Please try again.";
}

function redirectAfterAuth() {
  window.location.href = "./index.html";
}

// Early check for Firebase initialization
if (!auth) {
  setMessage("Authentication isn't configured yet. Add your Firebase credentials to the .env file and reload.", "error");
} else {
  // If already signed in, redirect
  onAuthStateChanged(auth, (user) => {
    if (user) redirectAfterAuth();
  });

  // Handle redirect result from Google sign-in
  getRedirectResult(auth)
    .then((result) => {
      if (result && result.user) {
        // User successfully signed in via redirect
        setMessage("Signed in with Google! Redirecting...", "success");
        redirectAfterAuth();
      }
    })
    .catch((error) => {
      if (error.code === "auth/popup-closed-by-user" ||
          error.code === "auth/cancelled-popup-request" ||
          error.code === "auth/user-cancelled") {
        setMessage("Google sign-in was cancelled. Please try again.", "error");
      } else {
        setMessage(mapFirebaseError(error?.code), "error");
      }
      setLoading(false);
    });
}

// Tab interactions
if (tabSignin && tabSignup) {
  tabSignin.addEventListener("click", () => switchTab("signin"));
  tabSignup.addEventListener("click", () => switchTab("signup"));
}

// Sign in form
if (formSignin) {
  formSignin.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!auth) return;
    const email = (document.getElementById("signin-email").value || "").trim();
    const password = document.getElementById("signin-password").value || "";
    if (!email || !password) {
      setMessage("Please enter both email and password.", "error");
      return;
    }
    try {
      setLoading(true);
      await signInWithEmailAndPassword(auth, email, password);
      setMessage("Signed in! Redirecting...", "success");
      redirectAfterAuth();
    } catch (err) {
      setMessage(mapFirebaseError(err?.code), "error");
    } finally {
      setLoading(false);
    }
  });
}

// Sign up form
if (formSignup) {
  formSignup.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!auth) return;
    const email = (document.getElementById("signup-email").value || "").trim();
    const password = document.getElementById("signup-password").value || "";
    const password2 = document.getElementById("signup-password2").value || "";
    if (!email || !password || !password2) {
      setMessage("Please fill out all fields.", "error");
      return;
    }
    if (password !== password2) {
      setMessage("Passwords do not match.", "error");
      return;
    }
    try {
      setLoading(true);
      await createUserWithEmailAndPassword(auth, email, password);
      setMessage("Account created! Redirecting...", "success");
      redirectAfterAuth();
    } catch (err) {
      setMessage(mapFirebaseError(err?.code), "error");
    } finally {
      setLoading(false);
    }
  });
}

// Google sign-in
if (btnGoogle) {
  btnGoogle.addEventListener("click", async () => {
    if (!auth) return;
    const provider = new GoogleAuthProvider();
    try {
      setLoading(true);
      setMessage("Redirecting to Google for sign-in...", "info");
      await signInWithRedirect(auth, provider);
      // The redirect will navigate away from this page
    } catch (err) {
      setMessage(mapFirebaseError(err?.code), "error");
      setLoading(false);
    }
  });
}

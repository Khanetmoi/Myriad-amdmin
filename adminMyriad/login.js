import { auth } from "./config.js";
import { signInWithEmailAndPassword } from "firebase/auth";

const form = document.getElementById("loginForm");
const error = document.getElementById("error");

form.addEventListener("submit", async e => {
  e.preventDefault();

  const email = form.email.value;
  const password = form.password.value;

  try {
    await signInWithEmailAndPassword(auth, email, password);
    window.location.href = "/admin.html";
  } catch (err) {
    error.textContent = "Invalid email or password";
  }
});

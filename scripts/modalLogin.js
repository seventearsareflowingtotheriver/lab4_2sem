const modalWindow = document.getElementById("login");
const modalBtn = document.getElementById("login-btn");
const loginForm = document.getElementById("login-form");
const authTitle = document.getElementById("auth-title");
const authError = document.getElementById("auth-error");
const authSuccess = document.getElementById("auth-success");
const confirmPassword = document.getElementById("confirm-password");
const authSubmitBtn = document.getElementById("auth-submit-btn");
const authToggleBtn = document.getElementById("auth-toggle-btn");

let isLoginMode = true;
window.userRole = "guest";

if (authToggleBtn) {
    authToggleBtn.addEventListener("click", () => {
        isLoginMode = !isLoginMode;
        authTitle.innerText = isLoginMode ? "Log In" : "Sign Up";
        authSubmitBtn.innerText = isLoginMode ? "Log In" : "Sign Up";
        authToggleBtn.innerText = isLoginMode ? "Sign Up" : "Log In";
        confirmPassword.style.display = isLoginMode ? "none" : "block";
        confirmPassword.required = !isLoginMode;
        authError.style.display = "none";
        authSuccess.style.display = "none";
    });
}

if (modalBtn) {
    modalBtn.addEventListener("click", () => {
        modalWindow.classList.add("show");
        authError.style.display = "none";
        authSuccess.style.display = "none";
    });
}

window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modalWindow) {
        modalWindow.classList.remove("show");
    }
});

if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        
        let username = document.getElementById("username").value;
        let password = document.getElementById("password").value;
        let confirmPass = confirmPassword.value;

        authError.style.display = "none";
        authSuccess.style.display = "none";

        if (!isLoginMode) {
            if (username.length < 4) return showError("Username must be at least 4 chars.");
            if (password.length < 6) return showError("Password must be at least 6 chars.");
            if (password.includes(" ")) return showError("Spaces are not allowed.");
            if (!/\p{Lu}/u.test(password)) return showError("Uppercase letter required.");
            if (/[\p{L}--[a-zA-Z]]/v.test(password)) return showError("Only Latin letters.");
            if (password !== confirmPass) return showError("Passwords mismatch.");
        } else {
            if (!username || !password) return showError("Authorization failed.");
        }

        try {
            let endpoint = isLoginMode ? "/api/login" : "/api/register";
            let response = await fetch(`https://backend-for-students-production.up.railway.app${endpoint}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, password })
            });
            
            let data = await response.json();
            
            if (response.ok) {
                window.token = data.token;
                window.userRole = username === "admin" ? "admin" : "user";
                document.dispatchEvent(new Event("authStateChanged"));

                authSuccess.innerText = isLoginMode ? "Access granted." : "Registration complete.";
                authSuccess.style.display = "block";
                
                setTimeout(() => {
                    modalWindow.classList.remove("show");
                    loginForm.reset();
                }, 1200);
            } else {
                showError(isLoginMode ? "Authorization failed." : data.message || "Registration error.");
            }
        } catch(err) {
            showError("Server offline.");
        }
    });
}

function showError(text) {
    authError.innerText = text;
    authError.style.display = "block";
}
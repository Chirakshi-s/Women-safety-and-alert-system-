// SAFEHER - REGISTER AND LOGIN (connected to Flask backend)

async function api(path, method = "GET", body = null) {
    const opts = {
        method: method,
        headers: { "Content-Type": "application/json" },
        credentials: "include"
    };
    if (body) opts.body = JSON.stringify(body);
    const res = await fetch(path, opts);
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, data: data };
}

// REGISTRATION FORM
const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const name = document.getElementById("fullName").value.trim();
        const email = document.getElementById("regEmail").value.trim();
        const phone = document.getElementById("phone").value.trim();
        const password = document.getElementById("regPassword").value;
        const confirmPassword = document.getElementById("confirmPassword").value;
        const terms = document.getElementById("terms").checked;

        if (name.length < 3) {
            alert("Please enter a valid full name.");
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            alert("Please enter a valid email address.");
            return;
        }
        if (!/^[0-9]{10}$/.test(phone)) {
            alert("Mobile number must contain 10 digits.");
            return;
        }
        if (password.length < 8) {
            alert("Password must contain at least 8 characters.");
            return;
        }
        if (password !== confirmPassword) {
            alert("Passwords do not match!");
            return;
        }
        if (!terms) {
            alert("Please accept Terms & Conditions.");
            return;
        }

        const r = await api("/api/register", "POST", { name, email, password, phone });

        if (!r.ok) {
            alert(r.data.error || "Registration failed.");
            return;
        }

        alert("Registered successfully! Please login.");
        window.location.href = "login.html";
    });
}

// LOGIN FORM
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        if (!email || !password) {
            alert("Please enter email and password.");
            return;
        }

        const r = await api("/api/login", "POST", { email, password });
        if (!r.ok) {
            alert(r.data.error || "Login failed.");
            return;
        }

        window.location.href = "dashboard.html";
    });
}
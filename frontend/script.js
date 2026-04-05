// script.js
// ── Page Navigation ───────────────────────────
function goTo(pageId) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    // Show target
    document.getElementById('page-' + pageId)?.classList.add('active');
    // Update nav button active state
    document.querySelectorAll('.nav-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.page === pageId);
    });
}

// Nav buttons
document.querySelectorAll('.nav-btn[data-page]').forEach(btn => {
    btn.addEventListener('click', () => goTo(btn.dataset.page));
});

// Brand click → home
document.querySelector('.nav-brand').addEventListener('click', () => goTo('hero'));

// In-page CTA buttons (hero & about pages)
document.querySelectorAll('[data-page]').forEach(el => {
    if (el.classList.contains('nav-btn')) return; // already handled
    el.addEventListener('click', () => goTo(el.dataset.page));
});

// ── BMI Live Calculation ──────────────────────
const authModal = document.getElementById("authModal");
const authForm = document.getElementById("authForm");
const authTabs = document.querySelectorAll(".auth-tab");
const authTitle = document.getElementById("authTitle");
const authSubtitle = document.getElementById("authSubtitle");
const authNameField = document.getElementById("authNameField");
const authNameInput = document.getElementById("authName");
const authEmailInput = document.getElementById("authEmail");
const authPasswordInput = document.getElementById("authPassword");
const authSubmitBtn = document.getElementById("authSubmitBtn");
const authFeedback = document.getElementById("authFeedback");
const authLinks = document.getElementById("authLinks");
const authUser = document.getElementById("authUser");
const authUserName = document.getElementById("authUserName");
const signinBtn = document.getElementById("signinBtn");
const signupBtn = document.getElementById("signupBtn");
const logoutBtn = document.getElementById("logoutBtn");
const authClose = document.getElementById("authClose");
const downloadBtn = document.getElementById("downloadBtn");

const AUTH_STORAGE_KEY = "ovarycare_user";
let authMode = "signin";

function readStoredUser() {
    try {
        return JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY));
    } catch (err) {
        return null;
    }
}

function writeStoredUser(user) {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
}

function clearStoredUser() {
    localStorage.removeItem(AUTH_STORAGE_KEY);
}

function updateAuthUI() {
    const user = readStoredUser();
    const isLoggedIn = !!(user && user.name);

    authLinks.classList.toggle("hidden", isLoggedIn);
    authUser.classList.toggle("hidden", !isLoggedIn);
    authUserName.textContent = isLoggedIn ? `Hi, ${user.name}` : "Welcome";
    downloadBtn.textContent = isLoggedIn ? "Download Result" : "Sign In to Download";
    downloadBtn.classList.toggle("auth-required", !isLoggedIn);
}

function clearAuthFeedback() {
    authFeedback.textContent = "";
    authFeedback.className = "auth-feedback hidden";
}

function setAuthFeedback(message, type) {
    authFeedback.textContent = message;
    authFeedback.className = `auth-feedback ${type}`;
}

function setAuthMode(mode) {
    authMode = mode;
    const isSignup = mode === "signup";

    authTabs.forEach(tab => {
        tab.classList.toggle("active", tab.dataset.authMode === mode);
    });

    authNameField.classList.toggle("hidden", !isSignup);
    authNameInput.required = isSignup;
    authTitle.textContent = isSignup ? "Create your account" : "Welcome back";
    authSubtitle.textContent = isSignup
        ? "Sign up to store your local access details for this project."
        : "Sign in to continue using your local PCOD workspace.";
    authSubmitBtn.textContent = isSignup ? "Sign Up" : "Sign In";
    clearAuthFeedback();
}

function openAuthModal(mode) {
    setAuthMode(mode);
    authForm.reset();
    clearAuthFeedback();
    authModal.classList.remove("hidden");
}

function closeAuthModal() {
    authModal.classList.add("hidden");
    clearAuthFeedback();
}

signinBtn.addEventListener("click", () => openAuthModal("signin"));
signupBtn.addEventListener("click", () => openAuthModal("signup"));
authClose.addEventListener("click", closeAuthModal);

authTabs.forEach(tab => {
    tab.addEventListener("click", () => setAuthMode(tab.dataset.authMode));
});

authModal.addEventListener("click", (event) => {
    if (event.target === authModal) {
        closeAuthModal();
    }
});

logoutBtn.addEventListener("click", () => {
    clearStoredUser();
    updateAuthUI();
});

authForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const payload = {
        name: authNameInput.value.trim(),
        email: authEmailInput.value.trim(),
        password: authPasswordInput.value
    };

    clearAuthFeedback();
    authSubmitBtn.disabled = true;

    try {
        const endpoint = authMode === "signup" ? "signup" : "signin";
        const response = await fetch(`http://127.0.0.1:5000/${endpoint}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Authentication failed.");
        }

        writeStoredUser(result.user);
        updateAuthUI();
        setAuthFeedback(result.message, "success");

        setTimeout(() => {
            closeAuthModal();
            authForm.reset();
            goTo("tool");
        }, 500);
    } catch (err) {
        setAuthFeedback(err.message || "Could not reach the authentication service.", "error");
    } finally {
        authSubmitBtn.disabled = false;
    }
});

const weightInput = document.getElementById("weight");
const heightInput = document.getElementById("height");

function updateBMI() {
    const w = parseFloat(weightInput.value);
    const h = parseFloat(heightInput.value);
    if (!w || !h || h < 50) return;

    const hm  = h / 100;
    const bmi = w / (hm * hm);

    document.getElementById("bmiNumber").textContent = bmi.toFixed(1);

    let cat = "", cls = "";
    if      (bmi < 18.5) { cat = "Underweight"; cls = "underweight"; }
    else if (bmi < 25)   { cat = "Normal";       cls = "normal";      }
    else if (bmi < 30)   { cat = "Overweight";   cls = "overweight";  }
    else                 { cat = "Obese";         cls = "obese";       }

    const catEl = document.getElementById("bmiCategory");
    catEl.textContent = cat;
    catEl.className   = "bmi-category " + cls;

    const min = 16, max = 40;
    const pct = Math.min(Math.max(((bmi - min) / (max - min)) * 100, 0), 100);
    document.getElementById("bmiNeedle").style.left = pct + "%";
}

weightInput.addEventListener("input", updateBMI);
heightInput.addEventListener("input", updateBMI);

// ── Toggle State Labels ───────────────────────
["hair", "skin", "pimples", "fastfood", "exercise"].forEach(id => {
    const cb  = document.getElementById(id);
    const val = document.getElementById(id + "-val");
    if (!cb || !val) return;
    cb.addEventListener("change", () => {
        val.textContent = cb.checked ? "Yes" : "No";
    });
});

// ── Result State ─────────────────────────────
function setResultState(state) {
    document.getElementById("rpIdle")   .classList.toggle("hidden", state !== "idle");
    document.getElementById("rpLoading").classList.toggle("hidden", state !== "loading");
    document.getElementById("rpResult") .classList.toggle("hidden", state !== "result");
}

// ── Chart ─────────────────────────────────────
let myChart = null;
let lastAssessment = null;

function downloadResultReport() {
    if (!lastAssessment) {
        alert("Please run a prediction first, then download the result.");
        return;
    }

    const currentUser = readStoredUser();
    if (!currentUser || !currentUser.name) {
        openAuthModal("signin");
        setAuthFeedback("Please sign in to download your test result.", "error");
        return;
    }

    const reportLines = [
        "OvaryCare PCOD Test Result",
        "==========================",
        `Generated: ${new Date().toLocaleString()}`,
        `User: ${currentUser.name}`,
        "",
        "Prediction Summary",
        "------------------",
        `Verdict: ${lastAssessment.verdict}`,
        `Risk Score: ${lastAssessment.risk}%`,
        `Prediction: ${lastAssessment.prediction}`,
        `BMI: ${lastAssessment.bmi}`,
        "",
        "Submitted Parameters",
        "--------------------",
        `Age: ${lastAssessment.inputs.age}`,
        `Weight (kg): ${lastAssessment.inputs.weight}`,
        `Height (cm): ${lastAssessment.inputs.height}`,
        `Cycle Type: ${lastAssessment.inputs.cycle}`,
        `Cycle Length (days): ${lastAssessment.inputs.cycleLength}`,
        `Excess Body Hair: ${lastAssessment.inputs.hair}`,
        `Skin Darkening: ${lastAssessment.inputs.skin}`,
        `Pimples / Acne: ${lastAssessment.inputs.pimples}`,
        `Frequent Fast Food: ${lastAssessment.inputs.fastfood}`,
        `Regular Exercise: ${lastAssessment.inputs.exercise}`
    ];

    const blob = new Blob([reportLines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const timestamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");

    link.href = url;
    link.download = `ovarycare-result-${timestamp}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

function renderDonut(risk) {
    const ctx = document.getElementById("chart").getContext("2d");
    if (myChart) { myChart.destroy(); }

    const isHigh = risk >= 50;
    myChart = new Chart(ctx, {
        type: "doughnut",
        data: {
            labels: ["Risk", "Safe"],
            datasets: [{
                data: [risk, 100 - risk],
                backgroundColor: [isHigh ? "#e11d48" : "#b5294e", "#f1e8ec"],
                borderWidth: 0,
                hoverOffset: 4
            }]
        },
        options: {
            cutout: "76%",
            animation: { animateRotate: true, duration: 800 },
            plugins: { legend: { display: false }, tooltip: { enabled: false } }
        },
        plugins: [{
            id: "centerLabel",
            afterDraw(chart) {
                const { ctx, chartArea: { top, bottom, left, right } } = chart;
                const cx = (left + right) / 2, cy = (top + bottom) / 2;
                ctx.save();
                ctx.textAlign = "center"; ctx.textBaseline = "middle";
                ctx.fillStyle = "#1a0a10";
                ctx.font = "bold 24px 'Playfair Display', serif";
                ctx.fillText(risk + "%", cx, cy - 7);
                ctx.font = "11px 'DM Sans', sans-serif";
                ctx.fillStyle = "#7a5060";
                ctx.fillText("Risk Score", cx, cy + 13);
                ctx.restore();
            }
        }]
    });
}

// ── Form Submit ───────────────────────────────
document.getElementById("form").addEventListener("submit", async function(e) {
    e.preventDefault();

    const weightVal = +document.getElementById("weight").value;
    const heightCm  = +document.getElementById("height").value;
    const bmiVal    = weightVal / Math.pow(heightCm / 100, 2);

    const formData = {
        age:          +document.getElementById("age").value,
        weight:       weightVal,
        height:       heightCm,
        bmi:          bmiVal,
        cycle:        +document.getElementById("cycle").value,
        cycle_length: +document.getElementById("cycle_length").value,
        hair:         document.getElementById("hair").checked    ? 1 : 0,
        skin:         document.getElementById("skin").checked    ? 1 : 0,
        pimples:      document.getElementById("pimples").checked ? 1 : 0,
        fastfood:     document.getElementById("fastfood").checked? 1 : 0,
        exercise:     document.getElementById("exercise").checked? 1 : 0
    };

    setResultState("loading");

    try {
        const res    = await fetch("http://127.0.0.1:5000/predict", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(formData)
        });
        const result = await res.json();

        const isHigh   = result.prediction === 1;
        const risk     = result.risk;
        const rpResult = document.getElementById("rpResult");

        rpResult.className = "rp-result " + (isHigh ? "high-risk" : "low-risk");

        document.getElementById("verdictIcon").textContent = isHigh ? "⚠️" : "✅";
        document.getElementById("verdictText").textContent = isHigh ? "High Risk of PCOD" : "Low Risk of PCOD";
        document.getElementById("verdictSub") .textContent = isHigh
            ? "We recommend consulting a gynecologist."
            : "Your parameters suggest a lower risk. Stay healthy!";

        document.getElementById("dtRisk").textContent = risk + "%";
        document.getElementById("dtPred").textContent = isHigh ? "Positive" : "Negative";
        document.getElementById("dtBmi") .textContent = bmiVal.toFixed(1);

        lastAssessment = {
            verdict: isHigh ? "High Risk of PCOD" : "Low Risk of PCOD",
            risk: Math.round(risk),
            prediction: isHigh ? "Positive" : "Negative",
            bmi: bmiVal.toFixed(1),
            inputs: {
                age: formData.age,
                weight: formData.weight,
                height: formData.height,
                cycle: formData.cycle === 1 ? "Irregular" : "Regular",
                cycleLength: formData.cycle_length,
                hair: formData.hair ? "Yes" : "No",
                skin: formData.skin ? "Yes" : "No",
                pimples: formData.pimples ? "Yes" : "No",
                fastfood: formData.fastfood ? "Yes" : "No",
                exercise: formData.exercise ? "Yes" : "No"
            }
        };

        renderDonut(Math.round(risk));
        setResultState("result");

    } catch (err) {
        setResultState("idle");
        alert("⚠️ Could not connect to the backend.\nMake sure Flask is running at http://127.0.0.1:5000");
        console.error(err);
    }
});

// ── Reset ─────────────────────────────────────
document.getElementById("resetBtn").addEventListener("click", () => {
    document.getElementById("form").reset();
    document.getElementById("bmiNumber")  .textContent = "—";
    document.getElementById("bmiCategory").textContent = "";
    document.getElementById("bmiCategory").className   = "bmi-category";
    document.getElementById("bmiNeedle")  .style.left  = "0%";
    ["hair","skin","pimples","fastfood","exercise"].forEach(id => {
        const v = document.getElementById(id + "-val");
        if (v) v.textContent = "No";
    });
    lastAssessment = null;
    setResultState("idle");
});

document.getElementById("downloadBtn").addEventListener("click", downloadResultReport);

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !authModal.classList.contains("hidden")) {
        closeAuthModal();
    }
});

updateAuthUI();

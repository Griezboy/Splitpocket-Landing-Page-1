// Controls which step is showing on auth.html.
var flow = "register";      // "register" or "login"
var steps = document.querySelectorAll(".step");

// Show one step, hide the rest
function showStep(flowName, stepName) {
  steps.forEach(function (s) {
    var match = s.dataset.flow === flowName && s.dataset.step === String(stepName);
    s.classList.toggle("show", match);
  });
}

// Tabs
function chooseFlow(name) {
  flow = name;
  document.getElementById("tab-register").classList.toggle("active", name === "register");
  document.getElementById("tab-login").classList.toggle("active", name === "login");
  showStep(name, 1);
}
document.getElementById("tab-register").onclick = function () { chooseFlow("register"); };
document.getElementById("tab-login").onclick = function () { chooseFlow("login"); };
if (location.hash === "#login") chooseFlow("login");

// Small helpers
function val(id) { return document.getElementById(id).value.trim(); }
function setError(stepEl, msg) { stepEl.querySelector(".error").textContent = msg; }
function isEmail(t) { return /^\S+@\S+\.\S+$/.test(t); }
function isPhone(t) { return /^[0-9+\s]{10,15}$/.test(t); }

// "Continue" / "Send code" buttons
document.querySelectorAll(".next").forEach(function (btn) {
  btn.onclick = function () {
    var stepEl = btn.closest(".step");
    var current = stepEl.dataset.step;
    setError(stepEl, "");

    if (flow === "register" && current === "1") {
      if (!val("first-name") || !val("last-name")) return setError(stepEl, "Please enter your first and last name.");
      showStep("register", 2);
    } else if (flow === "register" && current === "2") {
      if (!isEmail(val("reg-email"))) return setError(stepEl, "Please enter a valid email address.");
      if (!isPhone(val("reg-phone"))) return setError(stepEl, "Please enter a valid phone number.");
      goToOtp(val("reg-email"));
    } else if (flow === "login") {
      var id = val("login-id");
      if (!isEmail(id) && !isPhone(id)) return setError(stepEl, "Enter a valid email or phone number.");
      goToOtp(id);
    }
  };
});

// Back buttons
document.querySelectorAll(".back").forEach(function (btn) {
  btn.onclick = function () {
    var current = btn.closest(".step").dataset.step;
    if (current === "otp") showStep(flow, flow === "register" ? 2 : 1);
    else showStep(flow, 1);
  };
});

// ----- OTP -----
var otpBoxes = document.querySelectorAll(".otp input");
var countdown;

function goToOtp(sentTo) {
  document.getElementById("sent-to").textContent = sentTo;
  otpBoxes.forEach(function (b) { b.value = ""; });
  document.getElementById("otp-error").textContent = "";
  showStep("otp", "otp");
  otpBoxes[0].focus();
  startTimer();
}

// Move to the next box as the user types
otpBoxes.forEach(function (box, i) {
  box.oninput = function () {
    box.value = box.value.replace(/\D/g, "");
    if (box.value && i < otpBoxes.length - 1) otpBoxes[i + 1].focus();
  };
  box.onkeydown = function (e) {
    if (e.key === "Backspace" && !box.value && i > 0) otpBoxes[i - 1].focus();
  };
});

// 30 second resend timer
function startTimer() {
  var seconds = 30;
  clearInterval(countdown);
  document.getElementById("timer").textContent = seconds;
  document.getElementById("timer-text").style.display = "inline";
  document.getElementById("resend").style.display = "none";
  countdown = setInterval(function () {
    seconds--;
    document.getElementById("timer").textContent = seconds;
    if (seconds <= 0) {
      clearInterval(countdown);
      document.getElementById("timer-text").style.display = "none";
      document.getElementById("resend").style.display = "inline";
    }
  }, 1000);
}
document.getElementById("resend").onclick = function () { startTimer(); };

// Verify (no real server yet: any 6 digits will pass)
document.getElementById("verify").onclick = function () {
  var code = Array.from(otpBoxes).map(function (b) { return b.value; }).join("");
  if (code.length < 6) {
    document.getElementById("otp-error").textContent = "Please enter the 6-digit code.";
    return;
  }
  document.getElementById("done-title").textContent =
    flow === "register" ? "Account created!" : "You're logged in!";
  showStep("done", "done");
};

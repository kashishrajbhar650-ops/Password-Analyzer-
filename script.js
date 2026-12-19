const passwordInput = document.getElementById("password");
const toggleBtn = document.getElementById("toggleBtn");

const commonPasswords = [
    "password", "password123", "123456",
    "123456789", "qwerty", "admin",
    "letmein", "welcome", "iloveyou",
    "abc123", "111111", "12345678",
    "admin123", "password1"
];

const patterns = [
    "123", "234", "345", "456", "567",
    "678", "789", "890", "abc", "bcd",
    "cde", "qwerty", "asdf", "zxcv"
];

toggleBtn.addEventListener("click", () => {
    const hidden = passwordInput.type === "password";

    passwordInput.type = hidden ? "text" : "password";
    toggleBtn.textContent = hidden ? "HIDE" : "SHOW";
});

passwordInput.addEventListener("input", analyzePassword);

function setCheck(id, condition) {
    const element = document.getElementById(id);

    element.classList.toggle("valid", condition);
    element.querySelector("span").textContent =
        condition ? "✓" : "○";
}

function analyzePassword() {

    const password = passwordInput.value;
    const length = password.length;

    const upper = /[A-Z]/.test(password);
    const lower = /[a-z]/.test(password);
    const number = /[0-9]/.test(password);
    const special = /[^A-Za-z0-9]/.test(password);

    const types = [upper, lower, number, special]
        .filter(Boolean).length;

    const long = length >= 12;

    setCheck("upper", upper);
    setCheck("lower", lower);
    setCheck("number", number);
    setCheck("special", special);
    setCheck("long", long);

    document.getElementById("length").textContent = length;
    document.getElementById("types").textContent =
        types + " / 4";

    let pool = 0;

    if (lower) pool += 26;
    if (upper) pool += 26;
    if (number) pool += 10;
    if (special) pool += 33;

    // Approximate entropy assuming random character selection.
    const entropy = length && pool
        ? length * Math.log2(pool)
        : 0;

    document.getElementById("entropy").textContent =
        Math.round(entropy) + " bits";

    const vulnerabilities = [];
    const suggestions = [];

    let score = 0;

    // Length scoring
    score += Math.min(length / 20, 1) * 35;

    // Character diversity
    score += types * 10;

    // Entropy contribution
    score += Math.min(entropy / 80, 1) * 25;

    const lowerPassword = password.toLowerCase();

    const common = commonPasswords.includes(lowerPassword);

    const repeated = /(.)\1{2,}/.test(password);

    const sequence = patterns.some(pattern =>
        lowerPassword.includes(pattern)
    );

    const keyboard = /(qwerty|asdfgh|zxcvbn)/i
        .test(password);

    const onlyOneType = types === 1 && length > 0;

    if (!password) {
        score = 0;
        vulnerabilities.push("Waiting for password input.");
        suggestions.push("Enter a password to begin security analysis.");
    } else {

        if (common) {
            score -= 35;
            vulnerabilities.push(
                "⚠ Common password detected."
            );
            suggestions.push(
                "Avoid frequently used passwords."
            );
        }

        if (repeated) {
            score -= 15;
            vulnerabilities.push(
                "⚠ Repeated character pattern detected."
            );
            suggestions.push(
                "Avoid repeating the same character multiple times."
            );
        }

        if (sequence) {
            score -= 15;
            vulnerabilities.push(
                "⚠ Sequential character pattern detected."
            );
            suggestions.push(
                "Avoid predictable sequences such as 123 or abc."
            );
        }

        if (keyboard) {
            score -= 15;
            vulnerabilities.push(
                "⚠ Common keyboard pattern detected."
            );
            suggestions.push(
                "Avoid keyboard patterns such as QWERTY."
            );
        }

        if (length < 12) {
            vulnerabilities.push(
                "⚠ Password length is below 12 characters."
            );
            suggestions.push(
                "Use at least 12 characters; longer is preferable."
            );
        }

        if (!upper) {
            suggestions.push(
                "Consider adding uppercase letters."
            );
        }

        if (!lower) {
            suggestions.push(
                "Consider adding lowercase letters."
            );
        }

        if (!number) {
            suggestions.push(
                "Consider adding numbers."
            );
        }

        if (!special) {
            suggestions.push(
                "Consider adding special characters."
            );
        }

        if (onlyOneType) {
            vulnerabilities.push(
                "⚠ Only one character category is used."
            );
        }

        if (length >= 12 && !common &&
            !repeated && !sequence && !keyboard) {
            vulnerabilities.push(
                "✓ No basic predictable patterns detected."
            );
        }
    }

    score = Math.max(0, Math.min(100, Math.round(score)));

    let strength = "Weak";
    let color = "#ff5252";

    if (score >= 80) {
        strength = "Very Strong";
        color = "#25d99a";
    } else if (score >= 60) {
        strength = "Strong";
        color = "#54a0ff";
    } else if (score >= 40) {
        strength = "Medium";
        color = "#ffbd59";
    }

    if (!password) {
        strength = "Not Analyzed";
        color = "#899bb6";
    }

    document.getElementById("strength").textContent =
        strength;

    document.getElementById("strength").style.color = color;

    document.getElementById("score").textContent =
        score + " / 100";

    document.getElementById("meterFill").style.width =
        score + "%";

    document.getElementById("meterFill").style.background =
        color;

    document.getElementById("vulnerabilities").innerHTML =
        vulnerabilities.map(item =>
            `<p class="${item.startsWith("✓") ? "good" : "issue"}">${item}</p>`
        ).join("");

    document.getElementById("suggestions").innerHTML =
        suggestions.map(item =>
            `<p>→ ${item}</p>`
        ).join("");
}
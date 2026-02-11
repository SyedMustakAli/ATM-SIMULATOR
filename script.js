// Function to log transactions for a specific card
function logTransaction(cardNumber, type, amount) {
    const transaction = {
        date: new Date().toLocaleString(),
        type: type,
        amount: amount
    };
    const key = `transactions_${cardNumber}`;
    let transactions = JSON.parse(localStorage.getItem(key)) || [];
    transactions.push(transaction);
    localStorage.setItem(key, JSON.stringify(transactions));
}

// Quarter contents for homepage
const quarterContents = {
    q1: `💳 ATM Features:<br><br>- Fast Cash: Withdraw pre-set amounts instantly.<br>- Balance Inquiry: Check your account balance in seconds.<br>- Mini Statement: View recent transactions.<br>- PIN Change: Securely update your ATM PIN.`,
    q2: `🔒 Security:<br><br>- Simulated Use Only: This system is for learning purposes.<br>- Protect Your Simulated Credentials.<br>- Log Out After Use.<br>- Avoid Sharing Device During Session.`,
    q3: `🧭 How to Use the ATM Simulator:<br><br>
        - Click "Sign Up" to create a new account.<br>
        - Log in with your account number and PIN.<br>
        - Choose an operation (Withdraw, Deposit, etc.).<br>
        - Confirm the transaction and view your updated balance.<br>
        - Always "Logout" after completing your session.`,
    q4: `📞 Help & Support:<br><br>- 24/7 helpline: 1800-123-4567<br>- Email: support@apjatm.com<br>- Visit your nearest branch<br>- Use ATM Help menu`,
    aboutUs: `<div class="about-us-section"><h3>About Us</h3><p>At APJ ATM, we are committed to providing secure and efficient banking services with a focus on customer satisfaction. Our goal is to empower customers with easy access to their finances, anytime, anywhere.</p></div>`,
    address: `<h3>Our Address</h3><p>123 APJ Street, City, Country</p>`
};



// Show quarter content dynamically
function showQuarterContent(key) {
    document.getElementById("rectangleContent").innerHTML = `<p class="content-text">${quarterContents[key] || "No content available."}</p>`;
}
function showContent(content) {
    document.getElementById("rectangleContent").innerHTML = quarterContents[content] || "No content available.";
}
window.onload = function () {
    showContent('aboutUs');
};

// Display balance per card number
function displayBalance() {
    const account = JSON.parse(sessionStorage.getItem("currentAccount"));
    if (!account) return;
    const balance = account.balance || 0;
    document.getElementById("account-balance").textContent = `Rs.${parseFloat(balance).toFixed(2)}`;
}
document.addEventListener('DOMContentLoaded', displayBalance);

// PIN change per card
document.getElementById("change-pin-btn")?.addEventListener("click", function () {
    const currentPin = document.getElementById("current-pin").value;
    const newPin = document.getElementById("new-pin").value;
    const confirmPin = document.getElementById("confirm-pin").value;

    const account = JSON.parse(sessionStorage.getItem("currentAccount"));
    const storedPin = atob(account.pin);

    if (currentPin !== storedPin) {
        alert("Current PIN is incorrect.");
        return;
    }
    if (newPin.length !== 4 || isNaN(newPin) || newPin !== confirmPin) {
        alert("New PIN must be 4 digits and match confirmation.");
        return;
    }

    account.pin = btoa(newPin);
    updateAccount(account);
    alert("PIN changed successfully.");
    window.location.href = "pinsuccessful.html";
});

// Deposit function per user
function deposit() {
    const amount = parseFloat(document.getElementById("deposit-amount").value);
    const account = JSON.parse(sessionStorage.getItem("currentAccount"));
    if (amount <= 0 || isNaN(amount)) {
        alert("Enter a valid amount.");
        return;
    }
    account.balance += amount;
    updateAccount(account);
    logTransaction(account.cardNumber, "Deposit", amount);
    window.location.href = "depositesuccessful.html";
}
document.getElementById("confirm-deposit")?.addEventListener("click", deposit);

// Fast cash handling
// Fast cash handling
document.querySelectorAll('.fast-cash-btn').forEach(button => {
    button.addEventListener('click', () => {
        const selectedAmount = parseInt(button.dataset.amount);

        // Display the selected amount
        const amountDisplay = document.getElementById('selected-amount-display');
        amountDisplay.textContent = `Rs.${selectedAmount}`;

        // Enable the Confirm button
        const confirmButton = document.getElementById('confirm-fast-cash');
        confirmButton.disabled = false;

        // Store the selected amount in a variable or sessionStorage if you need it for later
        sessionStorage.setItem('selectedAmount', selectedAmount);
    });
});

// Handle the Confirm button click
document.getElementById('confirm-fast-cash')?.addEventListener('click', () => {
    const selectedAmount = parseInt(sessionStorage.getItem('selectedAmount'));
    const account = JSON.parse(sessionStorage.getItem('currentAccount'));

    if (account.balance >= selectedAmount) {
        // Check if daily withdrawal limit is exceeded (including Fast Cash withdrawals)
        const today = new Date().toLocaleDateString();  // Get the current date
        const txKey = `transactions_${account.cardNumber}`;
        let transactions = JSON.parse(localStorage.getItem(txKey)) || [];
        
        // Filter transactions to only get withdrawals made today (including Fast Cash withdrawals)
        const todayWithdrawals = transactions.filter(tx => 
            tx.type === "Withdraw" && new Date(tx.date).toLocaleDateString() === today
        );

        // Calculate total withdrawals for today (including Fast Cash)
        const totalWithdrawnToday = todayWithdrawals.reduce((sum, tx) => sum + tx.amount, 0);

        if (totalWithdrawnToday + selectedAmount > 40000) {
            alert("You cannot withdraw more than ₹40,000 per day.");
            return;
        }

        account.balance -= selectedAmount;
        updateAccount(account);
        logTransaction(account.cardNumber, "Withdraw", selectedAmount);  // Log as withdrawal (Fast Cash)
        window.location.href = 'withdrawsuccessfull.html'; // Redirect to the withdrawal success page
    } else {
        window.location.href = 'insufficient_balance.html';
    }
});




// Withdraw function per user
// Withdraw function per user with daily limit
// Withdraw function per user with daily limit and valid note denominations
// Withdraw function with daily withdrawal limit of ₹40,000 per user and valid denominations
// Withdraw function per user with daily limit
function withdraw() {
    const amount = parseFloat(document.getElementById("withdraw-amount").value);
    const account = JSON.parse(sessionStorage.getItem("currentAccount"));
    
    if (isNaN(amount) || amount <= 0) {
        alert("Please enter a valid amount.");
        return;
    }

    // Denominations allowed for withdrawal
    const denominations = [500, 200, 100, 50, 20, 10];

    // Check if the amount is divisible by any valid denomination
    if (!denominations.some(denom => amount % denom === 0)) {
        alert("The amount must be a multiple of ₹10, ₹20, ₹50, ₹100, ₹200, or ₹500.");
        return;
    }

    if (amount > account.balance) {
        window.location.href = "insufficient_balance.html";
        return;
    }

    // Check if daily withdrawal limit is exceeded
    const today = new Date().toLocaleDateString();  // Get the current date
    const txKey = `transactions_${account.cardNumber}`;
    let transactions = JSON.parse(localStorage.getItem(txKey)) || [];
    
    // Filter transactions to only get withdrawals made today (including Fast Cash withdrawals)
    const todayWithdrawals = transactions.filter(tx => 
        tx.type === "Withdraw" && new Date(tx.date).toLocaleDateString() === today
    );

    // Calculate total withdrawals for today (including Fast Cash)
    const totalWithdrawnToday = todayWithdrawals.reduce((sum, tx) => sum + tx.amount, 0);

    if (totalWithdrawnToday + amount > 40000) {
        alert("You cannot withdraw more than ₹40,000 per day.");
        return;
    }

    // Deduct the amount from the balance and update account
    account.balance -= amount;
    updateAccount(account);

    // Log the transaction
    logTransaction(account.cardNumber, "Withdraw", amount);

    // Redirect to the withdrawal success page
    window.location.href = "withdrawsuccessfull.html";
}

document.getElementById("confirm-withdraw")?.addEventListener("click", withdraw);


document.getElementById("confirm-withdraw")?.addEventListener("click", withdraw);

// Login
function login() {
    const cardNumber = document.getElementById("cardNumber").value;
    const pin = document.getElementById("pin").value;
    const accounts = JSON.parse(localStorage.getItem("accounts")) || [];
    const account = accounts.find(acc => acc.cardNumber === cardNumber);
    if (account && atob(account.pin) === pin) {
        sessionStorage.setItem("currentAccount", JSON.stringify(account));
        window.location.href = "dashboard.html";
    } else {
        alert("Invalid credentials.");
    }
}

// Forgot PIN alert
function forgotPassword() {
    const cardNumber = document.getElementById("cardNumber").value;
    const accounts = JSON.parse(localStorage.getItem("accounts")) || [];
    const account = accounts.find(acc => acc.cardNumber === cardNumber);
    alert(account ? `Email sent for card: ${cardNumber}` : "Card not found.");
}

// Show transaction history per card
function showTransactionHistory() {
    const list = document.getElementById("transaction-list");
    if (!list) return;

    const account = JSON.parse(sessionStorage.getItem("currentAccount"));
    if (!account) {
        list.innerHTML = "<li>No active session. Please log in.</li>";
        return;
    }

    const txKey = `transactions_${account.cardNumber}`;
    const transactions = JSON.parse(localStorage.getItem(txKey)) || [];

    list.innerHTML = "";

    if (transactions.length === 0) {
        list.innerHTML = "<li>No transactions available.</li>";
    } else {
        transactions.slice(-5).reverse().forEach(tx => {
            const li = document.createElement("li");
            li.textContent = `${tx.date} - ${tx.type}: ₹${tx.amount}`;
            list.appendChild(li);
        });
    }
}

document.addEventListener("DOMContentLoaded", () => {
    if (document.getElementById("transaction-list")) {
        showTransactionHistory();
    }
});

// Real-time field validation
// Sign Up
function signUp() {
    const accNum = document.getElementById("newAccountNumber").value.trim();
    const fullName = document.getElementById("fullName").value.trim();
    const email = document.getElementById("email").value.trim();
    const phone = document.getElementById("phoneNumber").value.trim();
    const dob = document.getElementById("dob").value;

    const digitsOnlyRegex = /^\d+$/;
    const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;

    // Validate account number
    if (!digitsOnlyRegex.test(accNum) || accNum.length !== 10) {
        alert("Please enter a valid 10-digit account number.");
        return;
    }

    // Validate full name
    if (fullName === "") {
        alert("Full Name cannot be empty.");
        return;
    }

    // Validate email
    if (!emailRegex.test(email)) {
        alert("Please enter a valid email address.");
        return;
    }

    // Validate phone number
    if (!digitsOnlyRegex.test(phone) || phone.length !== 10) {
        alert("Please enter a valid 10-digit phone number.");
        return;
    }

    // Validate date of birth (age check)
    const dobDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - dobDate.getFullYear();
    const m = today.getMonth() - dobDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < dobDate.getDate())) age--;

    if (dob === "" || age < 18) {
        alert("You must be at least 18 years old to create an account.");
        return;
    }

    const accounts = JSON.parse(localStorage.getItem("accounts")) || [];

    // Check if account number already exists
    if (accounts.find(acc => acc.accountNumber === accNum)) {
        alert("Account number already exists.");
        return;
    }

    // Check if input fields are validated through real-time validation
    const accountInput = document.getElementById("newAccountNumber");
    const phoneInput = document.getElementById("phoneNumber");
    const dobInput = document.getElementById("dob");
    const fullNameInput = document.getElementById("fullName");
    const emailInput = document.getElementById("email");

    if (!accountInput.classList.contains("valid") || 
        !phoneInput.classList.contains("valid") || 
        !fullNameInput.classList.contains("valid") || 
        !emailInput.classList.contains("valid") || 
        !dobInput.classList.contains("valid")) {
        alert("Please fill out all fields correctly.");
        return;
    }

    const cardNumber = generateCardNumber();
    const pin = generatePIN();
    const encodedPin = btoa(pin);

    const newAccount = {
        accountNumber: accNum,
        cardNumber,
        pin: encodedPin,
        fullName,
        email,
        phoneNumber: phone,
        dob,
        balance: 0
    };

    accounts.push(newAccount);
    localStorage.setItem("accounts", JSON.stringify(accounts));
    sessionStorage.setItem("currentAccount", JSON.stringify(newAccount));
    sessionStorage.setItem("newCardNumber", cardNumber);
    sessionStorage.setItem("generatedPIN", pin);

    window.location.href = "signup_confirmation.html";
}

// Real-time field validation
document.addEventListener("DOMContentLoaded", () => {
    const accountInput = document.getElementById("newAccountNumber");
    const phoneInput = document.getElementById("phoneNumber");
    const dobInput = document.getElementById("dob");
    const fullNameInput = document.getElementById("fullName");
    const emailInput = document.getElementById("email");

    const digitsOnlyRegex = /^\d+$/;
    const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;

    accountInput.addEventListener("input", () => {
        accountInput.classList.toggle("valid", digitsOnlyRegex.test(accountInput.value) && accountInput.value.length === 10);
        accountInput.classList.toggle("invalid", !digitsOnlyRegex.test(accountInput.value) || accountInput.value.length !== 10);
    });

    phoneInput.addEventListener("input", () => {
        phoneInput.classList.toggle("valid", digitsOnlyRegex.test(phoneInput.value) && phoneInput.value.length === 10);
        phoneInput.classList.toggle("invalid", !digitsOnlyRegex.test(phoneInput.value) || phoneInput.value.length !== 10);
    });

    fullNameInput.addEventListener("input", () => {
        fullNameInput.classList.toggle("valid", fullNameInput.value.trim() !== "");
        fullNameInput.classList.toggle("invalid", fullNameInput.value.trim() === "");
    });

    emailInput.addEventListener("input", () => {
        emailInput.classList.toggle("valid", emailRegex.test(emailInput.value));
        emailInput.classList.toggle("invalid", !emailRegex.test(emailInput.value));
    });

    dobInput.addEventListener("change", () => {
        const dob = new Date(dobInput.value);
        const today = new Date();
        let age = today.getFullYear() - dob.getFullYear();
        const m = today.getMonth() - dob.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;

        dobInput.classList.toggle("valid", dob <= today && age >= 18);
        dobInput.classList.toggle("invalid", dob > today || age < 18);
    });
});



// Sign Up


// Utility functions
function generateCardNumber() {
    const prefix = "123456";
    let body = "";
    for (let i = 0; i < 9; i++) body += Math.floor(Math.random() * 10);
    const raw = prefix + body;
    const check = generateLuhnCheckDigit(raw);
    return raw + check;
}
function generatePIN() {
    return Math.floor(1000 + Math.random() * 9000).toString();
}
function generateLuhnCheckDigit(num) {
    let sum = 0, alt = false;
    for (let i = num.length - 1; i >= 0; i--) {
        let n = parseInt(num[i], 10);
        if (alt) {
            n *= 2;
            if (n > 9) n -= 9;
        }
        sum += n;
        alt = !alt;
    }
    return (10 - (sum % 10)) % 10;
}

// Update account in localStorage
function updateAccount(updatedAcc) {
    let accounts = JSON.parse(localStorage.getItem("accounts")) || [];
    accounts = accounts.map(acc => acc.cardNumber === updatedAcc.cardNumber ? updatedAcc : acc);
    localStorage.setItem("accounts", JSON.stringify(accounts));
    sessionStorage.setItem("currentAccount", JSON.stringify(updatedAcc));
}

// Display signup confirmation
document.addEventListener('DOMContentLoaded', () => {
    const cardNumEl = document.getElementById('displayCardNumber');
    const pinEl = document.getElementById('displayPIN');
    const card = sessionStorage.getItem('newCardNumber');
    const pin = sessionStorage.getItem('generatedPIN');
    if (card && pin && cardNumEl && pinEl) {
        cardNumEl.textContent = card;
        pinEl.textContent = pin;
        sessionStorage.removeItem('newCardNumber');
        sessionStorage.removeItem('generatedPIN');
    }
});

// Deposit redirect function
function goToDeposit() {
    window.open("deposit.html", "_blank");
    setTimeout(() => {
        window.location.href = "index.html";
    }, 10000);
}

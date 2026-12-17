
const form = document.getElementById("transaction-form");
const description = document.getElementById("description");
const amount = document.getElementById("amount");
const type = document.getElementById("type");
const category = document.getElementById("category");
const date = document.getElementById("date");

const transactionList = document.getElementById("transaction-list");
const filter = document.getElementById("filter");

const totalIncome = document.getElementById("total-income");
const totalExpenses = document.getElementById("total-expenses");
const balance = document.getElementById("balance");

const formError = document.getElementById("form-error");
const storageMessage = document.getElementById("storage-message");

let storageAvailable = true;

function getTodayDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function isValidDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }

    const [year, month, day] = value.split("-").map(Number);
    const dateValue = new Date(year, month - 1, day);

    return (
        dateValue.getFullYear() === year &&
        dateValue.getMonth() === month - 1 &&
        dateValue.getDate() === day
    );
}

function loadTransactions() {
    try {
        const savedData = localStorage.getItem("transactions");

        if (!savedData) {
            return [];
        }

        const savedTransactions = JSON.parse(savedData);

        if (!Array.isArray(savedTransactions)) {
            throw new Error("Invalid data");
        }

        return savedTransactions.filter(function(transaction) {
            return (
                transaction &&
                typeof transaction.description === "string" &&
                transaction.description.trim() !== "" &&
                Number.isFinite(Number(transaction.amount)) &&
                Number(transaction.amount) > 0 &&
                ["income", "expense"].includes(transaction.type) &&
                typeof transaction.category === "string" &&
                transaction.category.trim() !== "" &&
                isValidDate(transaction.date)
            );
        }).map(function(transaction, index) {
            return {
                ...transaction,
                id: transaction.id ?? Date.now() + index,
                amount: Number(transaction.amount)
            };
        });

    } catch (error) {
        storageAvailable = false;
        storageMessage.textContent =
            "Saved data could not be loaded. Transactions will not persist until storage is available.";

        return [];
    }
}

let transactions = loadTransactions();

function saveTransactions() {
    try {
        localStorage.setItem("transactions", JSON.stringify(transactions));
        storageAvailable = true;
        storageMessage.textContent = "";
    } catch (error) {
        storageAvailable = false;
        storageMessage.textContent =
            "Your changes are visible, but could not be saved in this browser.";
    }
}

function updateSummary() {
    let income = 0;
    let expenses = 0;

    transactions.forEach(function(transaction) {
        if (transaction.type === "income") {
            income += transaction.amount;
        } else {
            expenses += transaction.amount;
        }
    });

    totalIncome.textContent = "₹" + income.toFixed(2);
    totalExpenses.textContent = "₹" + expenses.toFixed(2);
    balance.textContent = "₹" + (income - expenses).toFixed(2);
}

function displayTransactions() {
    transactionList.innerHTML = "";

    let filteredTransactions = transactions;

    if (filter.value !== "all") {
        filteredTransactions = transactions.filter(function(transaction) {
            return transaction.type === filter.value;
        });
    }

    if (filteredTransactions.length === 0) {
        const message = document.createElement("p");
        message.id = "empty-message";

        if (transactions.length === 0) {
            message.textContent = "No transactions yet. Add your first transaction!";
        } else {
            message.textContent = "No transactions found for this filter.";
        }

        transactionList.appendChild(message);
        return;
    }

    filteredTransactions.forEach(function(transaction) {
        const item = document.createElement("div");
        item.className = "transaction-item";

        const details = document.createElement("div");
        details.className = "transaction-details";

        const title = document.createElement("h3");
        title.textContent = transaction.description;

        const info = document.createElement("p");
        info.textContent = `${transaction.category} | ${transaction.date}`;

        details.appendChild(title);
        details.appendChild(info);

        const right = document.createElement("div");
        right.className = "transaction-right";

        const price = document.createElement("span");
        price.className = "transaction-amount " + transaction.type;

        if (transaction.type === "income") {
            price.textContent = "+ ₹" + transaction.amount.toFixed(2);
        } else {
            price.textContent = "- ₹" + transaction.amount.toFixed(2);
        }

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {
            deleteTransaction(transaction.id);
        });

        right.appendChild(price);
        right.appendChild(deleteButton);

        item.appendChild(details);
        item.appendChild(right);

        transactionList.appendChild(item);
    });
}

function addTransaction(event) {
    event.preventDefault();

    const descriptionText = description.value.trim();
    const amountValue = Number(amount.value);

    if (descriptionText === "") {
        formError.textContent = "Please enter a description.";
        description.focus();
        return;
    }

    if (
        amount.value === "" ||
        !Number.isFinite(amountValue) ||
        amountValue <= 0
    ) {
        formError.textContent = "Please enter an amount greater than zero.";
        amount.focus();
        return;
    }

    if (type.value !== "income" && type.value !== "expense") {
        formError.textContent = "Please select a transaction type.";
        type.focus();
        return;
    }

    const validCategories = [
        "Food",
        "Travel",
        "Shopping",
        "Salary",
        "Education",
        "Other"
    ];

    if (!validCategories.includes(category.value)) {
        formError.textContent = "Please select a valid category.";
        category.focus();
        return;
    }

    if (!isValidDate(date.value)) {
        formError.textContent = "Please select a valid date.";
        date.focus();
        return;
    }

    const newTransaction = {
        id: Date.now(),
        description: descriptionText,
        amount: amountValue,
        type: type.value,
        category: category.value,
        date: date.value
    };

    transactions.push(newTransaction);

    saveTransactions();
    updateSummary();
    displayTransactions();

    form.reset();
    date.value = getTodayDate();
    formError.textContent = "";
    description.focus();
}

function deleteTransaction(id) {
    transactions = transactions.filter(function(transaction) {
        return transaction.id !== id;
    });

    saveTransactions();
    updateSummary();
    displayTransactions();
}

form.addEventListener("submit", addTransaction);

filter.addEventListener("change", displayTransactions);

date.value = getTodayDate();

updateSummary();
displayTransactions();

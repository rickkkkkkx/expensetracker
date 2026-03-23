import { auth, db } from './firebase-config.js';
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";
import { doc, getDoc, setDoc } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

console.log("Js Connected with Firebase");

const calculateBtn = document.getElementById("calculate-btn");
const userInfoDiv = document.getElementById("user-info");
const userNameSpan = document.getElementById("user-name");
const logoutBtn = document.getElementById("logout-btn");

let currentUser = null;

// Auth State Listener
onAuthStateChanged(auth, async (user) => {
    if (user) {
        currentUser = user;
        userInfoDiv.style.display = "flex";
        userNameSpan.innerText = user.displayName || user.email;
        await loadUserData(user.uid);
    } else {
        // Redirect to login if unauthenticated
        window.location.href = "auth.html";
    }
});

// Logout functionality
if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
        signOut(auth).then(() => {
            window.location.href = "auth.html";
        }).catch((error) => {
            console.error("Logout Error", error);
        });
    });
}

// All input IDs in the form
const inputIds = [
    "total-income", "rent-amount", "food-amount", "travel-amount", "gym-amount", 
    "snacks-amount", "petrol-amount", "room-maintenance-amount", "maid-cost-amount", 
    "electric-cost-amount", "health-cost-amount", "entertainment-amount"
];

// Load user data from Firestore
async function loadUserData(uid) {
    try {
        const docRef = doc(db, "users", uid, "expenses", "current");
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            const data = docSnap.data();
            inputIds.forEach(id => {
                if (data[id] !== undefined && data[id] !== 0) {
                    document.getElementById(id).value = data[id];
                }
            });
            // Automatically calculate after loading
            calculateAndSave(false);
        }
    } catch (error) {
        console.error("Error loading data:", error);
    }
}

// Calculate logic
function calculateAndSave(saveToFirebase = true) {
    // total income
    const income = parseFloat(document.getElementById("total-income").value) || 0;

    // expenses
    let totalExpenses = 0;
    const expensesIds = inputIds.filter(id => id !== "total-income");

    const dataToSave = {
        "total-income": income
    };

    expensesIds.forEach(id => {
        const val = parseFloat(document.getElementById(id).value) || 0;
        totalExpenses += val;
        dataToSave[id] = val;
    });

    const remainingMoney = income - totalExpenses;

    // Show in UI
    document.getElementById("total-expenses-result").innerText = totalExpenses;
    document.getElementById("remaining-result").innerText = remainingMoney;

    // Save to Firestore
    if (saveToFirebase && currentUser) {
        const calculateBtnOriginalText = calculateBtn.innerText;
        calculateBtn.innerText = "Saving...";
        calculateBtn.disabled = true;

        const docRef = doc(db, "users", currentUser.uid, "expenses", "current");
        setDoc(docRef, dataToSave).then(() => {
            calculateBtn.innerText = "Saved!";
            setTimeout(() => {
                calculateBtn.innerText = calculateBtnOriginalText;
                calculateBtn.disabled = false;
            }, 1000);
        }).catch(error => {
            console.error("Error saving data:", error);
            calculateBtn.innerText = "Failed";
            setTimeout(() => {
                calculateBtn.innerText = calculateBtnOriginalText;
                calculateBtn.disabled = false;
            }, 1000);
        });
    }
}

calculateBtn.addEventListener("click", function () {
    calculateAndSave(true);
});
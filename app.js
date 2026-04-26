import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";

import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// CONFIG
const firebaseConfig = {
  apiKey: "AIzaSyDvSlc_8_jNZlR1FohBWsGmdLTkkp75lbU",
  authDomain: "expense-trackers-cb92c.firebaseapp.com",
  projectId: "expense-trackers-cb92c",
  storageBucket: "expense-trackers-cb92c.firebasestorage.app",
  messagingSenderId: "366729050051",
  appId: "1:366729050051:web:469e2e903d825806f86f76"
};

// INIT
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

let currentUser = null;
let userBudget = 0;
let chart;

// LOGIN
window.login = function () {
  const name = document.getElementById("username").value;

  if (!name) {
    alert("Enter username");
    return;
  }

  currentUser = { uid: name };
  alert("Welcome " + name);
};

// SAVE BUDGET
window.saveBudget = async function () {
  if (!currentUser) {
    alert("Login first");
    return;
  }

  const budget = document.getElementById("budget").value;

  await addDoc(collection(db, "budgets"), {
    user: currentUser.uid,
    amount: Number(budget)
  });

  userBudget = Number(budget);
  document.getElementById("budgetDisplay").innerText = "Budget: ₹" + userBudget;
};

// ADD EXPENSE
window.addExpense = async function () {
  if (!currentUser) {
    alert("Login first");
    return;
  }

  const desc = document.getElementById("desc").value;
  const amount = document.getElementById("amount").value;
  const category = document.getElementById("category").value;

  await addDoc(collection(db, "expenses"), {
    user: currentUser.uid,
    desc,
    amount: Number(amount),
    category,
    time: new Date()
  });

  loadExpenses();
};

// DELETE
window.deleteExpense = async function (id) {
  await deleteDoc(doc(db, "expenses", id));
  loadExpenses();
};

// LOAD
async function loadExpenses() {
  const snapshot = await getDocs(collection(db, "expenses"));
  const list = document.getElementById("list");

  list.innerHTML = "";
  let total = 0;
  let monthly = 0;

  let data = { Food:0, Travel:0, Shopping:0, Other:0 };

  const currentMonth = new Date().getMonth();

  snapshot.forEach((d) => {
    const e = d.data();

    if (e.user === currentUser.uid) {
      total += e.amount;

      list.innerHTML += `
        <li>
          ${e.desc} - ₹${e.amount} (${e.category})
          <button onclick="deleteExpense('${d.id}')">❌</button>
        </li>
      `;

      data[e.category] += e.amount;

      if (e.time.toDate().getMonth() === currentMonth) {
        monthly += e.amount;
      }
    }
  });

  document.getElementById("total").innerText = "₹" + total;
  document.getElementById("monthlyTotal").innerText = "₹" + monthly;

  drawChart(data);
}

// CHART
function drawChart(d) {
  const ctx = document.getElementById("pieChart");

  if (chart) chart.destroy();

  chart = new Chart(ctx, {
    type: "pie",
    data: {
      labels: ["Food","Travel","Shopping","Other"],
      datasets: [{
        data: [d.Food, d.Travel, d.Shopping, d.Other]
      }]
    }
  });
}
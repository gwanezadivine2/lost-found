const loginForm = document.getElementById("login-form");
const itemForm = document.getElementById("item-form");
const loginPanel = document.getElementById("login-panel");
const dashboard = document.getElementById("app-dashboard");
const loginMessage = document.getElementById("login-message");
const itemMessage = document.getElementById("item-message");
const welcomeTitle = document.getElementById("welcome-title");
const logoutButton = document.getElementById("logout-button");
const searchInput = document.getElementById("search-input");
const filterType = document.getElementById("filter-type");
const itemsGrid = document.getElementById("items-grid");
const itemTemplate = document.getElementById("item-template");
const statPosts = document.getElementById("stat-posts");
const statLost = document.getElementById("stat-lost");
const statFound = document.getElementById("stat-found");

const STORAGE_KEYS = {
  user: "lost-and-found-user",
  items: "lost-and-found-items"
};

const sampleItems = [
  {
    id: crypto.randomUUID(),
    type: "lost",
    name: "Black Backpack",
    category: "Bag",
    location: "Kigali Bus Station",
    date: "2026-04-08",
    description: "Contains notebooks, a charger, and a blue water bottle.",
    contact: "+250 788 000 111",
    postedBy: "Aline"
  },
  {
    id: crypto.randomUUID(),
    type: "found",
    name: "Silver iPhone",
    category: "Phone",
    location: "University Library",
    date: "2026-04-09",
    description: "Found near the front desk with a transparent case.",
    contact: "librarydesk@example.com",
    postedBy: "Library Desk"
  },
  {
    id: crypto.randomUUID(),
    type: "found",
    name: "Set of House Keys",
    category: "Keys",
    location: "Nyabugogo Taxi Park",
    date: "2026-04-07",
    description: "Three keys on a red key holder.",
    contact: "+250 722 100 200",
    postedBy: "Eric"
  }
];

let currentUser = loadUser();
let items = loadItems();

initializeApp();

function initializeApp() {
  if (!items.length) {
    items = sampleItems;
    saveItems();
  }

  if (currentUser) {
    showDashboard();
  } else {
    showLogin();
  }

  renderItems();
  updateStats();
  setDefaultDate();
}

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();

  if (!name || !email || password.length < 6) {
    setMessage(loginMessage, "Please enter your name, a valid email, and a password of at least 6 characters.", "error");
    return;
  }

  currentUser = { name, email };
  localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(currentUser));
  loginForm.reset();
  setMessage(loginMessage, `Welcome ${name}. You are now logged in.`, "success");
  showDashboard();
});

itemForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const item = {
    id: crypto.randomUUID(),
    type: document.getElementById("item-type").value,
    name: document.getElementById("item-name").value.trim(),
    category: document.getElementById("item-category").value.trim(),
    location: document.getElementById("item-location").value.trim(),
    date: document.getElementById("item-date").value,
    description: document.getElementById("item-description").value.trim(),
    contact: document.getElementById("item-contact").value.trim(),
    postedBy: currentUser?.name || "Anonymous"
  };

  const hasEmptyValue = Object.values(item).some((value) => !value);
  if (hasEmptyValue) {
    setMessage(itemMessage, "Please complete all item fields before posting.", "error");
    return;
  }

  items.unshift(item);
  saveItems();
  itemForm.reset();
  setDefaultDate();
  renderItems();
  updateStats();
  setMessage(itemMessage, `${capitalize(item.type)} item posted successfully.`, "success");
});

searchInput.addEventListener("input", renderItems);
filterType.addEventListener("change", renderItems);

logoutButton.addEventListener("click", () => {
  currentUser = null;
  localStorage.removeItem(STORAGE_KEYS.user);
  setMessage(loginMessage, "You have been logged out.", "success");
  showLogin();
});

function renderItems() {
  const searchTerm = searchInput.value.trim().toLowerCase();
  const filterValue = filterType.value;

  const filteredItems = items.filter((item) => {
    const matchesFilter = filterValue === "all" || item.type === filterValue;
    const searchableText = [
      item.name,
      item.category,
      item.location,
      item.description,
      item.postedBy
    ].join(" ").toLowerCase();

    return matchesFilter && searchableText.includes(searchTerm);
  });

  itemsGrid.innerHTML = "";

  if (!filteredItems.length) {
    const emptyState = document.createElement("div");
    emptyState.className = "empty-state";
    emptyState.textContent = "No items match your search yet. Try another keyword or post a new report.";
    itemsGrid.appendChild(emptyState);
    return;
  }

  filteredItems.forEach((item) => {
    const fragment = itemTemplate.content.cloneNode(true);
    const card = fragment.querySelector(".item-card");
    const badge = fragment.querySelector(".badge");
    const itemDate = fragment.querySelector(".item-date");
    const itemTitle = fragment.querySelector(".item-title");
    const itemMeta = fragment.querySelector(".item-meta");
    const itemDescription = fragment.querySelector(".item-description");
    const contactLabel = fragment.querySelector(".contact-label");
    const contactButton = fragment.querySelector(".contact-button");

    badge.textContent = item.type === "lost" ? "Lost Item" : "Found Item";
    badge.classList.add(item.type === "lost" ? "badge--lost" : "badge--found");
    itemDate.textContent = formatDate(item.date);
    itemTitle.textContent = item.name;
    itemMeta.textContent = `${item.category} • ${item.location} • Posted by ${item.postedBy}`;
    itemDescription.textContent = item.description;
    contactLabel.textContent = item.contact;

    contactButton.addEventListener("click", () => {
      const message = `Contact ${item.postedBy} using: ${item.contact}`;
      window.alert(message);
    });

    card.dataset.type = item.type;
    itemsGrid.appendChild(fragment);
  });
}

function updateStats() {
  const lostCount = items.filter((item) => item.type === "lost").length;
  const foundCount = items.filter((item) => item.type === "found").length;
  statPosts.textContent = items.length;
  statLost.textContent = lostCount;
  statFound.textContent = foundCount;
}

function showDashboard() {
  loginPanel.classList.add("hidden");
  dashboard.classList.remove("hidden");
  welcomeTitle.textContent = `Welcome, ${currentUser.name}`;
}

function showLogin() {
  dashboard.classList.add("hidden");
  loginPanel.classList.remove("hidden");
}

function loadUser() {
  const storedUser = localStorage.getItem(STORAGE_KEYS.user);
  return storedUser ? JSON.parse(storedUser) : null;
}

function loadItems() {
  const storedItems = localStorage.getItem(STORAGE_KEYS.items);
  return storedItems ? JSON.parse(storedItems) : [];
}

function saveItems() {
  localStorage.setItem(STORAGE_KEYS.items, JSON.stringify(items));
}

function setMessage(element, message, state) {
  element.textContent = message;
  element.dataset.state = state;
}

function setDefaultDate() {
  const dateField = document.getElementById("item-date");
  if (!dateField.value) {
    dateField.value = new Date().toISOString().split("T")[0];
  }
}

function formatDate(value) {
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric"
  });
}

function capitalize(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}


// Get HTML elements
const clothesContainer = document.getElementById("clothesContainer");
const favoriteContainer = document.getElementById("favoriteContainer");
const plannerContainer = document.getElementById("plannerContainer");
const savedOutfits = document.getElementById("savedOutfits");

let clothes = JSON.parse(localStorage.getItem("clothes")) || [];
let outfits = JSON.parse(localStorage.getItem("outfits")) || [];

let selectedOutfit = {
    Tops: null,
    Bottoms: null,
    Shoes: null,
    Accessories: null
};

// Save data in browser
function saveData() {
    localStorage.setItem("clothes", JSON.stringify(clothes));
    localStorage.setItem("outfits", JSON.stringify(outfits));
}

// Open and close add clothes form
function openForm() {
    document.getElementById("addModal").classList.add("show");
}

function closeForm() {
    document.getElementById("addModal").classList.remove("show");
}

// Add new clothes
document.getElementById("clothesForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const name = document.getElementById("clothName").value.trim();
    const category = document.getElementById("clothCategory").value;
    const color = document.getElementById("clothColor").value.trim();
    const image = document.getElementById("clothImage").value.trim();

    if (!name) return;

    const newCloth = {
        id: Date.now().toString(),
        name: name,
        category: category,
        color: color,
        image: image,
        favorite: false
    };

    clothes.push(newCloth);

    saveData();
    displayClothes();
    displayFavorites();
    displayPlanner();
    updateStats();

    document.getElementById("clothesForm").reset();
    closeForm();

    alert("Clothes added successfully!");
});

// Display clothes
function displayClothes() {
    const search = document.getElementById("searchInput").value.toLowerCase();
    const category = document.getElementById("categoryFilter").value;

    const filtered = clothes.filter(item => {
        const matchesSearch =
            item.name.toLowerCase().includes(search) ||
            item.color.toLowerCase().includes(search);

        const matchesCategory =
            category === "All" || item.category === category;

        return matchesSearch && matchesCategory;
    });

    clothesContainer.innerHTML = "";

    if (filtered.length === 0) {
        clothesContainer.innerHTML =
            `<p class="empty-message">No clothes found. Add something to your wardrobe!</p>`;
        return;
    }

    filtered.forEach(item => {
        const card = document.createElement("div");
        card.className = "cloth-card";

        const img = document.createElement("img");
        img.src = item.image || "https://placehold.co/400x300/eee6f5/7956a5?text=My+Wardrobe";
        img.alt = item.name;
        img.onerror = () => {
            img.src = "https://placehold.co/400x300/eee6f5/7956a5?text=No+Image";
        };

        const info = document.createElement("div");
        info.className = "cloth-info";

        const title = document.createElement("h3");
        title.textContent = item.name;

        const details = document.createElement("p");
        details.textContent = item.category + " • " + (item.color || "No color");

        const actions = document.createElement("div");
        actions.className = "card-actions";

        const favoriteBtn = document.createElement("button");
        favoriteBtn.textContent = item.favorite ? "♥ Favorite" : "♡ Favorite";
        favoriteBtn.addEventListener("click", () => toggleFavorite(item.id));

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Remove";
        deleteBtn.addEventListener("click", () => deleteCloth(item.id));

        actions.append(favoriteBtn, deleteBtn);
        info.append(title, details, actions);
        card.append(img, info);

        clothesContainer.appendChild(card);
    });
}

// Search and category filter
document.getElementById("searchInput").addEventListener("input", displayClothes);
document.getElementById("categoryFilter").addEventListener("change", displayClothes);

// Toggle favorite
function toggleFavorite(id) {
    clothes = clothes.map(item => {
        if (item.id === id) {
            return {
                ...item,
                favorite: !item.favorite
            };
        }

        return item;
    });

    saveData();
    displayClothes();
    displayFavorites();
    updateStats();
}

// Delete clothes
function deleteCloth(id) {
    if (!confirm("Are you sure you want to remove this item?")) {
        return;
    }

    clothes = clothes.filter(item => item.id !== id);

    Object.keys(selectedOutfit).forEach(slot => {
        if (selectedOutfit[slot] === id) {
            selectedOutfit[slot] = null;
        }
    });

    outfits = outfits.map(outfit => ({
        ...outfit,
        items: outfit.items.filter(itemId => itemId !== id)
    }));

    saveData();
    displayClothes();
    displayFavorites();
    displayPlanner();
    displaySavedOutfits();
    updateStats();
}

// Display favorite clothes
function displayFavorites() {
    favoriteContainer.innerHTML = "";

    const favorites = clothes.filter(item => item.favorite);

    if (favorites.length === 0) {
        favoriteContainer.innerHTML =
            `<p class="empty-message">You haven't added any favorites yet.</p>`;
        return;
    }

    favorites.forEach(item => {
        const card = document.createElement("div");
        card.className = "cloth-card";

        const img = document.createElement("img");
        img.src = item.image || "https://placehold.co/400x300/eee6f5/7956a5?text=My+Wardrobe";
        img.alt = item.name;
        img.onerror = () => {
            img.src = "https://placehold.co/400x300/eee6f5/7956a5?text=No+Image";
        };

        const info = document.createElement("div");
        info.className = "cloth-info";

        const title = document.createElement("h3");
        title.textContent = item.name;

        const details = document.createElement("p");
        details.textContent = item.category;

        const button = document.createElement("button");
        button.textContent = "♥ Remove Favorite";
        button.addEventListener("click", () => toggleFavorite(item.id));

        info.append(title, details, button);
        card.append(img, info);
        favoriteContainer.appendChild(card);
    });
}

// Display clothes in outfit planner
function displayPlanner() {
    plannerContainer.innerHTML = "";

    clothes.forEach(item => {
        const card = document.createElement("div");
        card.className = "cloth-card";

        const img = document.createElement("img");
        img.src = item.image || "https://placehold.co/400x300/eee6f5/7956a5?text=My+Wardrobe";
        img.alt = item.name;
        img.onerror = () => {
            img.src = "https://placehold.co/400x300/eee6f5/7956a5?text=No+Image";
        };

        const info = document.createElement("div");
        info.className = "cloth-info";

        const title = document.createElement("h3");
        title.textContent = item.name;

        const button = document.createElement("button");
        button.textContent = "＋ Add to Outfit";
        button.addEventListener("click", () => addToOutfit(item.id));

        info.append(title, button);
        card.append(img, info);
        plannerContainer.appendChild(card);
    });

    if (clothes.length === 0) {
        plannerContainer.innerHTML =
            `<p class="empty-message">Add clothes to your wardrobe first.</p>`;
    }

    renderSelectedOutfit();
}

// Add selected clothes to outfit
function addToOutfit(id) {
    const item = clothes.find(x => x.id === id);

    if (!item) return;

    const category = item.category;

    if (category === "Tops" || category === "Outerwear" || category === "Dresses") {
        selectedOutfit.Tops = item.id;
    } else if (category === "Bottoms") {
        selectedOutfit.Bottoms = item.id;
    } else if (category === "Shoes") {
        selectedOutfit.Shoes = item.id;
    } else if (category === "Accessories") {
        selectedOutfit.Accessories = item.id;
    }

    renderSelectedOutfit();
}

// Show selected outfit
function renderSelectedOutfit() {
    const slots = {
        Tops: "topSlot",
        Bottoms: "bottomSlot",
        Shoes: "shoesSlot",
        Accessories: "accessoriesSlot"
    };

    Object.keys(slots).forEach(category => {
        const slot = document.getElementById(slots[category]);
        const item = clothes.find(x => x.id === selectedOutfit[category]);

        slot.innerHTML = "";

        if (item) {
            const img = document.createElement("img");
            img.src = item.image || "https://placehold.co/100x100/eee6f5/7956a5?text=Style";
            img.alt = item.name;
            img.onerror = () => {
                img.src = "https://placehold.co/100x100/eee6f5/7956a5?text=Style";
            };

            const name = document.createElement("small");
            name.textContent = item.name;

            slot.append(img, name);
        } else {
            const icons = {
                Tops: "👚",
                Bottoms: "👖",
                Shoes: "👟",
                Accessories: "👜"
            };

            const icon = document.createElement("span");
            icon.textContent = icons[category];

            const label = document.createElement("p");
            label.textContent = category;

            slot.append(icon, label);
        }
    });
}

// Save outfit
function saveOutfit() {
    const selectedItems = Object.values(selectedOutfit).filter(Boolean);

    if (selectedItems.length === 0) {
        alert("Please select at least one clothing item!");
        return;
    }

    const name = document.getElementById("outfitName").value.trim();

    const outfit = {
        id: Date.now().toString(),
        name: name || "My Outfit " + (outfits.length + 1),
        items: selectedItems
    };

    outfits.push(outfit);

    selectedOutfit = {
        Tops: null,
        Bottoms: null,
        Shoes: null,
        Accessories: null
    };

    document.getElementById("outfitName").value = "";

    saveData();
    renderSelectedOutfit();
    displaySavedOutfits();
    updateStats();

    alert("Your outfit has been saved!");
}

// Display saved outfits
function displaySavedOutfits() {
    savedOutfits.innerHTML = "";

    outfits.forEach(outfit => {
        const card = document.createElement("div");
        card.className = "saved-card";

        const title = document.createElement("h3");
        title.textContent = outfit.name;

        const description = document.createElement("p");
        description.textContent = outfit.items.length + " clothing pieces";

        const removeBtn = document.createElement("button");
        removeBtn.textContent = "Remove Outfit";

        removeBtn.addEventListener("click", () => {
            outfits = outfits.filter(x => x.id !== outfit.id);
            saveData();
            displaySavedOutfits();
            updateStats();
        });

        card.append(title, description, removeBtn);
        savedOutfits.appendChild(card);
    });

    if (outfits.length === 0) {
        savedOutfits.innerHTML =
            `<p class="empty-message">Your saved outfits will appear here.</p>`;
    }
}

// Update dashboard statistics
function updateStats() {
    document.getElementById("totalItems").textContent = clothes.length;

    document.getElementById("totalFavorites").textContent =
        clothes.filter(item => item.favorite).length;

    document.getElementById("totalOutfits").textContent = outfits.length;
}

// Initial page loading
function initializeApp() {
    displayClothes();
    displayFavorites();
    displayPlanner();
    displaySavedOutfits();
    updateStats();
}

initializeApp();

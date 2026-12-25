
document.addEventListener("DOMContentLoaded", function () {

    // CART DATA
    let cart = JSON.parse(localStorage.getItem("shopEaseCart")) || [];
    let wishlist = JSON.parse(localStorage.getItem("shopEaseWishlist")) || [];
    let selectedCategory = "All";

    const cartCount = document.getElementById("cartCount");
    const cartItems = document.getElementById("cartItems");
    const cartTotal = document.getElementById("cartTotal");

    // SAVE CART AND WISHLIST
    function saveData() {
        localStorage.setItem("shopEaseCart", JSON.stringify(cart));
        localStorage.setItem("shopEaseWishlist", JSON.stringify(wishlist));
    }

    // DISPLAY CART
    function displayCart() {
        cartItems.innerHTML = "";

        let total = 0;
        let count = 0;

        if (cart.length === 0) {
            cartItems.innerHTML =
                '<p class="text-center text-muted mt-4">Your cart is empty.</p>';
        }

        cart.forEach(function (item) {
            total += item.price * item.quantity;
            count += item.quantity;

            const row = document.createElement("div");
            row.className = "cart-item mb-3";

            const image = document.createElement("img");
            image.src = item.image;
            image.alt = item.name;
            image.className = "cart-product-image";

            const details = document.createElement("div");
            details.className = "flex-grow-1";

            const name = document.createElement("h6");
            name.textContent = item.name;

            const price = document.createElement("p");
            price.textContent = "₹" + item.price;

            const quantity = document.createElement("span");
            quantity.textContent = item.quantity;

            const controls = document.createElement("div");
            controls.className = "d-flex align-items-center gap-2";

            const decrease = document.createElement("button");
            decrease.className = "btn btn-sm btn-outline-dark";
            decrease.textContent = "−";
            decrease.dataset.action = "decrease";
            decrease.dataset.id = item.id;

            const increase = document.createElement("button");
            increase.className = "btn btn-sm btn-outline-dark";
            increase.textContent = "+";
            increase.dataset.action = "increase";
            increase.dataset.id = item.id;

            const remove = document.createElement("button");
            remove.className = "btn btn-sm btn-link text-danger p-0 mt-1";
            remove.textContent = "Remove";
            remove.dataset.action = "remove";
            remove.dataset.id = item.id;

            controls.append(decrease, quantity, increase);
            details.append(name, price, controls, remove);
            row.append(image, details);

            cartItems.appendChild(row);
        });

        cartCount.textContent = count;
        cartTotal.textContent = "₹" + total.toLocaleString("en-IN");

        saveData();
    }

    // ADD TO CART
    document.querySelectorAll(".add-btn").forEach(function (button) {

        button.addEventListener("click", function () {

            const id = this.dataset.id;
            const existing = cart.find(item => item.id === id);

            if (existing) {
                existing.quantity++;
            } else {
                cart.push({
                    id: id,
                    name: this.dataset.name,
                    price: Number(this.dataset.price),
                    image: this.dataset.image,
                    quantity: 1
                });
            }

            displayCart();
            alert(this.dataset.name + " added to cart!");
        });
    });

    // CART QUANTITY AND REMOVE
    cartItems.addEventListener("click", function (event) {

        const button = event.target.closest("button[data-action]");
        if (!button) return;

        const id = button.dataset.id;
        const action = button.dataset.action;
        const product = cart.find(item => item.id === id);

        if (!product) return;

        if (action === "increase") {
            product.quantity++;
        }

        if (action === "decrease") {
            product.quantity--;

            if (product.quantity <= 0) {
                cart = cart.filter(item => item.id !== id);
            }
        }

        if (action === "remove") {
            cart = cart.filter(item => item.id !== id);
        }

        displayCart();
    });

    // CATEGORY, SEARCH AND PRICE FILTER
    const categoryButtons = document.querySelectorAll(".category-card");
    const searchInput = document.getElementById("searchInput");
    const priceFilter = document.getElementById("priceFilter");
    const resetFilters = document.getElementById("resetFilters");
    const productCards = document.querySelectorAll(".product-item");

    function filterProducts() {

        const searchText = searchInput.value.toLowerCase().trim();
        const maxPrice = priceFilter.value;

        let visibleCount = 0;

        productCards.forEach(function (product) {

            const category = product.dataset.category;
            const name = product.dataset.name.toLowerCase();
            const price = Number(product.dataset.price);

            const categoryMatch =
                selectedCategory === "All" ||
                category === selectedCategory;

            const searchMatch = name.includes(searchText);

            const priceMatch =
                maxPrice === "all" || price < Number(maxPrice);

            const showProduct =
                categoryMatch && searchMatch && priceMatch;

            product.hidden = !showProduct;

            if (showProduct) visibleCount++;
        });

        document.getElementById("resultCount").textContent =
            visibleCount + " product(s) found";

        document.getElementById("noProducts").hidden =
            visibleCount !== 0;
    }

    categoryButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            selectedCategory = this.dataset.category;

            categoryButtons.forEach(btn => btn.classList.remove("active"));
            this.classList.add("active");

            filterProducts();
            document.getElementById("products").scrollIntoView({
                behavior: "smooth"
            });
        });
    });

    searchInput.addEventListener("input", filterProducts);
    priceFilter.addEventListener("change", filterProducts);

    resetFilters.addEventListener("click", function () {

        selectedCategory = "All";
        searchInput.value = "";
        priceFilter.value = "all";

        categoryButtons.forEach(btn => {
            btn.classList.toggle(
                "active",
                btn.dataset.category === "All"
            );
        });

        filterProducts();
    });

    // PRODUCT DETAILS
    document.querySelectorAll(".details-btn").forEach(function (button) {

        button.addEventListener("click", function () {

            document.getElementById("modalProductName").textContent =
                this.dataset.name;

            document.getElementById("modalCategory").textContent =
                this.dataset.category;

            document.getElementById("modalPrice").textContent =
                Number(this.dataset.price).toLocaleString("en-IN");

            document.getElementById("modalDescription").textContent =
                this.dataset.description;

            bootstrap.Modal.getOrCreateInstance(
                document.getElementById("productModal")
            ).show();
        });
    });

    // WISHLIST DISPLAY
    function displayWishlist() {

        const container = document.getElementById("wishlistItems");
        const count = document.getElementById("wishlistCount");

        container.innerHTML = "";
        count.textContent = wishlist.length;

        if (wishlist.length === 0) {
            container.textContent = "Your wishlist is empty.";
        }

        wishlist.forEach(function (item) {

            const row = document.createElement("div");
            row.className =
                "d-flex justify-content-between align-items-center mb-3";

            const name = document.createElement("span");
            name.textContent = item.name + " - ₹" + item.price;

            const remove = document.createElement("button");
            remove.className = "btn btn-sm btn-outline-danger";
            remove.textContent = "Remove";
            remove.dataset.removeWishlist = item.id;

            row.append(name, remove);
            container.appendChild(row);
        });

        document.querySelectorAll(".wishlist-btn").forEach(function (button) {
            const isSaved = wishlist.some(item => item.id === button.dataset.id);
            button.classList.toggle("selected", isSaved);
            button.textContent = isSaved ? "♥" : "♡";
        });

        saveData();
    }

    // ADD OR REMOVE WISHLIST ITEM
    document.querySelectorAll(".wishlist-btn").forEach(function (button) {

        button.addEventListener("click", function () {

            const id = this.dataset.id;
            const existing = wishlist.find(item => item.id === id);

            if (existing) {
                wishlist = wishlist.filter(item => item.id !== id);
            } else {
                wishlist.push({
                    id: id,
                    name: this.closest(".product-item").dataset.name,
                    price: Number(
                        this.closest(".product-item").dataset.price
                    )
                });
            }

            displayWishlist();
        });
    });

    // REMOVE FROM WISHLIST
    document.getElementById("wishlistItems").addEventListener(
        "click",
        function (event) {

            const button = event.target.closest("button[data-remove-wishlist]");
            if (!button) return;

            wishlist = wishlist.filter(
                item => item.id !== button.dataset.removeWishlist
            );

            displayWishlist();
        }
    );

    // CHECKOUT DEMO
    document.getElementById("checkoutBtn").addEventListener("click", function () {

        if (cart.length === 0) {
            alert("Your cart is empty!");
        } else {
            alert("Checkout demo only. No real order has been placed.");
        }
    });

    // NEWSLETTER VALIDATION
    document.getElementById("newsletterForm").addEventListener(
        "submit",
        function (event) {

            event.preventDefault();

            const email = document.getElementById("email").value.trim();
            const message = document.getElementById("formMessage");

            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (!emailPattern.test(email)) {
                message.textContent = "Please enter a valid email address.";
                message.style.color = "red";
            } else {
                message.textContent = "Thank you for subscribing!";
                message.style.color = "green";
                this.reset();
            }
        }
    );

    // INITIAL DISPLAY
    displayCart();
    displayWishlist();
    filterProducts();

});

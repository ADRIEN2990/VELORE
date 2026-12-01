
// ========================================
// VÉLORÉ - FUNCIONES PRINCIPALES
// ========================================

// ========================================
// IMPORTAR FIREBASE Y PRODUCTOS
// ========================================

import { products } from "./products.js";

import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import {
    getFirestore,
    collection,
    onSnapshot,
    doc,
    runTransaction
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

// ========================================
// CONFIGURACIÓN DE FIREBASE
// ========================================

const firebaseConfig = {
    apiKey: "AIzaSyBy00enQnSatLMAKhCQHOAaj1Y8CNq7Chg",
    authDomain: "velore-142dd.firebaseapp.com",
    projectId: "velore-142dd",
    storageBucket: "velore-142dd.firebasestorage.app",
    messagingSenderId: "332935220819",
    appId: "1:332935220819:web:95e0c135dd19025fabc0a6"
};

const firebaseApp = initializeApp(firebaseConfig);
const db = getFirestore(firebaseApp);

// ========================================
// ELEMENTOS HTML
// ========================================

const productGrid = document.getElementById("product-grid");
const filterButtons = document.querySelectorAll(".filter-button");

const cartOverlay = document.getElementById("cart-overlay");
const openCartButton = document.getElementById("open-cart");
const closeCartButton = document.getElementById("close-cart");

const cartItemsContainer = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");
const cartTotal = document.getElementById("cart-total");
const checkoutButton = document.getElementById("checkout-button");

// ========================================
// VARIABLES
// ========================================

let cart = JSON.parse(localStorage.getItem("velore-cart")) || [];

let currentCategory = "all";
let stockReady = false;

// El inventario se obtiene desde Firebase.
products.forEach(product => {
    product.stock = 0;
});

// ========================================
// ESTILOS PARA FUNCIONES ADICIONALES
// ========================================

const extraStyles = document.createElement("style");

extraStyles.textContent = `

    .stock-label {
        font-size: 12px;
        color: #999;
        margin: 10px 0;
    }

    .stock-label.out {
        color: #c75b5b;
    }

    .add-cart-button:disabled,
    .quantity-button:disabled {
        opacity: 0.4;
        cursor: not-allowed;
    }

    .checkout-modal {
        position: fixed;
        inset: 0;
        background: rgba(0,0,0,0.85);
        z-index: 10000;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 20px;
    }

    .checkout-modal.active {
        display: flex;
    }

    .checkout-box {
        background: #111;
        color: #f5f2eb;
        border: 1px solid #c5a46d;
        padding: 30px;
        width: 100%;
        max-width: 480px;
        max-height: 90vh;
        overflow-y: auto;
    }

    .checkout-box h2 {
        margin-bottom: 20px;
    }

    .checkout-box label {
        display: block;
        margin: 14px 0 6px;
        font-size: 13px;
    }

    .checkout-box input,
    .checkout-box select {
        width: 100%;
        padding: 12px;
        background: #1c1c1c;
        color: white;
        border: 1px solid #555;
        margin-bottom: 5px;
    }

    .checkout-box button {
        margin-top: 15px;
        cursor: pointer;
    }

    .checkout-close {
        float: right;
        background: none;
        color: white;
        border: none;
        font-size: 25px;
    }

    .checkout-note {
        color: #aaa;
        font-size: 12px;
        line-height: 1.5;
        margin-top: 12px;
    }

    .return-policy {
        max-width: 850px;
        margin: 30px auto;
        padding: 20px;
        border-top: 1px solid #c5a46d;
        color: #999;
        line-height: 1.7;
        text-align: center;
    }

`;

document.head.appendChild(extraStyles);

// ========================================
// VENTANA DE FINALIZACIÓN DE COMPRA
// ========================================

const checkoutModal = document.createElement("div");

checkoutModal.className = "checkout-modal";

checkoutModal.innerHTML = `

    <div class="checkout-box">

        <button class="checkout-close" id="checkout-close">
            &times;
        </button>

        <h2>Finalizar compra</h2>

        <form id="checkout-form">

            <label for="customer-name">
                Nombre completo
            </label>

            <input
                type="text"
                id="customer-name"
                maxlength="80"
                placeholder="Tu nombre"
                required
            >

            <label for="delivery-option">
                Método de entrega
            </label>

            <select id="delivery-option" required>

                <option value="">
                    Selecciona una opción
                </option>

                <option value="home">
                    Entrega a domicilio
                </option>

                <option value="pickup">
                    Recoger en tienda
                </option>

            </select>

            <div id="address-container" style="display:none;">

                <label for="delivery-address">
                    Dirección de entrega
                </label>

                <input
                    type="text"
                    id="delivery-address"
                    maxlength="180"
                    placeholder="Calle, número, colonia y ciudad"
                >

            </div>

            <label for="payment-option">
                Método de pago de demostración
            </label>

            <select id="payment-option" required>

                <option value="">
                    Selecciona una opción
                </option>

                <option value="card-demo">
                    Tarjeta (simulación)
                </option>

                <option value="cash-demo">
                    Pago al recibir (simulación)
                </option>

            </select>

            <p class="checkout-note">
                Esta es una compra de prueba para un proyecto académico.
                No se realizan cobros ni se solicitan datos bancarios reales.
            </p>

            <button type="submit" class="gold-button">
                CONFIRMAR COMPRA
            </button>

        </form>

    </div>

`;

document.body.appendChild(checkoutModal);

// ========================================
// POLÍTICA DE DEVOLUCIONES
// ========================================

const returnPolicy = document.createElement("section");

returnPolicy.className = "return-policy";
returnPolicy.id = "return-policy";

returnPolicy.innerHTML = `

    <h3>Política de devoluciones</h3>

    <p>
        En VÉLORÉ, los clientes pueden solicitar una devolución
        dentro de los 7 días posteriores a la recepción del producto.
        El artículo deberá conservarse en buen estado y sin señales
        de uso. Para este proyecto académico, las devoluciones son
        únicamente demostrativas y no generan reembolsos reales.
    </p>

`;

const footer = document.querySelector("footer");

if (footer) {
    footer.appendChild(returnPolicy);
}

// ========================================
// CARRITO Y ALMACENAMIENTO
// ========================================

function saveCart() {

    localStorage.setItem(
        "velore-cart",
        JSON.stringify(cart)
    );

}

// ========================================
// FORMATO DE PRECIOS
// ========================================

function formatPrice(price) {

    return new Intl.NumberFormat("es-MX", {
        style: "currency",
        currency: "MXN",
        maximumFractionDigits: 0
    }).format(price);

}

// ========================================
// NOMBRES DE CATEGORÍAS
// ========================================

function getCategoryName(category) {

    const categories = {
        clothing: "ROPA",
        shoes: "CALZADO",
        accessories: "ACCESORIOS"
    };

    return categories[category] || category;

}

// ========================================
// MOSTRAR PRODUCTOS
// ========================================

function displayProducts(category = currentCategory) {

    currentCategory = category;

    productGrid.innerHTML = "";

    const filteredProducts = category === "all"
        ? products
        : products.filter(product => product.category === category);

    filteredProducts.forEach(product => {

        const soldOut = stockReady && product.stock <= 0;

        const productCard = document.createElement("article");

        productCard.classList.add("product-card");

        productCard.innerHTML = `

            <div class="product-image-container">

                <img
                    src="${product.image}"
                    alt="${product.name}"
                    class="product-image"
                    loading="lazy"
                >

                ${product.tag ? `
                    <span class="product-tag">
                        ${product.tag}
                    </span>
                ` : ""}

            </div>

            <div class="product-info">

                <p class="product-category">
                    ${getCategoryName(product.category)}
                </p>

                <h3>${product.name}</h3>

                <div class="product-bottom">

                    <span class="product-price">
                        ${formatPrice(product.price)}
                    </span>

                </div>

                <p class="stock-label ${soldOut ? "out" : ""}">

                    ${
                        !stockReady
                            ? "Consultando existencias..."
                            : soldOut
                                ? "Agotado"
                                : `Disponibles: ${product.stock}`
                    }

                </p>

                <button
                    class="add-cart-button"
                    data-id="${product.id}"
                    ${!stockReady || soldOut ? "disabled" : ""}
                >

                    ${soldOut ? "AGOTADO" : "AÑADIR +"}

                </button>

            </div>

        `;

        productGrid.appendChild(productCard);

    });

    document.querySelectorAll(".add-cart-button").forEach(button => {

        button.addEventListener("click", () => {

            addToCart(Number(button.dataset.id));

        });

    });

}

// ========================================
// CONEXIÓN CON FIREBASE - INVENTARIO
// ========================================

onSnapshot(
    collection(db, "products"),

    snapshot => {

        snapshot.forEach(documentSnapshot => {

            const product = products.find(
                item => String(item.id) === documentSnapshot.id
            );

            if (product) {

                const stock = documentSnapshot.data().stock;

                if (Number.isInteger(stock) && stock >= 0) {
                    product.stock = stock;
                }

            }

        });

        stockReady = true;

        // Revisar las cantidades del carrito.
        cart = cart.filter(item => {

            const product = products.find(
                p => p.id === item.id
            );

            if (!product || product.stock <= 0) {
                return false;
            }

            if (item.quantity > product.stock) {
                item.quantity = product.stock;
            }

            return true;

        });

        saveCart();

        displayProducts();

        updateCart();

    },

    error => {

        console.error(
            "Error al consultar Firebase:",
            error
        );

        alert(
            "No se pudo conectar con el inventario de VÉLORÉ. " +
            "Revisa la configuración de Firebase y tu conexión."
        );

    }

);

// ========================================
// FILTRAR PRODUCTOS
// ========================================

filterButtons.forEach(button => {

    button.addEventListener("click", () => {

        filterButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        displayProducts(button.dataset.category);

    });

});

// ========================================
// AGREGAR AL CARRITO
// ========================================

function addToCart(productId) {

    if (!stockReady) {

        alert("Espera a que cargue el inventario.");

        return;

    }

    const product = products.find(
        item => item.id === productId
    );

    if (!product) return;

    const existingProduct = cart.find(
        item => item.id === productId
    );

    const currentQuantity = existingProduct
        ? existingProduct.quantity
        : 0;

    if (product.stock <= 0) {

        alert("Este producto está agotado.");

        return;

    }

    if (currentQuantity >= product.stock) {

        alert("No puedes agregar más unidades de las disponibles.");

        return;

    }

    if (existingProduct) {

        existingProduct.quantity++;

    } else {

        cart.push({
            id: product.id,
            quantity: 1
        });

    }

    saveCart();

    updateCart();

}

// ========================================
// ACTUALIZAR CARRITO
// ========================================

function updateCart() {

    cartItemsContainer.innerHTML = "";

    let total = 0;
    let totalItems = 0;

    cart.forEach(item => {

        const product = products.find(
            p => p.id === item.id
        );

        if (!product) return;

        const subtotal = product.price * item.quantity;

        total += subtotal;
        totalItems += item.quantity;

        const cartItem = document.createElement("div");

        cartItem.classList.add("cart-item");

        cartItem.innerHTML = `

            <div class="cart-item-info">

                <h3>${product.name}</h3>

                <p>${formatPrice(product.price)}</p>

                <div class="quantity-controls">

                    <button
                        class="quantity-button"
                        data-id="${product.id}"
                        data-action="decrease"
                    >
                        −
                    </button>

                    <span>${item.quantity}</span>

                    <button
                        class="quantity-button"
                        data-id="${product.id}"
                        data-action="increase"
                        ${item.quantity >= product.stock ? "disabled" : ""}
                    >
                        +
                    </button>

                </div>

            </div>

            <div class="cart-item-right">

                <p>${formatPrice(subtotal)}</p>

                <button
                    class="remove-button"
                    data-id="${product.id}"
                >
                    Eliminar
                </button>

            </div>

        `;

        cartItemsContainer.appendChild(cartItem);

    });

    cartCount.textContent = totalItems;

    cartTotal.textContent = formatPrice(total);

    saveCart();

    // Botones para cambiar cantidades.

    document.querySelectorAll(".quantity-button").forEach(button => {

        button.addEventListener("click", () => {

            const id = Number(button.dataset.id);

            if (button.dataset.action === "increase") {

                changeQuantity(id, 1);

            } else {

                changeQuantity(id, -1);

            }

        });

    });

    // Botones para eliminar productos.

    document.querySelectorAll(".remove-button").forEach(button => {

        button.addEventListener("click", () => {

            removeFromCart(Number(button.dataset.id));

        });

    });

}

// ========================================
// MODIFICAR CANTIDADES
// ========================================

function changeQuantity(productId, amount) {

    const item = cart.find(
        product => product.id === productId
    );

    const product = products.find(
        product => product.id === productId
    );

    if (!item || !product) return;

    const newQuantity = item.quantity + amount;

    if (newQuantity > product.stock) {

        alert("No hay suficientes unidades disponibles.");

        return;

    }

    if (newQuantity <= 0) {

        cart = cart.filter(
            product => product.id !== productId
        );

    } else {

        item.quantity = newQuantity;

    }

    updateCart();

}

// ========================================
// ELIMINAR PRODUCTOS
// ========================================

function removeFromCart(productId) {

    cart = cart.filter(
        item => item.id !== productId
    );

    updateCart();

}

// ========================================
// ABRIR Y CERRAR CARRITO
// ========================================

openCartButton.addEventListener("click", () => {

    cartOverlay.classList.add("active");

});

closeCartButton.addEventListener("click", () => {

    cartOverlay.classList.remove("active");

});

cartOverlay.addEventListener("click", event => {

    if (event.target === cartOverlay) {

        cartOverlay.classList.remove("active");

    }

});

// ========================================
// ABRIR FINALIZACIÓN DE COMPRA
// ========================================

checkoutButton.addEventListener("click", () => {

    if (cart.length === 0) {

        alert("Tu bolsa está vacía.");

        return;

    }

    if (!stockReady) {

        alert("Espera a que cargue el inventario.");

        return;

    }

    checkoutModal.classList.add("active");

});

// ========================================
// CERRAR VENTANA DE COMPRA
// ========================================

document.getElementById("checkout-close").addEventListener("click", () => {

    checkoutModal.classList.remove("active");

});

checkoutModal.addEventListener("click", event => {

    if (event.target === checkoutModal) {

        checkoutModal.classList.remove("active");

    }

});

// ========================================
// OPCIONES DE ENTREGA
// ========================================

const deliveryOption = document.getElementById("delivery-option");

const addressContainer = document.getElementById("address-container");

const deliveryAddress = document.getElementById("delivery-address");

deliveryOption.addEventListener("change", () => {

    const homeDelivery = deliveryOption.value === "home";

    addressContainer.style.display = homeDelivery
        ? "block"
        : "none";

    deliveryAddress.required = homeDelivery;

});

// ========================================
// FINALIZAR COMPRA
// ========================================

document.getElementById("checkout-form").addEventListener("submit", async event => {

    event.preventDefault();

    if (cart.length === 0) {

        alert("Tu bolsa está vacía.");

        return;

    }

    const customerName = document
        .getElementById("customer-name")
        .value
        .trim();

    const delivery = deliveryOption.value;

    const address = deliveryAddress.value.trim();

    const payment = document
        .getElementById("payment-option")
        .value;

    if (!customerName || !delivery || !payment) {

        alert("Completa los datos solicitados.");

        return;

    }

    if (delivery === "home" && !address) {

        alert("Escribe la dirección de entrega.");

        return;

    }

    // Guardar una copia de los productos del carrito.

    const purchaseItems = cart.map(item => ({
        id: item.id,
        quantity: item.quantity
    }));

    const submitButton = document.querySelector(
        "#checkout-form button[type='submit']"
    );

    submitButton.disabled = true;

    submitButton.textContent = "PROCESANDO...";

    try {

        // ========================================
        // DESCONTAR EXISTENCIAS EN FIREBASE
        // ========================================

        await runTransaction(db, async transaction => {

            const productDocuments = [];

            // Primero se consultan todos los productos.

            for (const item of purchaseItems) {

                const productRef = doc(
                    db,
                    "products",
                    String(item.id)
                );

                const productDocument = await transaction.get(productRef);

                if (!productDocument.exists()) {

                    throw new Error(
                        "Uno de los productos ya no está disponible."
                    );

                }

                const currentStock = productDocument.data().stock;

                if (
                    !Number.isInteger(currentStock) ||
                    currentStock < item.quantity
                ) {

                    throw new Error(
                        "No hay existencias suficientes de uno de los productos."
                    );

                }

                productDocuments.push({
                    ref: productRef,
                    stock: currentStock,
                    quantity: item.quantity
                });

            }

            // Después se actualizan las existencias.

            productDocuments.forEach(item => {

                transaction.update(item.ref, {

                    stock: item.stock - item.quantity

                });

            });

        });

        // ========================================
        // COMPRA COMPLETADA
        // ========================================

        const purchaseTotal = purchaseItems.reduce((total, item) => {

            const product = products.find(
                p => p.id === item.id
            );

            return total + product.price * item.quantity;

        }, 0);

        cart = [];

        saveCart();

        updateCart();

        checkoutModal.classList.remove("active");

        cartOverlay.classList.remove("active");

        document.getElementById("checkout-form").reset();

        addressContainer.style.display = "none";

        deliveryAddress.required = false;

        alert(

            "¡Compra de prueba realizada con éxito!\n\n" +

            "Cliente: " + customerName + "\n" +

            "Total: " + formatPrice(purchaseTotal) + "\n" +

            "Entrega: " + (
                delivery === "home"
                    ? "A domicilio"
                    : "Recoger en tienda"
            ) + "\n" +

            "Pago: " + (
                payment === "card-demo"
                    ? "Tarjeta (simulación)"
                    : "Pago al recibir (simulación)"
            ) + "\n\n" +

            "Gracias por comprar en VÉLORÉ."

        );

    } catch (error) {

        console.error(
            "Error al finalizar la compra:",
            error
        );

        alert(
            error.message ||
            "No se pudo completar la compra. Inténtalo nuevamente."
        );

    } finally {

        submitButton.disabled = false;

        submitButton.textContent = "CONFIRMAR COMPRA";

    }

});

// ========================================
// INICIALIZAR TIENDA
// ========================================

displayProducts();

updateCart();
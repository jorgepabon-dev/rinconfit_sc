/**
 * Rincón Fit - Client-side Cart & WhatsApp Checkout Logic (Vercel Ready)
 */

let cart = [];


// ==========================================================================
// GESTIÓN DE PRODUCTOS (localStorage)
// ==========================================================================

const PRODUCTS_STORAGE_KEY = 'rinconfit_products';

// Productos por defecto (se cargan si no hay productos en localStorage)
const DEFAULT_PRODUCTS = [
  {
    id: 1,
    name: 'Creatina Nutrex 60 Serv',
    price: 23.00,
    image: 'img/productos/Creatine Nutrex 60serv.webp',
    description: 'Pureza 100% micronizada de máxima absorción (300g). 60 servicios listos para potenciar tu fuerza.',
    stock: 15,
    badge: 'MÁS VENDIDO',
    available: true,
    featured: true
  },
  {
    id: 2,
    name: 'Creatina Nutrex 200 Serv',
    price: 50.00,
    image: 'img/productos/Creatine Nutrex 200serv.webp',
    description: 'Formato rinde más (1kg) con 200 dosis de 5g por porción. Máximo rendimiento y economía.',
    stock: 8,
    badge: 'FORMATO GIGANTE',
    available: true,
    featured: false
  },
  {
    id: 3,
    name: 'Creatina MuscleTech Platinum 90 Serv',
    price: 35.00,
    image: 'img/productos/PLATINUM-CREATINE-450G-GLOWELL.png',
    description: 'Referente mundial en rendimiento deportivo. Edición Bonus Size (450g) con 90 servicios (+10 extra) de pureza garantizada.',
    stock: 12,
    badge: 'BONUS SIZE',
    available: true,
    featured: false
  },
  {
    id: 4,
    name: 'Creatina Nutrex for Woman',
    price: 27.00,
    image: 'img/productos/Bote de creatina Peach Mango para mujeres.png',
    description: 'Fórmula femenina con creatina + biotina + colágeno. 30 servicios para potenciar tu fuerza, cuidar tu piel y cabello desde adentro.',
    stock: 10,
    badge: 'FOR WOMEN',
    available: true,
    featured: false
  },
  {
    id: 5,
    name: 'Creatina Nutrex Saborizada',
    price: 30.00,
    image: 'img/productos/Creatine-Nutrex-saborizada-60serv.webp',
    description: '60 servicios con delicioso sabor refrescante sin azúcar agregada. Próximamente disponible.',
    stock: 0,
    badge: 'PRÓXIMAMENTE',
    available: false,
    featured: false
  }
];

function normalizeProductImage(imgPath) {
  if (!imgPath) return '';
  if (imgPath.startsWith('img/') || imgPath.startsWith('http') || imgPath.startsWith('data:') || imgPath.startsWith('/')) {
    return imgPath;
  }
  return `img/productos/${imgPath}`;
}

function loadProducts() {
  const stored = localStorage.getItem(PRODUCTS_STORAGE_KEY);
  if (stored) {
    return JSON.parse(stored).map(p => ({ ...p, image: normalizeProductImage(p.image) }));
  } else {
    // Si no hay productos guardados, usar los por defecto
    localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(DEFAULT_PRODUCTS));
    return [...DEFAULT_PRODUCTS];
  }
}

function renderProducts() {
  const products = loadProducts();
  const productsGrid = document.querySelector('.rf-products-grid');
  
  if (!productsGrid) return;
  
  // Limpiar grid existente
  productsGrid.innerHTML = '';
  
  products.forEach(product => {
    const productCard = document.createElement('div');
    productCard.className = 'rf-product-card';
    
    // Badge
    if (product.badge) {
      const badge = document.createElement('div');
      badge.className = 'rf-product-badge';
      if (product.badge === 'PRÓXIMAMENTE') {
        badge.classList.add('rf-badge-upcoming');
      }
      badge.textContent = product.badge;
      productCard.appendChild(badge);
    }
    
    // Imagen
    const imgBox = document.createElement('div');
    imgBox.className = 'rf-product-img-box';
    const img = document.createElement('img');
    img.src = product.image;
    img.alt = product.name;
    imgBox.appendChild(img);
    productCard.appendChild(imgBox);
    
    // Info
    const info = document.createElement('div');
    info.className = 'rf-product-info';
    
    const title = document.createElement('h3');
    title.className = 'rf-product-title';
    title.textContent = product.name;
    info.appendChild(title);
    
    const desc = document.createElement('p');
    desc.className = 'rf-product-desc';
    desc.textContent = product.description;
    info.appendChild(desc);
    
    // Footer con precio y botón
    const footer = document.createElement('div');
    footer.className = 'rf-product-footer';
    
    const price = document.createElement('div');
    price.className = 'rf-product-price';
    price.textContent = `${product.price.toFixed(2)}`;
    footer.appendChild(price);
    
    const button = document.createElement('button');
    button.className = 'rf-add-cart-btn';
    
    // Verificar si el producto está disponible
    if (!product.available || product.stock === 0) {
      button.classList.add('rf-btn-disabled');
      button.disabled = true;
      
      const icon = document.createElement('span');
      icon.className = 'material-symbols-outlined';
      icon.textContent = 'schedule';
      button.appendChild(icon);
      
      const text = document.createTextNode(' Agotado');
      button.appendChild(text);
    } else {
      const icon = document.createElement('span');
      icon.className = 'material-symbols-outlined';
      icon.textContent = 'add_shopping_cart';
      button.appendChild(icon);
      
      const text = document.createTextNode(' Añadir');
      button.appendChild(text);
      
      button.onclick = () => addToCart(product.name, product.price, product.image);
    }
    
    footer.appendChild(button);
    info.appendChild(footer);
    productCard.appendChild(info);
    
    productsGrid.appendChild(productCard);
  });
}



document.addEventListener('DOMContentLoaded', () => {
  initCartListeners();
  initFormListener();
  initHeaderScrollListener();
  initUbicacionToggle();
  renderProducts(); // Renderizar productos dinámicamente
});

function initUbicacionToggle() {
  const ubicacionSelect = document.getElementById('rf_ubicacion');
  const envioExterno = document.getElementById('rf-envio-externo');
  const direccionGroup = document.getElementById('rf-direccion-group');
  const ciudadInput = document.getElementById('rf_ciudad');
  const direccionInput = document.getElementById('rf_direccion');
  const ciudadLabel = document.getElementById('rf_ciudad_label');
  const direccionLabel = document.getElementById('rf_direccion_label');

  if (!ubicacionSelect) return;

  function toggleFields() {
    const ubicacion = ubicacionSelect.value;
    const isCardenas = ubicacion === 'Municipio Cárdenas';
    const isOtroMunicipio = ubicacion === 'Otro municipio';
    const isOtroEstado = ubicacion === 'Otro estado';

    if (isCardenas) {
      envioExterno.style.display = 'none';
      direccionGroup.style.display = 'none';

      if (ciudadInput) { ciudadInput.required = false; ciudadInput.value = ''; }
      if (direccionInput) { direccionInput.required = false; direccionInput.value = ''; }
      if (ciudadLabel) ciudadLabel.textContent = 'Municipio y Estado *';
      if (direccionLabel) direccionLabel.textContent = 'Dirección exacta / Agencia *';
      return;
    }

    envioExterno.style.display = 'block';
    direccionGroup.style.display = 'block';

    if (ciudadInput) ciudadInput.required = true;
    if (direccionInput) direccionInput.required = true;

    if (isOtroMunicipio) {
      if (ciudadLabel) ciudadLabel.textContent = 'Municipio y Estado *';
      if (direccionLabel) direccionLabel.textContent = 'Dirección exacta para cotizar envío *';
      if (ciudadInput) ciudadInput.placeholder = 'Ej: San José de Bolívar, Táchira';
      if (direccionInput) direccionInput.placeholder = 'Especifica el municipio y la dirección exacta para cotizar el envío';
    } else if (isOtroEstado) {
      if (ciudadLabel) ciudadLabel.textContent = 'Estado y Ciudad *';
      if (direccionLabel) direccionLabel.textContent = 'Agencia / lugar de retiro *';
      if (ciudadInput) ciudadInput.placeholder = 'Ej: Mérida, Mérida';
      if (direccionInput) direccionInput.placeholder = 'Ej: Agencia Zoom / MRW — punto de encuentro o ciudad';
    }
  }

  ubicacionSelect.addEventListener('change', toggleFields);
  toggleFields();
}

function initHeaderScrollListener() {
  const header = document.querySelector('.rf-header');
  if (!header) return;

  const handleScroll = () => {
    if (window.scrollY > 40) {
      header.classList.add('rf-header-scrolled');
    } else {
      header.classList.remove('rf-header-scrolled');
    }
  };

  window.addEventListener('scroll', handleScroll);
  handleScroll(); // Inicializar estado según posición actual
}

function initCartListeners() {
  const cartBtn = document.getElementById('rf-cart-btn');
  const closeCartBtn = document.getElementById('rf-close-cart');
  const modalOverlay = document.getElementById('rf-cart-modal');

  if (cartBtn && modalOverlay) {
    cartBtn.addEventListener('click', () => {
      modalOverlay.classList.add('active');
    });
  }

  if (closeCartBtn && modalOverlay) {
    closeCartBtn.addEventListener('click', () => {
      modalOverlay.classList.remove('active');
    });

    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) {
        modalOverlay.classList.remove('active');
      }
    });
  }
}

// Estado del sabor seleccionado para Nutrex for Woman
let womanSelectedFlavor = 'Peach Mango';
let womanSelectedImg = 'img/productos/Bote de creatina Peach Mango para mujeres.png';

function selectFlavorWoman(btn, flavor, imgSrc) {
  womanSelectedFlavor = flavor;
  womanSelectedImg = imgSrc;

  // Actualizar imagen del producto
  const productImg = document.getElementById('nutrex-woman-img');
  if (productImg) {
    productImg.src = imgSrc;
    productImg.alt = `Creatina Nutrex for Woman ${flavor}`;
  }

  // Actualizar botones de sabor activos
  const allBtns = btn.closest('.rf-flavor-options').querySelectorAll('.rf-flavor-btn');
  allBtns.forEach(b => b.classList.remove('rf-flavor-active'));
  btn.classList.add('rf-flavor-active');
}

function addToCartWoman() {
  const productName = `Creatina Nutrex for Woman (${womanSelectedFlavor})`;
  addToCart(productName, 27.00, womanSelectedImg);
}

function addToCart(name, price, imgUrl) {
  const existingItem = cart.find(item => item.name === name);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      name: name,
      price: price,
      imgUrl: imgUrl,
      quantity: 1
    });
  }

  updateCartUI();
  
  // Abrir modal automáticamente al añadir
  const modalOverlay = document.getElementById('rf-cart-modal');
  if (modalOverlay) {
    modalOverlay.classList.add('active');
  }
}

function updateQuantity(index, delta) {
  if (cart[index]) {
    cart[index].quantity += delta;
    if (cart[index].quantity <= 0) {
      cart.splice(index, 1);
    }
  }
  updateCartUI();
}

function getCartTotals() {
  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  return { total };
}

function updateCartUI() {
  const cartCountElem = document.getElementById('rf-cart-count');
  const itemsContainer = document.getElementById('rf-cart-items-container');
  const totalPriceElem = document.getElementById('rf-cart-total-price');

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  if (cartCountElem) {
    cartCountElem.textContent = totalItems;
  }

  const { total } = getCartTotals();
  if (totalPriceElem) {
    totalPriceElem.textContent = `${total.toFixed(2)}`;
  }

  // Renderizar items de forma segura (sin innerHTML)
  if (!itemsContainer) return;

  // Limpiar el container de forma segura
  while (itemsContainer.firstChild) {
    itemsContainer.removeChild(itemsContainer.firstChild);
  }

  if (cart.length === 0) {
    const emptyDiv = document.createElement('div');
    emptyDiv.style.cssText = 'text-align:center; padding: 30px 10px; color: #777;';
    
    const icon = document.createElement('span');
    icon.className = 'material-symbols-outlined';
    icon.style.cssText = 'font-size:48px; color:#ccc;';
    icon.textContent = 'shopping_cart';
    
    const title = document.createElement('p');
    title.style.cssText = 'margin-top:10px; font-weight:600;';
    title.textContent = 'Tu carrito está vacío';
    
    const desc = document.createElement('p');
    desc.style.cssText = 'font-size:12px;';
    desc.textContent = 'Agrega tus productos favoritos desde el catálogo.';
    
    emptyDiv.appendChild(icon);
    emptyDiv.appendChild(title);
    emptyDiv.appendChild(desc);
    itemsContainer.appendChild(emptyDiv);
    return;
  }

  cart.forEach((item, index) => {
    const itemTotal = (item.price * item.quantity).toFixed(2);
    
    const rowDiv = document.createElement('div');
    rowDiv.className = 'rf-cart-item-row';
    
    const img = document.createElement('img');
    img.src = item.imgUrl;
    img.alt = item.name;
    img.className = 'rf-cart-item-img';
    
    const detailsDiv = document.createElement('div');
    detailsDiv.className = 'rf-cart-item-details';
    
    const nameDiv = document.createElement('div');
    nameDiv.className = 'rf-cart-item-name';
    nameDiv.textContent = item.name;
    
    const priceDiv = document.createElement('div');
    priceDiv.className = 'rf-cart-item-price';
    priceDiv.textContent = `${itemTotal}`;
    
    detailsDiv.appendChild(nameDiv);
    detailsDiv.appendChild(priceDiv);
    
    const qtyControls = document.createElement('div');
    qtyControls.className = 'rf-cart-qty-controls';
    
    const minusBtn = document.createElement('button');
    minusBtn.type = 'button';
    minusBtn.className = 'rf-qty-btn';
    minusBtn.textContent = '-';
    minusBtn.onclick = () => updateQuantity(index, -1);
    
    const qtySpan = document.createElement('span');
    qtySpan.style.cssText = 'font-weight:bold; font-size:13px;';
    qtySpan.textContent = item.quantity;
    
    const plusBtn = document.createElement('button');
    plusBtn.type = 'button';
    plusBtn.className = 'rf-qty-btn';
    plusBtn.textContent = '+';
    plusBtn.onclick = () => updateQuantity(index, 1);
    
    qtyControls.appendChild(minusBtn);
    qtyControls.appendChild(qtySpan);
    qtyControls.appendChild(plusBtn);
    
    rowDiv.appendChild(img);
    rowDiv.appendChild(detailsDiv);
    rowDiv.appendChild(qtyControls);
    
    itemsContainer.appendChild(rowDiv);
  });
}

function initFormListener() {
  const form = document.getElementById('rf-whatsapp-checkout-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    if (cart.length === 0) {
      alert('Tu carrito está vacío. Agrega al menos un producto.');
      return;
    }

    const nombre = document.getElementById('rf_nombre').value.trim();
    const cedula = document.getElementById('rf_cedula').value.trim();
    const telefono = document.getElementById('rf_telefono').value.trim();
    const ubicacion = document.getElementById('rf_ubicacion').value;
    const metodoPago = document.getElementById('rf_metodo_pago').value;
    const ciudadInput = document.getElementById('rf_ciudad');
    const direccionInput = document.getElementById('rf_direccion');

    const isCardenas = ubicacion === 'Municipio Cárdenas';
    const isOtroMunicipio = ubicacion === 'Otro municipio';
    const isOtroEstado = ubicacion === 'Otro estado';

    const ciudad = isCardenas
      ? 'Municipio Cárdenas, San Cristóbal, Táchira'
      : (ciudadInput ? ciudadInput.value.trim() : '');

    const direccion = isCardenas
      ? 'Delivery Gratis — Municipio Cárdenas'
      : (direccionInput ? direccionInput.value.trim() : '');

    if (!isCardenas && (!ciudad || !direccion)) {
      alert('Por favor completa la ciudad y la dirección o agencia para continuar.');
      return;
    }

    const numWhatsapp = '584145122975';
    const { total } = getCartTotals();

    let msg = `🛒 *NUEVO PEDIDO DE COMPRA - RINCÓN FIT*\n`;
    msg += `-----------------------------------\n`;
    msg += `👤 *Cliente:* ${nombre}\n`;
    msg += `🆔 *Cédula/RIF:* ${cedula}\n`;
    msg += `📱 *Teléfono:* ${telefono}\n`;
    msg += `📍 *Ubicación:* ${ciudad}\n`;
    msg += `🏠 *Envío:* ${direccion}\n`;

    if (isCardenas) {
      msg += `🚚 *Tipo de envío:* Delivery gratuito por vivir en el Municipio Cárdenas.\n`;
    } else if (isOtroMunicipio) {
      msg += `🚚 *Tipo de envío:* Otro municipio. Necesito confirmar la ubicación exacta para cotizar el costo final por WhatsApp.\n`;
    } else if (isOtroEstado) {
      msg += `🚚 *Tipo de envío:* Otro estado. Debemos coordinar la agencia de envío o retiro correspondiente.\n`;
    }

    msg += `💳 *Método de Pago:* ${metodoPago}\n`;
    msg += `-----------------------------------\n`;
    msg += `📦 *DETALLE DEL PEDIDO:*\n`;

    cart.forEach(item => {
      const lineTotal = (item.price * item.quantity).toFixed(2);
      msg += `• ${item.name} x${item.quantity} - $${lineTotal}\n`;
    });

    msg += `-----------------------------------\n`;
    msg += `💰 *TOTAL A PAGAR:* $${total.toFixed(2)}\n\n`;
    msg += `¡Hola! Quisiera confirmar los datos para realizar mi pago por *${metodoPago}*.`;

    cart = [];
    updateCartUI();

    const modalOverlay = document.getElementById('rf-cart-modal');
    if (modalOverlay) {
      modalOverlay.classList.remove('active');
    }

    const urlWa = `https://api.whatsapp.com/send?phone=${numWhatsapp}&text=${encodeURIComponent(msg)}`;
    window.open(urlWa, '_blank');
  });
}

// ==========================================================================
// SPLASH SCREEN (LOGO ANIMADO AL ENTRAR)
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
  const splash = document.getElementById('rf-splash');
  if (!splash) return;

  document.body.classList.add('rf-splash-active');

  const hideSplash = () => {
    splash.classList.add('rf-splash-out');
    document.body.classList.remove('rf-splash-active');
    setTimeout(() => splash.remove(), 800);
  };

  // El logo se muestra 3 segundos; luego se desvanece y la página sigue normal
  setTimeout(hideSplash, 3000);
});

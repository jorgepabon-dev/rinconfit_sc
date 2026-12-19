# CORRECCIONES DE SEGURIDAD - RINCÓN FIT

## 1. AGREGAR HEADERS DE SEGURIDAD EN vercel.json

Reemplaza el contenido actual de `vercel.json` con:

```json
{
  "version": 2,
  "name": "rincon-fit-landing",
  "cleanUrls": true,
  "trailingSlash": false,
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "public, max-age=0, must-revalidate"
        },
        {
          "key": "X-Content-Type-Options",
          "value": "nosniff"
        },
        {
          "key": "X-Frame-Options",
          "value": "SAMEORIGIN"
        },
        {
          "key": "X-XSS-Protection",
          "value": "1; mode=block"
        },
        {
          "key": "Referrer-Policy",
          "value": "strict-origin-when-cross-origin"
        },
        {
          "key": "Content-Security-Policy",
          "value": "default-src 'self'; script-src 'self' 'unsafe-inline' https://fonts.googleapis.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self';"
        }
      ]
    }
  ]
}
```

---

## 2. REEMPLAZAR innerHTML POR MÉTODOS SEGUROS EN app.js

### Cambiar la función `updateCartUI()` (líneas 168-217)

**ANTES:**
```javascript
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
    totalPriceElem.textContent = `$${total.toFixed(2)}`;
  }

  // Renderizar items
  if (!itemsContainer) return;

  if (cart.length === 0) {
    itemsContainer.innerHTML = `
      <div style="text-align:center; padding: 30px 10px; color: #777;">
        <span class="material-symbols-outlined" style="font-size:48px; color:#ccc;">shopping_cart</span>
        <p style="margin-top:10px; font-weight:600;">Tu carrito está vacío</p>
        <p style="font-size:12px;">Agrega tus productos favoritos desde el catálogo.</p>
      </div>
    `;
    return;
  }

  let html = '';
  cart.forEach((item, index) => {
    const itemTotal = (item.price * item.quantity).toFixed(2);
    html += `
      <div class="rf-cart-item-row">
        <img src="${item.imgUrl}" alt="${item.name}" class="rf-cart-item-img">
        <div class="rf-cart-item-details">
          <div class="rf-cart-item-name">${item.name}</div>
          <div class="rf-cart-item-price">$${itemTotal}</div>
        </div>
        <div class="rf-cart-qty-controls">
          <button type="button" class="rf-qty-btn" onclick="updateQuantity(${index}, -1)">-</button>
          <span style="font-weight:bold; font-size:13px;">${item.quantity}</span>
          <button type="button" class="rf-qty-btn" onclick="updateQuantity(${index}, 1)">+</button>
        </div>
      </div>
    `;
  });

  itemsContainer.innerHTML = html;
}
```

**DESPUÉS:**
```javascript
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
    totalPriceElem.textContent = `$${total.toFixed(2)}`;
  }

  // Renderizar items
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
    priceDiv.textContent = `$${itemTotal}`;
    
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
```

---

## 3. AGREGAR VALIDACIÓN DE ENTRADA EN app.js

### Agregar estas funciones antes de `initFormListener()`:

```javascript
// Validar formato de cédula venezolana
function validarCedula(cedula) {
  const regex = /^[VJE]-?\d{7,8}$/;
  return regex.test(cedula.trim());
}

// Validar teléfono venezolano
function validarTelefono(telefono) {
  const regex = /^04(12|14|24|26)-?\d{7}$/;
  return regex.test(telefono.replace(/\s/g, ''));
}

// Validar longitud máxima de campos
function validarLongitud(texto, maxLength = 100) {
  return texto.length <= maxLength;
}
```

### Modificar la función `initFormListener()` para usar las validaciones:

```javascript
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

    // Validaciones de seguridad
    if (!validarLongitud(nombre, 100)) {
      alert('El nombre es demasiado largo.');
      return;
    }

    if (!validarCedula(cedula)) {
      alert('Por favor ingresa una cédula venezolana válida (Ej: V-12345678).');
      return;
    }

    if (!validarTelefono(telefono)) {
      alert('Por favor ingresa un teléfono venezolano válido (Ej: 0414-1234567).');
      return;
    }

    // ... resto del código existente
  });
}
```

---

## 4. AGREGAR RATE LIMITING EN app.js

### Agregar esta variable global al inicio del archivo:

```javascript
let lastSubmitTime = 0;
const SUBMIT_COOLDOWN = 30000; // 30 segundos
```

### Modificar el `form.addEventListener('submit', ...)` para incluir el rate limiting:

```javascript
form.addEventListener('submit', (e) => {
  e.preventDefault();

  // Rate limiting
  const now = Date.now();
  if (now - lastSubmitTime < SUBMIT_COOLDOWN) {
    const remaining = Math.ceil((SUBMIT_COOLDOWN - (now - lastSubmitTime)) / 1000);
    alert(`Por favor espera ${remaining} segundos antes de enviar otro pedido.`);
    return;
  }

  // ... resto del código
});
```

---

## 5. MEJORAR ENLACES EXTERNOS EN index.html

### Agregar `crossorigin="anonymous"` a los enlaces de Google Fonts:

**ANTES:**
```html
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans..." rel="stylesheet">
```

**DESPUÉS:**
```html
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans..." 
      rel="stylesheet"
      crossorigin="anonymous">
```

---

## PASOS PARA APLICAR LAS CORRECCIONES

1. **Haz una copia de seguridad:**
   ```bash
   cp -r rinconfit_sc rinconfit_sc_backup
   ```

2. **Aplica las correcciones:**
   - Edita `vercel.json` con los nuevos headers
   - Edita `app.js` con las funciones seguras
   - Edita `index.html` si es necesario

3. **Prueba localmente:**
   ```bash
   cd rinconfit_sc
   python3 -m http.server 8000
   # Abre http://localhost:8000 en tu navegador
   ```

4. **Verifica que todo funciona:**
   - Agrega productos al carrito
   - Completa el formulario
   - Envía el pedido a WhatsApp
   - Verifica que no hay errores en la consola

5. **Despliega los cambios:**
   ```bash
   git add .
   git commit -m "feat: agregar correcciones de seguridad"
   git push origin main
   ```

---

**Tiempo estimado:** 2-3 horas  
**Riesgo:** Bajo (las correcciones no afectan la funcionalidad)

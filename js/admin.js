/**
 * Rincón Fit - Panel de Administración
 * Gestión de productos y stock
 */

// Credenciales de administrador (en producción, usar autenticación del servidor)
const ADMIN_CREDENTIALS = {
  username: 'admin',
  password: 'rinconfit2026'
};

// Clave para localStorage
const STORAGE_KEY = 'rinconfit_products';
const SESSION_KEY = 'rinconfit_admin_session';

// Productos por defecto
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

// Estado de la aplicación
let products = [];
let isLoggedIn = false;

// ==========================================================================
// INICIALIZACIÓN
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
  initAdmin();
});

function initAdmin() {
  // Verificar sesión existente
  checkSession();
  
  // Event listeners
  document.getElementById('login-form').addEventListener('submit', handleLogin);
  document.getElementById('btn-logout').addEventListener('click', handleLogout);
  document.getElementById('btn-view-site').addEventListener('click', () => {
    window.open('index.html', '_blank');
  });
  
  document.getElementById('btn-add-product').addEventListener('click', () => openProductModal());
  document.getElementById('btn-reset-data').addEventListener('click', handleResetData);
  document.getElementById('btn-export-data').addEventListener('click', handleExportData);
  
  document.getElementById('btn-close-modal').addEventListener('click', closeModal);
  document.getElementById('btn-cancel-modal').addEventListener('click', closeModal);
  document.getElementById('product-form').addEventListener('submit', handleSaveProduct);
  
  document.getElementById('search-product').addEventListener('input', filterProducts);
  document.getElementById('filter-status').addEventListener('change', filterProducts);
  
  // Cerrar modal al hacer clic fuera
  document.getElementById('product-modal').addEventListener('click', (e) => {
    if (e.target.id === 'product-modal') {
      closeModal();
    }
  });
}

// ==========================================================================
// AUTENTICACIÓN
// ==========================================================================

function checkSession() {
  const session = sessionStorage.getItem(SESSION_KEY);
  if (session === 'active') {
    isLoggedIn = true;
    showAdminPanel();
  } else {
    showLoginScreen();
  }
}

function handleLogin(e) {
  e.preventDefault();
  
  const username = document.getElementById('admin-user').value;
  const password = document.getElementById('admin-pass').value;
  
  if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
    isLoggedIn = true;
    sessionStorage.setItem(SESSION_KEY, 'active');
    showAdminPanel();
  } else {
    document.getElementById('login-error').style.display = 'flex';
    setTimeout(() => {
      document.getElementById('login-error').style.display = 'none';
    }, 3000);
  }
}

function handleLogout() {
  isLoggedIn = false;
  sessionStorage.removeItem(SESSION_KEY);
  showLoginScreen();
}

function showLoginScreen() {
  document.getElementById('login-screen').style.display = 'flex';
  document.getElementById('admin-panel').style.display = 'none';
}

function showAdminPanel() {
  document.getElementById('login-screen').style.display = 'none';
  document.getElementById('admin-panel').style.display = 'block';
  loadProducts();
  updateStats();
  renderProductsTable();
}

// ==========================================================================
// GESTIÓN DE PRODUCTOS
// ==========================================================================

function normalizeProductImage(imgPath) {
  if (!imgPath) return '';
  if (imgPath.startsWith('img/') || imgPath.startsWith('http') || imgPath.startsWith('data:') || imgPath.startsWith('/')) {
    return imgPath;
  }
  return `img/productos/${imgPath}`;
}

function loadProducts() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    products = JSON.parse(stored).map(p => ({ ...p, image: normalizeProductImage(p.image) }));
  } else {
    products = [...DEFAULT_PRODUCTS];
    saveProducts();
  }
}

function saveProducts() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
}

function updateStats() {
  const total = products.length;
  const available = products.filter(p => p.available && p.stock > 0).length;
  const soldout = products.filter(p => !p.available || p.stock === 0).length;
  const featured = products.filter(p => p.featured).length;
  
  document.getElementById('stat-total').textContent = total;
  document.getElementById('stat-available').textContent = available;
  document.getElementById('stat-soldout').textContent = soldout;
  document.getElementById('stat-featured').textContent = featured;
}

function renderProductsTable(filteredProducts = null) {
  const tbody = document.getElementById('products-table-body');
  const productsToRender = filteredProducts || products;
  
  // Limpiar tabla
  tbody.innerHTML = '';
  
  if (productsToRender.length === 0) {
    const row = document.createElement('tr');
    const cell = document.createElement('td');
    cell.colSpan = 7;
    cell.style.textAlign = 'center';
    cell.style.padding = '40px';
    cell.style.color = '#999';
    cell.textContent = 'No hay productos para mostrar';
    row.appendChild(cell);
    tbody.appendChild(row);
    return;
  }
  
  productsToRender.forEach(product => {
    const row = document.createElement('tr');
    
    // Imagen
    const imgCell = document.createElement('td');
    const img = document.createElement('img');
    img.src = product.image;
    img.alt = product.name;
    img.className = 'product-img-thumb';
    img.onerror = () => {
      img.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60"><rect width="60" height="60" fill="%23f0f0f0"/><text x="30" y="35" text-anchor="middle" fill="%23999" font-size="10">Sin imagen</text></svg>';
    };
    imgCell.appendChild(img);
    row.appendChild(imgCell);
    
    // Nombre
    const nameCell = document.createElement('td');
    nameCell.textContent = product.name;
    nameCell.style.fontWeight = '600';
    row.appendChild(nameCell);
    
    // Precio
    const priceCell = document.createElement('td');
    priceCell.textContent = `${product.price.toFixed(2)}`;
    priceCell.style.fontWeight = '700';
    priceCell.style.color = 'var(--primary)';
    row.appendChild(priceCell);
    
    // Stock
    const stockCell = document.createElement('td');
    const stockBadge = document.createElement('span');
    stockBadge.className = 'stock-badge';
    
    if (product.stock === 0) {
      stockBadge.className += ' stock-low';
      stockBadge.textContent = 'Agotado';
    } else if (product.stock <= 5) {
      stockBadge.className += ' stock-low';
      stockBadge.textContent = `${product.stock} uds`;
    } else if (product.stock <= 10) {
      stockBadge.className += ' stock-medium';
      stockBadge.textContent = `${product.stock} uds`;
    } else {
      stockBadge.className += ' stock-high';
      stockBadge.textContent = `${product.stock} uds`;
    }
    
    stockCell.appendChild(stockBadge);
    row.appendChild(stockCell);
    
    // Estado
    const statusCell = document.createElement('td');
    const statusBadge = document.createElement('span');
    statusBadge.className = 'status-badge';
    
    if (product.available && product.stock > 0) {
      statusBadge.className += ' status-available';
      statusBadge.textContent = 'Disponible';
    } else {
      statusBadge.className += ' status-soldout';
      statusBadge.textContent = 'Agotado';
    }
    
    statusCell.appendChild(statusBadge);
    row.appendChild(statusCell);
    
    // Destacado
    const featuredCell = document.createElement('td');
    if (product.featured) {
      const star = document.createElement('span');
      star.className = 'material-symbols-outlined featured-star';
      star.textContent = 'star';
      featuredCell.appendChild(star);
    }
    row.appendChild(featuredCell);
    
    // Acciones
    const actionsCell = document.createElement('td');
    const actionsDiv = document.createElement('div');
    actionsDiv.className = 'table-actions';
    
    const editBtn = document.createElement('button');
    editBtn.className = 'btn-table-action btn-edit';
    editBtn.title = 'Editar';
    editBtn.onclick = () => openProductModal(product.id);
    const editIcon = document.createElement('span');
    editIcon.className = 'material-symbols-outlined';
    editIcon.textContent = 'edit';
    editBtn.appendChild(editIcon);
    
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'btn-table-action btn-delete';
    deleteBtn.title = 'Eliminar';
    deleteBtn.onclick = () => handleDeleteProduct(product.id);
    const deleteIcon = document.createElement('span');
    deleteIcon.className = 'material-symbols-outlined';
    deleteIcon.textContent = 'delete';
    deleteBtn.appendChild(deleteIcon);
    
    actionsDiv.appendChild(editBtn);
    actionsDiv.appendChild(deleteBtn);
    actionsCell.appendChild(actionsDiv);
    row.appendChild(actionsCell);
    
    tbody.appendChild(row);
  });
}

// ==========================================================================
// MODAL DE PRODUCTO
// ==========================================================================

function openProductModal(productId = null) {
  const modal = document.getElementById('product-modal');
  const form = document.getElementById('product-form');
  const title = document.getElementById('modal-title');
  
  form.reset();
  
  if (productId) {
    // Editar producto existente
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    title.textContent = 'Editar Producto';
    document.getElementById('product-id').value = product.id;
    document.getElementById('product-name').value = product.name;
    document.getElementById('product-price').value = product.price;
    document.getElementById('product-image').value = product.image;
    document.getElementById('product-description').value = product.description;
    document.getElementById('product-stock').value = product.stock;
    document.getElementById('product-badge').value = product.badge || '';
    document.getElementById('product-available').checked = product.available;
    document.getElementById('product-featured').checked = product.featured;
  } else {
    // Nuevo producto
    title.textContent = 'Agregar Producto';
    document.getElementById('product-id').value = '';
    document.getElementById('product-available').checked = true;
    document.getElementById('product-featured').checked = false;
  }
  
  modal.classList.add('active');
}

function closeModal() {
  const modal = document.getElementById('product-modal');
  modal.classList.remove('active');
}

function handleSaveProduct(e) {
  e.preventDefault();
  
  const id = document.getElementById('product-id').value;
  const name = document.getElementById('product-name').value.trim();
  const price = parseFloat(document.getElementById('product-price').value);
  const image = document.getElementById('product-image').value.trim();
  const description = document.getElementById('product-description').value.trim();
  const stock = parseInt(document.getElementById('product-stock').value) || 0;
  const badge = document.getElementById('product-badge').value.trim();
  const available = document.getElementById('product-available').checked;
  const featured = document.getElementById('product-featured').checked;
  
  // Validaciones
  if (!name || !price || !image) {
    alert('Por favor completa los campos obligatorios');
    return;
  }
  
  if (price < 0) {
    alert('El precio debe ser mayor o igual a 0');
    return;
  }
  
  if (stock < 0) {
    alert('El stock no puede ser negativo');
    return;
  }
  
  if (id) {
    // Editar existente
    const product = products.find(p => p.id === parseInt(id));
    if (product) {
      product.name = name;
      product.price = price;
      product.image = image;
      product.description = description;
      product.stock = stock;
      product.badge = badge;
      product.available = available;
      product.featured = featured;
    }
  } else {
    // Agregar nuevo
    const newId = Math.max(...products.map(p => p.id), 0) + 1;
    products.push({
      id: newId,
      name,
      price,
      image,
      description,
      stock,
      badge,
      available,
      featured
    });
  }
  
  saveProducts();
  updateStats();
  renderProductsTable();
  closeModal();
  
  alert(id ? 'Producto actualizado correctamente' : 'Producto agregado correctamente');
}

function handleDeleteProduct(productId) {
  if (!confirm('¿Estás seguro de que quieres eliminar este producto?')) {
    return;
  }
  
  products = products.filter(p => p.id !== productId);
  saveProducts();
  updateStats();
  renderProductsTable();
  
  alert('Producto eliminado correctamente');
}

// ==========================================================================
// FILTROS Y BÚSQUEDA
// ==========================================================================

function filterProducts() {
  const searchTerm = document.getElementById('search-product').value.toLowerCase();
  const statusFilter = document.getElementById('filter-status').value;
  
  let filtered = products;
  
  // Filtrar por búsqueda
  if (searchTerm) {
    filtered = filtered.filter(p => 
      p.name.toLowerCase().includes(searchTerm) ||
      p.description.toLowerCase().includes(searchTerm)
    );
  }
  
  // Filtrar por estado
  if (statusFilter === 'available') {
    filtered = filtered.filter(p => p.available && p.stock > 0);
  } else if (statusFilter === 'soldout') {
    filtered = filtered.filter(p => !p.available || p.stock === 0);
  } else if (statusFilter === 'featured') {
    filtered = filtered.filter(p => p.featured);
  }
  
  renderProductsTable(filtered);
}

// ==========================================================================
// ACCIONES ADICIONALES
// ==========================================================================

function handleResetData() {
  if (!confirm('¿Estás seguro de que quieres restablecer los datos? Se perderán todos los cambios.')) {
    return;
  }
  
  products = [...DEFAULT_PRODUCTS];
  saveProducts();
  updateStats();
  renderProductsTable();
  
  alert('Datos restablecidos correctamente');
}

function handleExportData() {
  const dataStr = JSON.stringify(products, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(dataBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `rinconfit_products_${new Date().toISOString().split('T')[0]}.json`;
  link.click();
  URL.revokeObjectURL(url);
  
  alert('Datos exportados correctamente');
}


// ==========================================================================
// LIMPIEZA DE DATOS (para problemas en iOS/Safari)
// ==========================================================================

function clearAdminData() {
  if (confirm('¿Estás seguro de que quieres limpiar los datos?\n\nEsto eliminará:\n- Sesión de administrador\n- Caché del navegador\n\nLos productos NO se perderán.')) {
    try {
      // Limpiar sessionStorage (sesión de login)
      sessionStorage.removeItem('rinconfit_admin_session');
      
      // Limpiar caché del navegador
      if ('caches' in window) {
        caches.keys().then(names => {
          names.forEach(name => caches.delete(name));
        });
      }
      
      // Mostrar mensaje
      alert('✅ Datos limpiados correctamente.\n\nPor favor, intenta iniciar sesión nuevamente.');
      
      // Recargar la página
      window.location.reload();
    } catch (error) {
      alert('❌ Error al limpiar datos: ' + error.message);
    }
  }
}

// Exponer la función globalmente
window.clearAdminData = clearAdminData;


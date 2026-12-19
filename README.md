# Rincón Fit - Tienda de Suplementos Deportivos

## 🚀 Características

### 🔒 Seguridad
- ✅ Headers de seguridad (CSP, X-Frame-Options, etc.)
- ✅ Validaciones de entrada
- ✅ Protección XSS
- ✅ Rate limiting en checkout

### 👨‍💼 Panel de Administración
- ✅ Gestión completa de productos
- ✅ Control de stock
- ✅ Marcar productos como agotados
- ✅ Estadísticas en tiempo real
- ✅ Exportar/importar datos

### 🛒 Tienda
- ✅ Catálogo dinámico de productos
- ✅ Carrito de compras
- ✅ Checkout vía WhatsApp
- ✅ Validación de datos venezolanos

## 📁 Estructura del Proyecto

```
rinconfit_sc/
├── index.html          # Página principal (tienda)
├── admin.html          # Panel de administración
├── app.js              # Lógica de la tienda
├── admin.js            # Lógica del panel admin
├── styles.css          # Estilos de la tienda
├── admin.css           # Estilos del panel admin
├── vercel.json         # Configuración de Vercel
└── *.webp, *.png       # Imágenes de productos
```

## 🚀 Despliegue

### En Vercel

1. Conectar el repositorio de GitHub
2. Vercel detectará automáticamente la configuración
3. Los headers de seguridad se aplicarán automáticamente

### Acceso al Panel de Administración

1. Ir a: `https://tu-dominio.com/admin.html`
2. Credenciales por defecto:
   - Usuario: `admin`
   - Contraseña: `rinconfit2026`

⚠️ **Importante**: Cambiar las credenciales en producción

## 📝 Comandos Útiles

```bash
# Iniciar servidor local
python3 -m http.server 8000

# Hacer commit de cambios
git add .
git commit -m "描述 del cambio"
git push origin main
```

## 🔧 Configuración

### Cambiar Contraseña de Admin

Editar `admin.js` línea 8:

```javascript
const ADMIN_CREDENTIALS = {
  username: 'admin',
  password: 'TU_NUEVA_CONTRASEÑA'
};
```

### Agregar Productos

1. Ir al panel de administración
2. Click en "Agregar Producto"
3. Llenar los campos
4. Los productos se guardan en localStorage

## 📊 Estadísticas

- **Archivos HTML**: 2
- **Archivos JS**: 2
- **Archivos CSS**: 2
- **Líneas de código**: ~1,500
- **Tamaño total**: ~50 KB (sin imágenes)

## 🛡️ Seguridad

### Headers Implementados

- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: SAMEORIGIN`
- `X-XSS-Protection: 1; mode=block`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Content-Security-Policy`

### Validaciones

- ✅ Cédula venezolana (V-12345678)
- ✅ Teléfono venezolano (0414-1234567)
- ✅ Longitud máxima de campos
- ✅ Rate limiting (30s entre envíos)

## 📞 Soporte

Para soporte técnico o consultas:
- WhatsApp: +58 414-5122975
- Instagram: @rinconfit_sc

## 📄 Licencia

© 2026 Rincón Fit. Todos los derechos reservados.

---

**Desarrollado con ❤️ para la comunidad fitness de Venezuela**

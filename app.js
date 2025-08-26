// static/app.js
const API_BASE = ''; // mismo origen del backend Flask

const state = {
  productos: [],
  filtroCat: 'all',
  query: '',
  carrito: JSON.parse(localStorage.getItem('carrito') || '[]')
};

const grid = document.getElementById('gridProductos');
const badge = document.getElementById('badgeCarrito');
const drawer = document.getElementById('drawer');
const itemsCarrito = document.getElementById('itemsCarrito');
const totalCarrito = document.getElementById('totalCarrito');

function actualizarBadge() {
  const total = state.carrito.reduce((acc, it) => acc + it.cantidad, 0);
  badge.textContent = total;
  localStorage.setItem('carrito', JSON.stringify(state.carrito));
}

function iconFor(nombre) {
  const n = nombre.toLowerCase();
  if (n.includes('vela')) return '🕯️';
  if (n.includes('jabón') || n.includes('jabon')) return '🧼';
  if (n.includes('caja')) return '🎁';
  return '🛍️';
}

function renderProductos() {
  const q = state.query.trim().toLowerCase();
  grid.innerHTML = '';
  let list = state.productos.slice();
  if (state.filtroCat !== 'all') {
    list = list.filter(p => String(p.idCategoria) === String(state.filtroCat));
  }
  if (q) {
    list = list.filter(p => p.nombre.toLowerCase().includes(q) || (p.descripcion||'').toLowerCase().includes(q));
  }
  list.forEach(p => {
    const card = document.createElement('article');
    card.className = 'card';
    card.innerHTML = `
      <div class="thumb">${iconFor(p.nombre)}</div>
      <div class="body">
        <h4>${p.nombre}</h4>
        <p>${p.descripcion || ''}</p>
        <div class="controls">
          <span class="price">S/ ${Number(p.precio).toFixed(2)}</span>
          <div class="qty">
            <button class="decr">-</button>
            <output>1</output>
            <button class="incr">+</button>
          </div>
          <button class="btn add">Agregar</button>
        </div>
      </div>
    `;
    const out = card.querySelector('output');
    let cantidad = 1;
    card.querySelector('.decr').onclick = () => { cantidad = Math.max(1, cantidad-1); out.textContent = cantidad; };
    card.querySelector('.incr').onclick = () => { cantidad = cantidad+1; out.textContent = cantidad; };
    card.querySelector('.add').onclick = () => agregarAlCarrito(p, cantidad);
    grid.appendChild(card);
  });
}

function agregarAlCarrito(prod, cant) {
  const idx = state.carrito.findIndex(i => i.idProducto === prod.idProducto);
  if (idx >= 0) state.carrito[idx].cantidad += cant;
  else state.carrito.push({ idProducto: prod.idProducto, nombre: prod.nombre, precio: Number(prod.precio), cantidad: cant });
  actualizarBadge();
  abrirCarrito();
  renderCarrito();
}

function eliminarDelCarrito(idProducto) {
  state.carrito = state.carrito.filter(i => i.idProducto !== idProducto);
  actualizarBadge();
  renderCarrito();
}

function renderCarrito() {
  itemsCarrito.innerHTML = '';
  let total = 0;
  state.carrito.forEach(it => {
    const subtotal = it.precio * it.cantidad;
    total += subtotal;
    const row = document.createElement('div');
    row.className = 'cart-item';
    row.innerHTML = `
      <div class="thumb">${iconFor(it.nombre)}</div>
      <div class="meta">
        <strong>${it.nombre}</strong>
        <small>Cant: ${it.cantidad} × S/ ${it.precio.toFixed(2)}</small>
      </div>
      <button class="remove" title="Quitar">🗑️</button>
    `;
    row.querySelector('.remove').onclick = () => eliminarDelCarrito(it.idProducto);
    itemsCarrito.appendChild(row);
  });
  totalCarrito.textContent = total.toFixed(2);
}

function abrirCarrito(){ drawer.classList.remove('hidden'); }
function cerrarCarrito(){ drawer.classList.add('hidden'); }

document.getElementById('btnCarrito').onclick = abrirCarrito;
document.getElementById('cerrarDrawer').onclick = cerrarCarrito;

document.getElementById('buscador').addEventListener('input', (e) => {
  state.query = e.target.value;
  renderProductos();
});

document.getElementById('listaCategorias').addEventListener('click', (e) => {
  if (e.target.tagName === 'LI') {
    document.querySelectorAll('#listaCategorias li').forEach(li => li.classList.remove('active'));
    e.target.classList.add('active');
    state.filtroCat = e.target.getAttribute('data-cat');
    renderProductos();
  }
});

document.getElementById('formCheckout').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (state.carrito.length === 0) {
    alert('Tu carrito está vacío');
    return;
  }
  const payload = {
    cliente: {
      nombre: document.getElementById('nombre').value,
      apellido: document.getElementById('apellido').value,
      email: document.getElementById('email').value,
      telefono: document.getElementById('telefono').value,
      direccion: document.getElementById('direccion').value,
    },
    carrito: state.carrito.map(i => ({ idProducto: i.idProducto, cantidad: i.cantidad })),
    metodoPago: document.getElementById('metodoPago').value,
    direccionEnvio: document.getElementById('direccion').value
  };
  try {
    const res = await fetch(API_BASE + '/pedido', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Error al crear el pedido');
    alert('Pedido confirmado. ID: ' + data.idPedido + ' — Total S/ ' + Number(data.total).toFixed(2));
    state.carrito = [];
    actualizarBadge();
    renderCarrito();
    cerrarCarrito();
  } catch (err) {
    alert(err.message);
  }
});

async function cargarProductos() {
  try {
    const res = await fetch(API_BASE + '/productos');
    const data = await res.json();
    state.productos = data;
    renderProductos();
  } catch (e) {
    console.error(e);
    grid.innerHTML = '<p>Error cargando productos. Asegúrate que el backend esté corriendo.</p>';
  }
}

cargarProductos();
actualizarBadge();
renderCarrito();

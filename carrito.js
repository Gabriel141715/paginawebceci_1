const productos = [
  { nombre: "Jabón de Lavanda", precio: 80 },
  { nombre: "Vela de Flores", precio: 120 },
  { nombre: "Jabón de Miel", precio: 90 }
];

let carrito = [];

document.querySelectorAll('.card .btn-grad').forEach((btn, i) => {
  btn.addEventListener('click', () => {
    carrito.push(productos[i]);
    actualizarCarrito();
  });
});

function actualizarCarrito() {
  const lista = document.getElementById('carrito-lista');
  lista.innerHTML = '';
  carrito.forEach((prod, idx) => {
    const li = document.createElement('li');
    li.textContent = `${prod.nombre} - S/. ${prod.precio}`;
    lista.appendChild(li);
  });
  const total = carrito.reduce((sum, prod) => sum + prod.precio, 0);
  document.getElementById('carrito-total').textContent = `Total: S/. ${total}`;
}

document.getElementById('vaciar-carrito').addEventListener('click', () => {
  carrito = [];
  actualizarCarrito();
});
document.addEventListener('DOMContentLoaded', () => {
    actualizarWidgetCarrito();
});

async function actualizarWidgetCarrito() {
    const cartId = localStorage.getItem('cartId');
    const cartWidget = document.getElementById('cart-widget');
    const cartCounter = document.getElementById('cart-counter');
    const cartLink = document.getElementById('cart-link');
    if (!cartId) {
        cartWidget.style.display = 'none'; 
        return;
    }
    try {
        cartWidget.style.display = 'block';
        cartLink.href = `/api/carts/${cartId}/view`;
        const response = await fetch(`/api/carts/${cartId}`);
        const data = await response.json();
        if (data.status === 'success' || data.payload) {
            const products = data.payload|| [];
            const totalItems = products.reduce((acc, item) => acc + item.quantity, 0);
            cartCounter.innerText = totalItems;
        }
    } catch (error) {
        console.error("Error al actualizar widget:", error);
    }
}
async function agregarAlCarrito(idProducto) {
    let cartId = localStorage.getItem('cartId');
    try {
        if (!cartId) {
            const response = await fetch('/api/carts', { 
                method: 'POST',
                headers: { 'Content-Type': 'application/json' }
            });
            const data = await response.json();
            cartId = data.payload._id;
            localStorage.setItem('cartId', cartId);
        }

        const addResponse = await fetch(`/api/carts/${cartId}/product/${idProducto}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        });

        if (addResponse.ok) {
            alert("Producto agregado");
            actualizarWidgetCarrito(); 
        } else {
            alert("Error al agregar");
        }

    } catch (error) {
        alert(error.message);
    }
}

async function finalizarCompra() {
    const cartID = localStorage.getItem("cartId")
    try {
        if (!confirm("¿Deseas confirmar la compra y vaciar el carrito?")) return;
        const response = await fetch(`/api/carts/${cartID}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        if (response.ok) {
            alert("¡Compra realizada con éxito!");
            window.location.href= "/home"; 
        } else {
            alert("Error al procesar la compra");
        }
    } catch (error) {
        console.error(error);
        alert("Hubo un error de conexión");
    }
}
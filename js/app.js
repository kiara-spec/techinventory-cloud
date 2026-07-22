/* ===================================================
   TechInventory Cloud
   app.js
   Autor: Kiara Rondo
=================================================== */

// ===================================================
// URL DE API GATEWAY
// (Cambiar por la URL real cuando se despliegue)
// ===================================================

const API_URL = "https://qdoft4x2l6.execute-api.us-east-2.amazonaws.com/prod/productos";

// ===================================================
// ELEMENTOS DEL DOM
// ===================================================

const productoForm = document.getElementById("productoForm");
const tablaProductos = document.getElementById("tablaProductos");
const mensaje = document.getElementById("mensaje");

const editarForm = document.getElementById("editarForm");

const editarId = document.getElementById("editarId");
const editarNombre = document.getElementById("editarNombre");
const editarPrecio = document.getElementById("editarPrecio");
const editarStock = document.getElementById("editarStock");

// Variables ocultas para conservar los datos que el modal no muestra
let editarCategoria = "";
let editarMarca = "";
let editarDescripcion = "";

const btnGuardarCambios = document.getElementById("btnGuardarCambios");

let modalEditar = new bootstrap.Modal(
    document.getElementById("modalEditar")
);

// ===================================================
// INICIO
// ===================================================

document.addEventListener("DOMContentLoaded", () => {

    listarProductos();

});

// ===================================================
// REGISTRAR PRODUCTO
// ===================================================

productoForm.addEventListener("submit", async (e) => {

    e.preventDefault();

    const producto = {

        nombre: document.getElementById("nombre").value.trim(),

        categoria: document.getElementById("categoria").value,

        marca: document.getElementById("marca").value.trim(),

        precio: Number(document.getElementById("precio").value),

        stock: Number(document.getElementById("stock").value),

        descripcion: document.getElementById("descripcion").value.trim()

    };

    if (!validarFormulario(producto)) {

        return;

    }

    try {

        const respuesta = await fetch(API_URL, {

            method: "POST",

            headers: {

                "Content-Type": "application/json"

            },

            body: JSON.stringify(producto)

        });

        if (!respuesta.ok) {

            throw new Error("No se pudo registrar el producto.");

        }

        mostrarMensaje("Producto registrado correctamente.", "success");

        productoForm.reset();

        listarProductos();

    }

    catch (error) {

        mostrarMensaje(error.message, "danger");

    }

});

// ===================================================
// LISTAR PRODUCTOS
// ===================================================

async function listarProductos() {

    try {

        const respuesta = await fetch(API_URL);

        const productos = await respuesta.json();

        tablaProductos.innerHTML = "";

        productos.forEach(producto => {

            tablaProductos.innerHTML += `

            <tr>

                <td>${producto.nombre}</td>

                <td>${producto.categoria}</td>

                <td>${producto.marca}</td>

                <td>S/. ${producto.precio}</td>

                <td>${producto.stock}</td>

                <td>

                    <button

                        class="btn btn-warning btn-sm"

                        onclick="abrirModalEditar('${producto.idProducto}',
                        '${producto.nombre}',
                        ${producto.precio},
                        ${producto.stock},
                        '${producto.categoria}',
                        '${producto.marca}',
                        '${producto.descripcion}')">

                        <i class="bi bi-pencil-square"></i>

                    </button>

                    <button

                        class="btn btn-danger btn-sm"

                        onclick="eliminarProducto('${producto.idProducto}')">

                        <i class="bi bi-trash"></i>

                    </button>

                </td>

            </tr>

            `;

        });

    }

    catch {

        mostrarMensaje("No fue posible cargar el inventario.", "danger");

    }

}

// ===================================================
// ABRIR MODAL
// ===================================================

function abrirModalEditar(id, nombre, precio, stock, categoria, marca, descripcion){

    editarId.value = id;

    editarNombre.value = nombre;

    editarPrecio.value = precio;

    editarStock.value = stock;

    editarCategoria = categoria;

    editarMarca = marca;

    editarDescripcion = descripcion;

    modalEditar.show();

}

// ===================================================
// ACTUALIZAR
// ===================================================

btnGuardarCambios.addEventListener("click", async () => {

    const producto = {

        nombre: editarNombre.value,

        precio: Number(editarPrecio.value),

        stock: Number(editarStock.value),

        categoria: editarCategoria,

        marca: editarMarca,

        descripcion: editarDescripcion

    };

    try{

        const respuesta = await fetch(`${API_URL}/${editarId.value}`,{

            method:"PUT",

            headers:{

                "Content-Type":"application/json"

            },

            body:JSON.stringify(producto)

        });

        if(!respuesta.ok){

            throw new Error();

        }

        modalEditar.hide();

        listarProductos();

        mostrarMensaje("Producto actualizado correctamente.","success");

    }

    catch{

        mostrarMensaje("No fue posible actualizar.","danger");

    }

});

// ===================================================
// ELIMINAR
// ===================================================

async function eliminarProducto(id){

    const confirmar = confirm("¿Desea eliminar este producto?");

    if(!confirmar){

        return;

    }

    try{

        const respuesta = await fetch(`${API_URL}/${id}`,{

            method:"DELETE"

        });

        if(!respuesta.ok){

            throw new Error();

        }

        listarProductos();

        mostrarMensaje("Producto eliminado.","success");

    }

    catch{

        mostrarMensaje("No fue posible eliminar.","danger");

    }

}

// ===================================================
// VALIDACIONES
// ===================================================

function validarFormulario(producto){

    if(producto.nombre===""){

        mostrarMensaje("Ingrese el nombre.","warning");

        return false;

    }

    if(producto.categoria===""){

        mostrarMensaje("Seleccione una categoría.","warning");

        return false;

    }

    if(producto.marca===""){

        mostrarMensaje("Ingrese la marca.","warning");

        return false;

    }

    if(producto.precio<=0){

        mostrarMensaje("Precio inválido.","warning");

        return false;

    }

    if(producto.stock<0){

        mostrarMensaje("Stock inválido.","warning");

        return false;

    }

    return true;

}

// ===================================================
// MENSAJES
// ===================================================

function mostrarMensaje(texto,tipo){

    mensaje.innerHTML=`

    <div class="alert alert-${tipo} alert-dismissible fade show">

        ${texto}

        <button

            class="btn-close"

            data-bs-dismiss="alert">

        </button>

    </div>

    `;

    setTimeout(()=>{

        mensaje.innerHTML="";

    },3000);

}

// ===================================================
// BOTÓN ACTUALIZAR
// ===================================================

document.getElementById("btnActualizar")

.addEventListener("click",listarProductos);
const params = new URLSearchParams(window.location.search);
const categoryId = params.get("categoryId");

if (!categoryId) {
    Swal.fire({
        icon: "error",
        title: "Categoría no encontrada",
        text: "Debes seleccionar una categoría primero.",
    }).then(() => {
        window.location.href = "index.html";
    });
}

const formSitio = document.getElementById("form-sitio");
const inputNombre = document.getElementById("sitio-nombre");
const inputUsuario = document.getElementById("sitio-usuario");
const inputPassword = document.getElementById("sitio-password");
const inputUrl = document.getElementById("sitio-url");
const btnCancelar = document.getElementById("btn-cancelar");
const btnGenerarPassword = document.getElementById("btn-generar-pass")
const nombreCategoria = document.getElementById("nombre-categoria");

btnCancelar.addEventListener("click", () => {
  window.location.href = "index.html";
});

function generarPassword(longitud = 8) {
    const mayusculas = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const minusculas = "abcdefghijklmnopqrstuvwxyz";
    const numeros = "0123456789";
    const simbolos = "!@#$%&*?_-";
    const todos = mayusculas + minusculas + numeros + simbolos;

    let password = [
        mayusculas[Math.floor(Math.random()*mayusculas.length)],
        minusculas[Math.floor(Math.random() * minusculas.length)],
        numeros[Math.floor(Math.random() * numeros.length)],
        simbolos[Math.floor(Math.random() * simbolos.length)],
    ];
    for (let i = password.length; i < longitud; i++){
        password.push(todos[Math.floor(Math.random() * todos.length)])
    }

    return password.sort(() => Math.random() - 0.5).join("");
}

btnGenerarPassword.addEventListener("click", () => {
    inputPassword.value = generarPassword(8);
})
formSitio.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const nuevoSitio = {
        name: inputNombre.value.trim(),
        user: inputUsuario.value.trim(),
        password: inputPassword.value.trim(),
        url: inputUrl.value.trim(),
        categoryId: Number(categoryId) || categoryId,
    };

    try {
        await api.createSite(nuevoSitio);
        await Swal.fire({
            icon: "success",
            title: "¡Sitio guardado!",
            timer: 1500,
            showConfirmButton: false,
        });
        window.location.href = "index.html";
    } catch (error) {
        Swal.fire({
            icon: "error",
            title: "Error",
            text: "No se pudo crear el sitio.",
        });
        console.error(error);
    }
});

async function mostrarNombreCategoria() {
  try {
    const categoria = await api.getCategoryById(categoryId);
    const iconos = JSON.parse(localStorage.getItem("categoryIcons") || "{}");
    const icono = iconos[categoria.id] || "📁";
    nombreCategoria.textContent = `${icono} ${categoria.name}`;
  } catch (error) {
    Swal.fire({
      icon: "error",
      title: "Error",
      text: "No se pudo cargar la categoría.",
    });
    console.error("Error al cargar el nombre de la categoría:", error);
  }
}
if (categoryId) {
  mostrarNombreCategoria();
}

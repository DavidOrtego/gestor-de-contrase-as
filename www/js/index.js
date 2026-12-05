const listaCategorias = document.getElementById("lista-categorias");
const modalCategoria = document.getElementById("modal-categoria");
const formCategoria = document.getElementById("form-categoria");
const inputNombre = document.getElementById("nombre-categoria");
const selectIcono = document.getElementById("icono-categoria");
const botonAbrirModal = document.getElementById("boton-añadir-categoria");
const botonCancelar = document.getElementById("boton-cancelar-cat");
const tablaLugares = document.getElementById("lugares");
const botonAñadirSitio = document.getElementById("boton-añadir-sitio");

const ICONOS_KEY = "categoryIcons";
let categoriaSeleccionadaId = null;

function obtenerIconosCategorias() {
  return JSON.parse(localStorage.getItem(ICONOS_KEY) || "{}");
}

function guardarIconoCategoria(catId, icono) {
  const iconos = obtenerIconosCategorias();
  iconos[catId] = icono;
  localStorage.setItem(ICONOS_KEY, JSON.stringify(iconos));
}

function eliminarIconoCategoria(catId) {
  const iconos = obtenerIconosCategorias();
  delete iconos[catId];
  localStorage.setItem(ICONOS_KEY, JSON.stringify(iconos));
}

//ejecuta las funcion al cargar
document.addEventListener("DOMContentLoaded", () => {
  cargarCategorias();

  //mostar el modal
  botonAbrirModal.addEventListener("click", () => {
    inputNombre.value = "";
    selectIcono.value = "📁";
    modalCategoria.showModal();
  });
  //cerrar el modal
  botonCancelar.addEventListener("click", () => {
    modalCategoria.close();
  });
  //guardad
  formCategoria.addEventListener("submit", crearCategoria);

  //boton del formulario
  const botonAñadirSitio = document.getElementById("boton-añadir-sitio");
  botonAñadirSitio.addEventListener("click", () => {
    if (!categoriaSeleccionadaId) {
      Swal.fire({
        icon: "warning",
        title: "Atención",
        text: "Selecciona primero una categoría.",
      });
      return;
    }
    window.location.href = `formulario.html?categoryId=${categoriaSeleccionadaId}`;
  });
});

async function cargarCategorias() {
  try {
    //llama a la funcion y la guarda en const
    const categorias = await api.getCategories();
    const iconos = obtenerIconosCategorias();
    listaCategorias.innerHTML = "";
    // Crea la lista
    categorias.forEach((categoria) => {
      const li = document.createElement("li");

      const icono = document.createElement("span");
      icono.classList.add("icono-categoria");
      icono.textContent = iconos[categoria.id] || "📁";

      const nombre = document.createElement("span");
      nombre.classList.add("nombre-categoria");
      nombre.textContent = categoria.name;

      const botonEli = document.createElement("button");
      botonEli.textContent = "❌";

      // evento que elimina categoria
      botonEli.addEventListener("click", async (evento) => {
        evento.stopPropagation();
        const resultado = await Swal.fire({
          title: "¿Eliminar categoría?",
          text: `¿Seguro que deseas eliminar "${categoria.name}"?`,
          icon: "warning",
          showCancelButton: true,
          confirmButtonText: "Sí, eliminar",
          cancelButtonText: "Cancelar",
        });

        if (resultado.isConfirmed) {
          try {
            await api.deleteCategory(categoria.id);
            eliminarIconoCategoria(categoria.id);
            if (categoriaSeleccionadaId === categoria.id) {
              categoriaSeleccionadaId = null;
              tablaLugares.innerHTML = "";
            }
            cargarCategorias();
          } catch (error) {
            Swal.fire({
              icon: "error",
              title: "Error",
              text: "No se pudo eliminar la categoría.",
            });
            console.error(error);
          }
        }
      });

      //mostar sitos al pulsar categoria
      li.addEventListener("click", async () => {
        categoriaSeleccionadaId = categoria.id;
        document.querySelectorAll("#lista-categorias li").forEach((item) => {
          item.classList.remove("seleccionada");
        });
        li.classList.add("seleccionada");
        cargarSitios(categoria.id);
      });
      li.appendChild(icono);
      li.appendChild(nombre);
      li.appendChild(botonEli);
      listaCategorias.appendChild(li);
    });
  } catch (error) {
    Swal.fire({
      icon: "error",
      title: "Error",
      text: "No se pudieron cargar las categorías.",
    });
    console.error(error);
  }
}

async function crearCategoria(evento) {
  evento.preventDefault();

  //quitar espacios vacios y valida que no sea vacio
  const nombre = inputNombre.value.trim();
  if (!nombre) {
    modalCategoria.close();
    await Swal.fire({
      icon: "warning",
      title: "Nombre obligatorio",
      text: "Introduce un nombre válido para la categoría.",
    });
    modalCategoria.showModal();
    inputNombre.focus();
    return;
  }

  try {
    const nuevaCategoria = await api.createCategory(nombre);
    guardarIconoCategoria(nuevaCategoria.id, selectIcono.value);
    modalCategoria.close();
    cargarCategorias();
  } catch (error) {
    modalCategoria.close();
    Swal.fire({
      icon: "error",
      title: "Error",
      text: "No se pudo crear la categoría.",
    });
    console.error(error);
  }
}

async function cargarSitios(catId) {
  try {
    const sitios = await api.getSitesByCategory(catId);
    tablaLugares.innerHTML = "";

    sitios.forEach((sitio) => {
      const tr = document.createElement("tr");

      const sites = document.createElement("td");
      sites.textContent = sitio.name;

      const user = document.createElement("td");
      user.textContent = sitio.user;

      const password = document.createElement("td");
      password.textContent = "*********"; //ocultar contraseña
      password.style.cursor = "pointer";

      let visible = false; // cuando haces click muestra la contraseña
      password.addEventListener("click", () => {
        visible = !visible;
        password.textContent = visible ? sitio.password : "*********";
      });

      const acciones = document.createElement("td");

      const botonUrl = document.createElement("button");
      botonUrl.textContent = "🔗";
      botonUrl.title = "Ir al sitio";
      botonUrl.addEventListener("click", () => {
        window.open(sitio.url, "_blank");
      });

      const botonEditar = document.createElement("button");
      botonEditar.textContent = "✏️";
      botonEditar.title = "Modificar sitio";
      botonEditar.addEventListener("click", () => {
        window.location.href = `formulario.html?categoryId=${catId}&siteId=${sitio.id}`;
      });

      const botonEliminar = document.createElement("button");
      botonEliminar.textContent = "🗑️";
      botonEliminar.title = "Eliminar sitio";
      botonEliminar.addEventListener("click", async () => {
        const resultado = await Swal.fire({
          title: "¿Eliminar sitio?",
          text: `¿Seguro que deseas eliminar "${sitio.name}"?`,
          icon: "warning",
          showCancelButton: true,
          confirmButtonText: "Sí, eliminar",
          cancelButtonText: "Cancelar",
        });

        if (resultado.isConfirmed) {
          try {
            await api.deleteSite(sitio.id);
            cargarSitios(catId);
          } catch (error) {
            Swal.fire({
              icon: "error",
              title: "Error",
              text: "No se pudo eliminar el sitio.",
            });
            console.error(error);
          }
        }
      });
      acciones.appendChild(botonUrl);
      acciones.appendChild(botonEditar);
      acciones.appendChild(botonEliminar);

      tr.appendChild(sites);
      tr.appendChild(user);
      tr.appendChild(password);
      tr.appendChild(acciones);
      tablaLugares.appendChild(tr);
    });
  } catch (error) {
    Swal.fire({
      icon: "error",
      title: "Error",
      text: "No se pudieron cargar los sitios.",
    });
    console.error(error);
  }
}
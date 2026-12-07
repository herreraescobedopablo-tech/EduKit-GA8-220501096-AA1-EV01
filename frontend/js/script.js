// ===========================================
// EDUKIT - JAVASCRIPT
// ===========================================

// Navbar cambia al hacer scroll
window.addEventListener("scroll", () => {

    const header = document.querySelector("header");

    if(window.scrollY > 50){

        header.style.background = "#ffffff";
        header.style.boxShadow = "0 5px 20px rgba(0,0,0,.12)";

    }else{

        header.style.background = "#ffffff";
        header.style.boxShadow = "none";

    }

});


// ===========================================
// ANIMACIÓN AL HACER SCROLL
// ===========================================

const elementos = document.querySelectorAll(
".about, .steps, .categories, .category, .step-card, .mini-card"
);

const mostrarElemento = () =>{

    elementos.forEach(elemento=>{

        const posicion = elemento.getBoundingClientRect().top;

        if(posicion < window.innerHeight - 120){

            elemento.style.opacity="1";
            elemento.style.transform="translateY(0px)";

        }

    });

};

elementos.forEach(elemento=>{

    elemento.style.opacity="0";
    elemento.style.transform="translateY(60px)";
    elemento.style.transition=".8s";

});

window.addEventListener("scroll",mostrarElemento);

mostrarElemento();


// ===========================================
// EFECTO EN BOTONES
// ===========================================

const botones = document.querySelectorAll("a");

botones.forEach(boton=>{

    boton.addEventListener("mouseenter",()=>{

        boton.style.transition=".3s";

    });

});


// ===========================================
// CONTADORES
// ===========================================

const counters = document.querySelectorAll(".counter");

counters.forEach(counter=>{

    const actualizar=()=>{

        const objetivo=+counter.getAttribute("data-target");

        const numero=+counter.innerText;

        const incremento=objetivo/120;

        if(numero<objetivo){

            counter.innerText=Math.ceil(numero+incremento);

            setTimeout(actualizar,20);

        }else{

            counter.innerText=objetivo;

        }

    };

    actualizar();

});


// ===========================================
// TARJETAS
// ===========================================

const cards=document.querySelectorAll(".category,.step-card,.mini-card");

cards.forEach(card=>{

    card.addEventListener("mouseenter",()=>{

        card.style.transform="translateY(-10px)";

    });

    card.addEventListener("mouseleave",()=>{

        card.style.transform="translateY(0px)";

    });

});



 // ===========================================
 // SCROLL SUAVE
 // ===========================================

document.querySelectorAll('a[href^="#"]').forEach(anchor => {

    anchor.addEventListener("click", function(e) {

        const selector = this.getAttribute("href");

        if (!selector || selector === "#") {
            return;
        }

        const destino = document.querySelector(selector);

        if (destino) {
            e.preventDefault();

            destino.scrollIntoView({
                behavior: "smooth"
            });
        }

    });

});


// ===========================================
// FOOTER AÑO AUTOMÁTICO
// ===========================================

const year=document.getElementById("year");

if(year){

    year.textContent=new Date().getFullYear();

}


// ===========================================
// MENSAJE DE BIENVENIDA
// ===========================================

window.addEventListener("load",()=>{

    console.log("Bienvenido a EduKit");

});
/* =====================================================
   MÓDULO FRONT-END DE DONACIONES - EDUKIT
   Evidencia GA7-220501096-AA4-EV03
   Las donaciones se consultan y registran mediante la API y MySQL.
   ===================================================== */
document.addEventListener("DOMContentLoaded", () => {
    const lista = document.getElementById("listaDonaciones");
    const buscador = document.getElementById("buscar-donacion");
    const filtros = document.querySelectorAll(".filtro-categoria");
    const formulario = document.getElementById("formDonacion");
    const mensajeResultados = document.getElementById("resultado-busqueda");
    const sinResultados = document.getElementById("sin-resultados");
    if (!lista) return;
    let categoriaActiva = "todos";

    const nombres = { escolar:"Útiles escolares", ropa:"Ropa", otros:"Otros" };
    function avisar(mensaje, error = false) {
        const aviso = document.getElementById("aviso-edukit");
        if (!aviso) return;
        aviso.textContent = mensaje;
        aviso.classList.toggle("error", error);
        aviso.hidden = false;
        clearTimeout(avisar.temporizador);
        avisar.temporizador = setTimeout(() => aviso.hidden = true, 4500);
    }
    function filtrar() {
        const termino = (buscador?.value || "").trim().toLocaleLowerCase("es");
        let visibles = 0;
        lista.querySelectorAll(".tarjeta-donacion").forEach(tarjeta => {
            const coincideCategoria = categoriaActiva === "todos" || tarjeta.dataset.categoria === categoriaActiva;
            const coincideTexto = tarjeta.textContent.toLocaleLowerCase("es").includes(termino);
            const mostrar = coincideCategoria && coincideTexto;
            tarjeta.hidden = !mostrar;
            tarjeta.style.display = mostrar ? "" : "none";
            if (mostrar) visibles++;
        });
        if (mensajeResultados) mensajeResultados.textContent = `${visibles} donación(es) encontrada(s)`;
        if (sinResultados) sinResultados.hidden = visibles !== 0;
    }
    filtros.forEach(boton => boton.addEventListener("click", () => {
        categoriaActiva = boton.dataset.categoria;
        filtros.forEach(f => { f.classList.remove("btn-success"); f.classList.add("btn-outline-success"); });
        boton.classList.add("btn-success");
        boton.classList.remove("btn-outline-success");
        filtrar();
    }));
    buscador?.addEventListener("input", filtrar);

    // Delegación: también funciona con donaciones añadidas después de cargar la página.
    // Registrar una solicitud de donación en MySQL
lista.addEventListener("click", async e => {

    const boton = e.target.closest(".btn-solicitar");

    if (!boton) return;

    const usuario = JSON.parse(
        sessionStorage.getItem("usuarioEduKit") || "null"
    );

    if (!usuario || !usuario.id_usuario || !sessionStorage.getItem("tokenEduKit")) {
        avisar("Debes iniciar sesión para solicitar una donación.", true);
        return;
    }

    const descripcion = prompt(
        "Explica brevemente por qué necesitas esta donación:"
    );

    if (!descripcion || !descripcion.trim()) return;

    const datos = {
        descripcion_necesidad: descripcion.trim(),
        id_donacion: Number(boton.dataset.id)
    };

    boton.disabled = true;

    try {

        const respuesta = await fetch(
            "http://localhost:3000/api/solicitudes", {
                method: "POST",
                headers: {
    "Content-Type": "application/json",
    "Authorization": "Bearer " + sessionStorage.getItem("tokenEduKit")
},
                body: JSON.stringify(datos)
            }
        );

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            if (respuesta.status === 401) {
                sessionStorage.removeItem("tokenEduKit");
                sessionStorage.removeItem("usuarioEduKit");
                actualizarMenuUsuario();
            }
            avisar(resultado.error || "Error al registrar la solicitud.", true);
            return;
        }

        avisar("¡Solicitud enviada correctamente!");

    } catch (error) {

        console.error(error);
        avisar("No se pudo conectar con el servidor.", true);

    } finally {

        boton.disabled = false;

    }
});

    function crearTarjeta(datos) {
        const columna = document.createElement("div");
        columna.className = "col-md-6 col-lg-4 tarjeta-donacion";
        columna.dataset.categoria = datos.categoria;
        const card = document.createElement("div");
        card.className = "card h-100 shadow-sm";
        const body = document.createElement("div");
        body.className = "card-body";
        const badge = document.createElement("span");
        badge.className = "badge bg-success mb-2";
       badge.textContent = datos.nombreCategoria || nombres[datos.categoria] || "Otros";
        const titulo = document.createElement("h5");
        titulo.className = "card-title";
        titulo.textContent = datos.nombre;
        const descripcion = document.createElement("p");
        descripcion.className = "card-text";
        descripcion.textContent = datos.descripcion;
        const cantidad = document.createElement("p");
        cantidad.className = "mb-1";
        cantidad.textContent = `Cantidad: ${datos.cantidad} unidades`;
        const estado = document.createElement("p");
        estado.className = "mb-3";
        estado.textContent = `Estado: ${datos.estado}`;
        const solicitar = document.createElement("button");
        solicitar.className = "btn btn-success w-100 btn-solicitar";
        solicitar.dataset.articulo = datos.nombre;
        solicitar.dataset.id = datos.id_donacion;
        solicitar.textContent = "Solicitar donación";
        body.append(badge,titulo,descripcion,cantidad,estado,solicitar);
        card.append(body);
        columna.append(card);
        return columna;
    }
    // Consultar donaciones desde la API de EduKit
async function cargarDonaciones() {
    try {
        const respuesta = await fetch(
            "http://localhost:3000/api/donaciones"
        );

        if (!respuesta.ok) {
            throw new Error("Error al consultar donaciones");
        }

        const donaciones = await respuesta.json();

        // Eliminar las tarjetas de demostración
        lista.innerHTML = "";

        // Relacionar las categorías de MySQL con los filtros
        const categorias = {
            1: "escolar",
            2: "ropa",
            3: "escolar",
            4: "otros"
        };

        // Mostrar las donaciones de la base de datos
        donaciones.forEach(donacion => {
            const datos = {
               id_donacion: donacion.id_donacion,
    nombre: donacion.titulo,
    descripcion: donacion.descripcion,
    cantidad: donacion.cantidad,
    estado: donacion.estado,
    nombreCategoria: donacion.categoria,
    categoria: categorias[donacion.id_categoria] || "otros"
            };

            lista.append(crearTarjeta(datos));
        });

        filtrar();

    } catch (error) {
        console.error("Error:", error);
        avisar("No se pudieron cargar las donaciones.", true);
    }
}

cargarDonaciones();
   // Publicar una donación mediante la API
formulario?.addEventListener("submit", async e => {
    e.preventDefault();

    if (!formulario.reportValidity()) return;

    // Comprobar el usuario registrado en el navegador
    const usuario = JSON.parse(
        sessionStorage.getItem("usuarioEduKit") || "null"
    );

    if (!usuario || !usuario.id_usuario || !sessionStorage.getItem("tokenEduKit")) {
        avisar("Debes iniciar sesión para publicar una donación.", true);
        return;
    }

    // Relacionar las categorías del formulario con MySQL
    const categorias = {
        escolar: 1,
        ropa: 2,
        otros: 4
    };

    const categoriaSeleccionada =
        document.getElementById("categoriaArticulo").value;

    const datos = {
        titulo: document.getElementById("nombreArticulo").value.trim(),
        descripcion: document.getElementById("descripcionArticulo").value.trim(),
        cantidad: Number(document.getElementById("cantidadArticulo").value),
        lugar_entrega: "Cota, Cundinamarca",
        id_categoria: categorias[categoriaSeleccionada]
    };

    try {
        const respuesta = await fetch(
            "http://localhost:3000/api/donaciones", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " + sessionStorage.getItem("tokenEduKit")
                },
                body: JSON.stringify(datos)
            }
        );

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            if (respuesta.status === 401) {
                sessionStorage.removeItem("tokenEduKit");
                sessionStorage.removeItem("usuarioEduKit");
                actualizarMenuUsuario();
            }
            avisar(resultado.error || "Error al publicar la donación.", true);
            return;
        }

        formulario.reset();

        bootstrap.Modal.getInstance(
            document.getElementById("modalPublicar")
        )?.hide();

        categoriaActiva = "todos";

        filtros.forEach(f => {
            f.classList.toggle("btn-success",
                f.dataset.categoria === "todos");

            f.classList.toggle("btn-outline-success",
                f.dataset.categoria !== "todos");
        });

        if (buscador) buscador.value = "";

        // Actualizar las tarjetas desde MySQL
        await cargarDonaciones();

        avisar("¡Donación publicada correctamente!");

       } catch (error) {
        console.error(error);

        avisar("No se pudo conectar con el servidor.", true);
    }
});

    filtrar();
});

/* =====================================================
   5. MOSTRAR FORMULARIO DE REGISTRO
   ===================================================== */
document.addEventListener("DOMContentLoaded", function () {

    const botonRegistro = document.querySelector(".btn-registro");
    const seccionRegistro = document.getElementById("seccion-registro");

    if (botonRegistro && seccionRegistro) {

        botonRegistro.addEventListener("click", function (evento) {

            evento.preventDefault();

            seccionRegistro.hidden = false;

            seccionRegistro.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

        });

    } else {
        console.error("No se encontró el botón o la sección de registro.");
    }

});

/* =====================================================
   6. REGISTRO DE USUARIOS EN LA BASE DE DATOS
   ===================================================== */

document.addEventListener("DOMContentLoaded", function () {

    const formularioRegistro = document.getElementById("form-registro");
    const mensajeRegistro = document.getElementById("mensaje-registro");

    if (!formularioRegistro || !mensajeRegistro) {
        console.error("No se encontró el formulario de registro.");
        return;
    }

    formularioRegistro.addEventListener("submit", async function (evento) {
        evento.preventDefault();

        mensajeRegistro.textContent = "Registrando usuario...";

        const datosUsuario = {
            nombre: document.getElementById("nombre").value.trim(),
            correo: document.getElementById("correo").value.trim(),
            contrasena: document.getElementById("contrasena").value,
            telefono: document.getElementById("telefono").value.trim(),
            direccion: document.getElementById("direccion").value.trim(),
            tipo_usuario: document.getElementById("tipo_usuario").value
        
        };

        try {
            const respuesta = await fetch("http://localhost:3000/api/registro", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(datosUsuario)
            });

            const resultado = await respuesta.json();

            if (respuesta.status === 201) {
                mensajeRegistro.textContent = "¡Cuenta creada correctamente!";
                formularioRegistro.reset();
            } else {
                mensajeRegistro.textContent =
                    resultado.error || "No fue posible registrar el usuario.";
            }

        } catch (error) {
            console.error("Error de conexión:", error);
            mensajeRegistro.textContent =
                "No se pudo conectar con el servidor. Verifica que la API esté ejecutándose.";
        }
    });

});
// Mostrar formulario de inicio de sesión
document.addEventListener("DOMContentLoaded", function () {

    const botonLogin = document.querySelector(".btn-login");
    const seccionLogin = document.getElementById("seccion-login");
    const seccionRegistro = document.getElementById("seccion-registro");

    if (botonLogin && seccionLogin) {

        botonLogin.addEventListener("click", function (e) {

            e.preventDefault();

            seccionLogin.hidden = false;

            if (seccionRegistro) {
                seccionRegistro.hidden = true;
            }

            seccionLogin.scrollIntoView({
                behavior: "smooth"
            });

        });

    }

});
// Conectar formulario de inicio de sesión con la API
document.addEventListener("DOMContentLoaded", function () {

    const formularioLogin = document.getElementById("form-login");
    const mensajeLogin = document.getElementById("mensaje-login");

    if (formularioLogin) {

        formularioLogin.addEventListener("submit", async function (e) {

            e.preventDefault();

            const datosLogin = {
    correo: document.getElementById("correo-login").value.trim().toLowerCase(),
    contrasena: document.getElementById("contrasena-login").value
};



            try {

                const respuesta = await fetch("http://localhost:3000/api/login", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(datosLogin)
                });

                const resultado = await respuesta.json();
                

               if (respuesta.ok && resultado.usuario && resultado.token) {

    // Guardar el token de autenticación
    sessionStorage.setItem("tokenEduKit", resultado.token);

    // Guardar los datos básicos del usuario
    sessionStorage.setItem(
        "usuarioEduKit",
        JSON.stringify(resultado.usuario)
    );
    actualizarMenuUsuario();
    mensajeLogin.textContent =
        `¡Bienvenido, ${resultado.usuario.nombre}!`;

    mensajeLogin.style.color = "green";
    document.getElementById("seccion-login").hidden = true;

} else {
    mensajeLogin.textContent = resultado.error || "Correo o contraseña incorrectos.";
    mensajeLogin.style.color = "red";
}

            } catch (error) {

                mensajeLogin.textContent = "No se pudo conectar con el servidor";
                mensajeLogin.style.color = "red";

            }

        });

    }

});
// Actualizar el menú según el estado de la sesión
function actualizarMenuUsuario() {

    const usuarioGuardado = sessionStorage.getItem("usuarioEduKit");

    const botonLogin = document.querySelector(".btn-login");
    const botonRegistro = document.querySelector(".btn-registro");
    const nombreUsuario = document.getElementById("nombre-usuario");
    const botonCerrarSesion = document.getElementById("btn-cerrar-sesion");

    if (!botonLogin || !botonRegistro || !nombreUsuario || !botonCerrarSesion) return;
    if (usuarioGuardado && sessionStorage.getItem("tokenEduKit")) {

        let usuario;
        try { usuario = JSON.parse(usuarioGuardado); } catch { sessionStorage.removeItem("usuarioEduKit"); return; }

        botonLogin.hidden = true;
        botonRegistro.hidden = true;

        nombreUsuario.textContent = "Hola, " + usuario.nombre;
        nombreUsuario.hidden = false;

        botonCerrarSesion.hidden = false;

    } else {

        botonLogin.hidden = false;
        botonRegistro.hidden = false;

        nombreUsuario.hidden = true;
        botonCerrarSesion.hidden = true;

    }
}

// Comprobar la sesión al cargar la página
document.addEventListener("DOMContentLoaded", function () {

    actualizarMenuUsuario();

    const botonCerrarSesion = document.getElementById("btn-cerrar-sesion");

    botonCerrarSesion?.addEventListener("click", function (e) {

        e.preventDefault();

        sessionStorage.removeItem("usuarioEduKit");
        sessionStorage.removeItem("tokenEduKit");
        localStorage.removeItem("usuarioEduKit");

        actualizarMenuUsuario();

        document.getElementById("seccion-login").hidden = true;

    });

});
// Menú adaptable para celulares y tabletas.
document.addEventListener("DOMContentLoaded", () => {
    const boton = document.getElementById("menu-toggle");
    const menu = document.getElementById("menu-principal");
    if (!boton || !menu) return;
    boton.addEventListener("click", () => {
        const abierto = menu.classList.toggle("menu-abierto");
        boton.setAttribute("aria-expanded", String(abierto));
        boton.setAttribute("aria-label", abierto ? "Cerrar menú" : "Abrir menú");
    });
    menu.querySelectorAll("a").forEach(enlace => enlace.addEventListener("click", () => {
        menu.classList.remove("menu-abierto");
        boton.setAttribute("aria-expanded", "false");
    }));
});

document.addEventListener("DOMContentLoaded", () => {

    const btnBuscar =
        document.getElementById("btnBuscarDni");

    btnBuscar.addEventListener("click", () => {

        const dni =
            document.getElementById("dni").value;

        if(dni.length !== 8){

            alert("Ingrese un DNI válido");

            return;
        }

        document.getElementById("nombres").value =
            "Juan Pérez";

        document.getElementById("apellidos").value =
            "García Torres";

    });

    const form =
        document.getElementById("registerForm");

    form.addEventListener("submit", (e) => {

        e.preventDefault();

        const password =
            document.getElementById("password").value;

        const confirmPassword =
            document.getElementById("confirmPassword").value;

        if(password !== confirmPassword){

            alert("Las contraseñas no coinciden");

            return;
        }

        alert("Formulario válido");

    });

});
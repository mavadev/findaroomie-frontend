document.addEventListener("DOMContentLoaded", () => {

    const toggles =
        document.querySelectorAll(".toggle-password");

    toggles.forEach(button => {

        button.addEventListener("click", () => {

            const target =
                document.getElementById(
                    button.dataset.target
                );

            if(target.type === "password"){

                target.type = "text";

            }else{

                target.type = "password";
            }

        });

    });

    const form =
        document.getElementById("resetForm");

    const successBox =
        document.getElementById("successMessage");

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

        successBox.classList.remove("d-none");

        form.reset();

    });

});
document.addEventListener("DOMContentLoaded", () => {

    const form =
        document.getElementById("forgotForm");

    const successBox =
        document.getElementById("successMessage");

    form.addEventListener("submit", (e) => {

        e.preventDefault();

        const email =
            document.getElementById("email").value;

        if(!email){

            return;
        }

        successBox.classList.remove("d-none");

        form.reset();

    });

});
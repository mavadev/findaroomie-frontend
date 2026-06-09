function showValidationModal(
    type,
    title,
    message
){

    const modalIcon =
        document.getElementById("modalIcon");

    const modalTitle =
        document.getElementById("modalTitle");

    const modalMessage =
        document.getElementById("modalMessage");

    const modalButton =
        document.getElementById("modalButton");

    modalTitle.textContent = title;
    modalMessage.textContent = message;

    switch(type){

        case "success":

            modalIcon.innerHTML = "😊";

            modalIcon.style.background =
                "#16a34a";

            modalButton.style.background =
                "#16a34a";

            modalButton.textContent =
                "Entrar";

        break;

        case "restricted":

            modalIcon.innerHTML = "!";

            modalIcon.style.background =
                "#dc2626";

            modalButton.style.background =
                "#dc2626";

            modalButton.textContent =
                "Reintentar";

        break;

        case "invalid":

            modalIcon.innerHTML = "!";

            modalIcon.style.background =
                "#f97316";

            modalButton.style.background =
                "#f97316";

            modalButton.textContent =
                "Aceptar";

        break;

        case "empty":

            modalIcon.innerHTML = "!";

            modalIcon.style.background =
                "#eab308";

            modalButton.style.background =
                "#eab308";

            modalButton.textContent =
                "Aceptar";

        break;
    }

    const modal =
        new bootstrap.Modal(
            document.getElementById(
                "validationModal"
            )
        );

    modal.show();
}
document.addEventListener("DOMContentLoaded", () => {

    const form =
        document.getElementById("createRoomForm");

    form.addEventListener("submit", (e) => {

        e.preventDefault();

        alert("Publicación lista para enviar al backend");

    });

});
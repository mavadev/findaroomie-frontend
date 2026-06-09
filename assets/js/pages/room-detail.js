document.addEventListener("DOMContentLoaded", () => {

    const mainRoomImage = document.getElementById("mainRoomImage");
    const thumbnails = document.querySelectorAll(".thumbnail-list img");
    const requestButton = document.getElementById("requestButton");

    thumbnails.forEach(thumbnail => {
        thumbnail.addEventListener("click", () => {
            mainRoomImage.src = thumbnail.src;
        });
    });

    requestButton.addEventListener("click", () => {

        requestButton.textContent = "SOLICITUD ENVIADA ✓";
        requestButton.classList.add("sent");
        requestButton.disabled = true;

        const requestData = {
            roomId: "ROOM_ID",
            advertiserId: "OWNER_ID",
            status: "Pendiente"
        };

        console.log("Solicitud enviada:", requestData);
    });

});
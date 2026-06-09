let roomImages = [
    "../../assets/img/rooms/room-1.jpg",
    "../../assets/img/rooms/room-2.jpg",
    "../../assets/img/rooms/room-3.jpg",
    "../../assets/img/rooms/room-4.jpg"
];
document.addEventListener("DOMContentLoaded", () => {

    renderRoomImages();
    setupImageUpload();
    const btnEditRoom = document.getElementById("btnEditRoom");
    const btnCancelEdit = document.getElementById("btnCancelEdit");
    const editPanel = document.getElementById("editPanel");
    const form = document.getElementById("editRoomForm");

    const tabDetails = document.getElementById("tabDetails");
    const tabRequests = document.getElementById("tabRequests");
    const detailsContent = document.getElementById("detailsContent");
    const requestsContent = document.getElementById("requestsContent");

    tabDetails.addEventListener("click", () => {
        tabDetails.classList.add("active-tab");
        tabRequests.classList.remove("active-tab");

        detailsContent.classList.remove("d-none");
        requestsContent.classList.add("d-none");
    });

    tabRequests.addEventListener("click", () => {
        tabRequests.classList.add("active-tab");
        tabDetails.classList.remove("active-tab");

        requestsContent.classList.remove("d-none");
        detailsContent.classList.add("d-none");
    });

    btnEditRoom.addEventListener("click", () => {
        loadCurrentRoomData();
        editPanel.classList.remove("d-none");
        editPanel.scrollIntoView({ behavior: "smooth" });
    });

    btnCancelEdit.addEventListener("click", () => {
        editPanel.classList.add("d-none");
    });

    form.addEventListener("submit", (e) => {
        e.preventDefault();

        const title = document.getElementById("titleInput").value.trim();
        const price = document.getElementById("priceInput").value.trim();
        const district = document.getElementById("districtInput").value.trim();
        const address = document.getElementById("addressInput").value.trim();
        const bedrooms = document.getElementById("bedroomsInput").value.trim();
        const bathrooms = document.getElementById("bathroomsInput").value.trim();
        const area = document.getElementById("areaInput").value.trim();
        const description = document.getElementById("descriptionInput").value.trim();
        const availability = document.getElementById("availabilityInput").value.trim();
        const rules = document.getElementById("rulesInput").value.trim();

        if(!title || !price || !district || !address || !bedrooms || !bathrooms || !area || !description || !rules){
            alert("Todos los campos son obligatorios.");
            return;
        }

        if(price <= 0 || bedrooms <= 0 || bathrooms <= 0 || area <= 0){
            alert("Precio, habitaciones, baños y área deben ser mayores a 0.");
            return;
        }

        const services = [...document.querySelectorAll(".services-checks input:checked")]
            .map(input => input.value);

        if(services.length === 0){
            alert("Selecciona al menos un servicio.");
            return;
        }

        document.getElementById("roomTitleText").textContent = title;
        document.getElementById("districtText").textContent = district;
        document.getElementById("addressText").textContent = address;
        document.getElementById("bedroomsText").textContent = `${bedrooms} habitación`;
        document.getElementById("bathroomsText").textContent = `${bathrooms} baño`;
        document.getElementById("areaText").textContent = `${area} m²`;
        document.getElementById("descriptionText").textContent = description;
        document.getElementById("priceText").textContent = `$${Number(price).toLocaleString()} MXN / mes`;

        document.getElementById("servicesText").innerHTML =
            services.map(service => `<span>${service}</span>`).join("");

        document.getElementById("availabilityText").textContent = availability;

        updateRulesView(rules);

        alert("Publicación actualizada correctamente.");

        editPanel.classList.add("d-none");
    });

    document.getElementById("btnDeleteRoom").addEventListener("click", () => {
        const confirmDelete = confirm("¿Seguro que deseas eliminar este anuncio?");

        if(confirmDelete){
            alert("Anuncio eliminado correctamente.");
        }
    });

    setupRequestButtons();

});
function loadCurrentRoomData(){

    document.getElementById("titleInput").value =
        document.getElementById("roomTitleText").textContent.trim();

    document.getElementById("priceInput").value =
    document
        .getElementById("priceText")
        .textContent
        .replace(/\D/g, "");

    document.getElementById("districtInput").value =
        document.getElementById("districtText").textContent.trim();

    document.getElementById("addressInput").value =
        document.getElementById("addressText").textContent.trim();

    document.getElementById("bedroomsInput").value =
        parseInt(document.getElementById("bedroomsText").textContent);

    document.getElementById("bathroomsInput").value =
        parseInt(document.getElementById("bathroomsText").textContent);

    document.getElementById("areaInput").value =
        parseInt(document.getElementById("areaText").textContent);

    document.getElementById("descriptionInput").value =
        document.getElementById("descriptionText").textContent.trim();

    document.getElementById("rulesInput").value =
        [...document.querySelectorAll("#rulesList li")]
            .map(li => li.textContent.trim())
            .join("\n");
}

function updateRulesView(rulesText){

    const rulesList = document.getElementById("rulesList");

    const rules = rulesText
        .split("\n")
        .map(rule => rule.trim())
        .filter(rule => rule !== "");

    rulesList.innerHTML = rules
        .map(rule => `<li>${rule}</li>`)
        .join("");
}

function setupRequestButtons(){

    const acceptButtons = document.querySelectorAll(".btn-accept");
    const rejectButtons = document.querySelectorAll(".btn-reject");

    acceptButtons.forEach(button => {
        button.addEventListener("click", () => {
            button.textContent = "Aceptada";
            button.disabled = true;
            button.classList.add("accepted");
        });
    });

    rejectButtons.forEach(button => {
        button.textContent = "Rechazar";

        button.addEventListener("click", () => {
            button.textContent = "Rechazada";
            button.disabled = true;
            button.classList.add("rejected");
        });
    });
}
function renderRoomImages(){

    const mainRoomImage = document.getElementById("mainRoomImage");
    const thumbnailList = document.getElementById("thumbnailList");
    const editImagePreview = document.getElementById("editImagePreview");

    if(roomImages.length > 0){
        mainRoomImage.src = roomImages[0];
    }

    thumbnailList.innerHTML = roomImages
        .map(image => `
            <img src="${image}" alt="Imagen habitación">
        `)
        .join("");

    thumbnailList.querySelectorAll("img").forEach(img => {
        img.addEventListener("click", () => {
            mainRoomImage.src = img.src;
        });
    });

    editImagePreview.innerHTML = roomImages
        .map((image, index) => `
            <div class="edit-image-item">
                <img src="${image}" alt="Imagen habitación">
                <button
                    type="button"
                    class="remove-image"
                    data-index="${index}">
                    ×
                </button>
            </div>
        `)
        .join("");

    document.querySelectorAll(".remove-image").forEach(button => {
        button.addEventListener("click", () => {
            const index = Number(button.dataset.index);
            roomImages.splice(index, 1);
            renderRoomImages();
        });
    });
}

function setupImageUpload(){

    const imagesInput = document.getElementById("imagesInput");

    imagesInput.addEventListener("change", () => {

        const files = Array.from(imagesInput.files);

        if(roomImages.length + files.length > 5){
            alert("Solo puedes tener máximo 5 imágenes.");
            imagesInput.value = "";
            return;
        }

        files.forEach(file => {

            const reader = new FileReader();

            reader.onload = () => {
                roomImages.push(reader.result);
                renderRoomImages();
            };

            reader.readAsDataURL(file);
        });

        imagesInput.value = "";
    });
}
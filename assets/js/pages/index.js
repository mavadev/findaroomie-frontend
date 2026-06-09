const rooms = [
    {
        id: 1,
        title: "Habitación en Roma Norte",
        image: "assets/img/rooms/room-1.jpg",
        status: "Disponible",
        price: 4500,
        district: "San Martín de Porres",
        description: "Conexión en una zona segura, con acceso a cocina y lavadora. Ideal para estudiantes o trabajadores.",
        verified: true,
        services: [
            { name: "Internet", icon: "fa-solid fa-wifi" },
            { name: "Agua", icon: "fa-solid fa-droplet" },
            { name: "Luz", icon: "fa-regular fa-lightbulb" },
            { name: "Gas", icon: "fa-solid fa-fire-flame-simple" },
            { name: "Estacionamiento", icon: "fa-solid fa-car" }
        ]
    },
    {
        id: 2,
        title: "Habitación en San Miguel",
        image: "assets/img/rooms/room-2.jpg",
        status: "No disponible",
        price: 3800,
        district: "San Miguel",
        description: "Habitación cómoda cerca de universidades y centros comerciales.",
        verified: true,
        services: [
            { name: "Internet", icon: "fa-solid fa-wifi" },
            { name: "Agua", icon: "fa-solid fa-droplet" },
            { name: "Luz", icon: "fa-regular fa-lightbulb" }
        ]
    },
    {
        id: 3,
        title: "Cuarto en Miraflores",
        image: "assets/img/rooms/room-3.jpg",
        status: "Disponible",
        price: 5200,
        district: "Miraflores",
        description: "Espacio moderno, seguro y cercano a transporte público.",
        verified: false,
        services: [
            { name: "Internet", icon: "fa-solid fa-wifi" },
            { name: "Agua", icon: "fa-solid fa-droplet" },
            { name: "Gas", icon: "fa-solid fa-fire-flame-simple" }
        ]
    },
    {
        id: 4,
        title: "Habitación en Los Olivos",
        image: "assets/img/rooms/room-4.jpg",
        status: "Disponible",
        price: 2500,
        district: "Los Olivos",
        description: "Habitación económica en zona tranquila y segura.",
        verified: true,
        services: [
            { name: "Internet", icon: "fa-solid fa-wifi" },
            { name: "Agua", icon: "fa-solid fa-droplet" },
            { name: "Luz", icon: "fa-regular fa-lightbulb" },
            { name: "Estacionamiento", icon: "fa-solid fa-car" }
        ]
    }
];

document.addEventListener("DOMContentLoaded", () => {
    renderRooms(rooms);

    const priceFilter = document.getElementById("priceFilter");
    const priceValue = document.getElementById("priceValue");

    priceFilter.addEventListener("input", () => {
        priceValue.textContent = `S/ ${priceFilter.value}`;
    });

    document.getElementById("applyFilters").addEventListener("click", applyFilters);
    document.getElementById("clearFilters").addEventListener("click", clearFilters);
});

function renderRooms(roomList){
    const container = document.getElementById("roomsContainer");

    container.innerHTML = roomList
        .map(room => createRoomCard(room))
        .join("");
}

function applyFilters(){
    const district = document.getElementById("districtFilter").value;
    const maxPrice = Number(document.getElementById("priceFilter").value);

    const selectedServices = [...document.querySelectorAll(".services-filter input:checked")]
        .map(input => input.value);

    const filteredRooms = rooms.filter(room => {
        const matchDistrict = district === "" || room.district === district;
        const matchPrice = room.price <= maxPrice;

        const roomServices = room.services.map(service => service.name);

        const matchServices = selectedServices.every(service =>
            roomServices.includes(service)
        );

        return matchDistrict && matchPrice && matchServices;
    });

    renderRooms(filteredRooms);
}

function clearFilters(){
    document.getElementById("districtFilter").value = "";
    document.getElementById("priceFilter").value = 8000;
    document.getElementById("priceValue").textContent = "S/ 8000";

    document.querySelectorAll(".services-filter input").forEach(input => {
        input.checked = true;
    });

    renderRooms(rooms);
}
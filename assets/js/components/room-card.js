function createRoomCard(room){

    return `
        <article class="room-card-component">

            <div class="room-card-image">

                <img src="${room.image}" alt="${room.title}">

                <span class="room-status">
                    ${room.status}
                </span>

            </div>

            <div class="room-card-body">

                <h3>${room.title}</h3>

                <p class="room-price">
                    S/ ${room.price} / mes
                </p>

                <hr>

                <p class="room-description">
                    ${room.description}
                </p>

                <hr>

                <div class="room-services">

                    ${room.services.map(service => `
                        <span>
                            <i class="${service.icon}"></i>
                            ${service.name}
                        </span>
                    `).join("")}

                </div>

                <div class="room-verified">
                    <i class="fa-solid fa-circle-check"></i>
                    ${room.verified ? "Verificado" : "No verificado"}
                </div>

                <hr>

                <a href="pages/rooms/room-detail.html?id=${room.id}" class="btn-room-detail">
                    Ver detalles
                </a>

            </div>

        </article>
    `;
}
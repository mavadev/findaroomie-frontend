document.addEventListener("DOMContentLoaded", async () => {

    const navbarContainer =
        document.getElementById("navbar-container");

    const response =
        await fetch("../../components/navbar.html");

    const html =
        await response.text();

    navbarContainer.innerHTML = html;

});
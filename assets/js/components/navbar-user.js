document.addEventListener("DOMContentLoaded", async () => {

    const container = document.getElementById("navbar-user-container");

    if(container){
        const response = await fetch("../../components/navbar-user.html");
        const html = await response.text();
        container.innerHTML = html;
    }

    setTimeout(() => {
        const profileButton = document.getElementById("profileButton");
        const profileMenu = document.getElementById("profileMenu");
        const logoutButton = document.getElementById("logoutButton");

        if(profileButton && profileMenu){
            profileButton.addEventListener("click", () => {
                profileMenu.classList.toggle("active");
            });
        }

        if(logoutButton){
            logoutButton.addEventListener("click", () => {
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                window.location.href = "../auth/login.html";
            });
        }
    }, 100);

});
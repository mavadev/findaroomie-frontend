const passwordInput =
document.getElementById("password");

const togglePassword =
document.getElementById("togglePassword");

togglePassword.addEventListener("click", () => {

    const type =
    passwordInput.getAttribute("type");

    if(type === "password"){

        passwordInput.setAttribute(
            "type",
            "text"
        );

    }else{

        passwordInput.setAttribute(
            "type",
            "password"
        );
    }
});
document.addEventListener("DOMContentLoaded", () => {

    const photoInput = document.getElementById("photoInput");
    const profileImage = document.getElementById("profileImage");

    photoInput.addEventListener("change", () => {
        const file = photoInput.files[0];

        if(!file) return;

        const reader = new FileReader();

        reader.onload = () => {
            profileImage.src = reader.result;
        };

        reader.readAsDataURL(file);
    });

    const btnEditMain = document.getElementById("btnEditMain");
    const btnSaveMain = document.getElementById("btnSaveMain");
    const btnCancelMain = document.getElementById("btnCancelMain");

    const mainActions = document.getElementById("mainActions");
    const mainView = document.getElementById("mainView");
    const mainEdit = document.getElementById("mainEdit");

    const districtText = document.getElementById("districtText");
    const occupationText = document.getElementById("occupationText");
    const descriptionText = document.getElementById("descriptionText");

    const districtInput = document.getElementById("districtInput");
    const occupationInput = document.getElementById("occupationInput");
    const descriptionInput = document.getElementById("descriptionInput");

    btnEditMain.addEventListener("click", () => {
        districtInput.value = districtText.textContent.trim();
        occupationInput.value = occupationText.textContent.trim();
        descriptionInput.value = descriptionText.textContent.trim();

        mainView.classList.add("d-none");
        mainEdit.classList.remove("d-none");

        btnEditMain.classList.add("d-none");
        mainActions.classList.remove("d-none");
    });

    btnCancelMain.addEventListener("click", () => {
        mainEdit.classList.add("d-none");
        mainView.classList.remove("d-none");

        mainActions.classList.add("d-none");
        btnEditMain.classList.remove("d-none");
    });

    btnSaveMain.addEventListener("click", () => {
        const district = districtInput.value.trim();
        const occupation = occupationInput.value.trim();
        const description = descriptionInput.value.trim();

        if(!district || !occupation || !description){
            alert("Completa distrito, ocupación y descripción.");
            return;
        }

        districtText.textContent = district;
        occupationText.textContent = occupation;
        descriptionText.textContent = description;

        mainEdit.classList.add("d-none");
        mainView.classList.remove("d-none");

        mainActions.classList.add("d-none");
        btnEditMain.classList.remove("d-none");
    });

    setupPhoneEdit();
    setupPasswordEdit();
    setupPreferenceEdit("Positive");
    setupPreferenceEdit("Negative");

});

function setupPhoneEdit(){

    const btnEdit = document.getElementById("btnEditPhone");
    const btnSave = document.getElementById("btnSavePhone");
    const btnCancel = document.getElementById("btnCancelPhone");

    const view = document.getElementById("phoneView");
    const edit = document.getElementById("phoneEdit");
    const input = document.getElementById("phoneInput");

    btnEdit.addEventListener("click", () => {
        input.value = view.textContent.trim();

        view.classList.add("d-none");
        edit.classList.remove("d-none");
        btnEdit.classList.add("d-none");
    });

    btnCancel.addEventListener("click", () => {
        edit.classList.add("d-none");
        view.classList.remove("d-none");
        btnEdit.classList.remove("d-none");
    });

    btnSave.addEventListener("click", () => {
        const phone = input.value.trim();

        if(!phone){
            alert("Ingrese un número de teléfono.");
            return;
        }

        view.textContent = phone;

        edit.classList.add("d-none");
        view.classList.remove("d-none");
        btnEdit.classList.remove("d-none");
    });
}

function setupPasswordEdit(){

    const btnEdit = document.getElementById("btnEditPassword");
    const btnSave = document.getElementById("btnSavePassword");
    const btnCancel = document.getElementById("btnCancelPassword");

    const view = document.getElementById("passwordView");
    const edit = document.getElementById("passwordEdit");

    const password = document.getElementById("newPassword");
    const confirm = document.getElementById("confirmPassword");

    btnEdit.addEventListener("click", () => {
        view.classList.add("d-none");
        edit.classList.remove("d-none");
        btnEdit.classList.add("d-none");
    });

    btnCancel.addEventListener("click", () => {
        password.value = "";
        confirm.value = "";

        edit.classList.add("d-none");
        view.classList.remove("d-none");
        btnEdit.classList.remove("d-none");
    });

    btnSave.addEventListener("click", () => {
        if(password.value.length < 8){
            alert("La contraseña debe tener mínimo 8 caracteres.");
            return;
        }

        if(password.value !== confirm.value){
            alert("Las contraseñas no coinciden.");
            return;
        }

        password.value = "";
        confirm.value = "";

        edit.classList.add("d-none");
        view.classList.remove("d-none");
        btnEdit.classList.remove("d-none");

        alert("Contraseña actualizada correctamente.");
    });
}

function setupPreferenceEdit(type){

    const btnEdit = document.getElementById(`btnEdit${type}`);
    const btnSave = document.getElementById(`btnSave${type}`);
    const btnCancel = document.getElementById(`btnCancel${type}`);

    const view = document.getElementById(`${type.toLowerCase()}View`);
    const edit = document.getElementById(`${type.toLowerCase()}Edit`);
    const input = document.getElementById(`${type.toLowerCase()}Input`);

    btnEdit.addEventListener("click", () => {
        const items = [...view.querySelectorAll("li")]
            .map(li => li.textContent.trim())
            .join("\n");

        input.value = items;

        view.classList.add("d-none");
        edit.classList.remove("d-none");
        btnEdit.classList.add("d-none");
    });

    btnCancel.addEventListener("click", () => {
        edit.classList.add("d-none");
        view.classList.remove("d-none");
        btnEdit.classList.remove("d-none");
    });

    btnSave.addEventListener("click", () => {
        const values = input.value
            .split("\n")
            .map(item => item.trim())
            .filter(item => item !== "");

        if(values.length === 0){
            alert("Agrega al menos una preferencia.");
            return;
        }

        view.innerHTML = values
            .map(item => `<li>${item}</li>`)
            .join("");

        edit.classList.add("d-none");
        view.classList.remove("d-none");
        btnEdit.classList.remove("d-none");
    });
}
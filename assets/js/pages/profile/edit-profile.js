/**
 * Editar perfil: carga datos reales del backend y guarda los cambios.
 * Conectado a: GET /api/users/me, PUT /api/users/me, PUT /api/users/me/preferences,
 *              PUT /api/users/me/profile-image, PUT /api/users/me/password,
 *              POST /api/identity-verifications
 */

let userData = null;
let districts = [];

document.addEventListener('DOMContentLoaded', async () => {
    if (!window.Auth.requireAuth()) return;

    try {
        const [userRes, districtRes] = await Promise.all([
            window.Api.get('/users/me', { auth: true }),
            window.Api.get('/districts'),
        ]);

        userData = userRes.user;
        districts = districtRes.districts || [];

        renderProfile(userData);
        fillDistrictSelect();
        setupPhotoUpload();
        setupMainEdit();
        setupPhoneEdit();
        setupPasswordEdit();
        setupPreferenceEdit('Positive');
        setupPreferenceEdit('Negative');
        setupDniVerification();
    } catch (err) {
        alert('No se pudo cargar tu perfil: ' + (err.message || 'Error desconocido'));
    }
});

function renderProfile(user) {
    // Nombre y DNI
    document.querySelector('.profile-name-row h1').textContent =
        `${user.firstName} ${user.lastName}`;

    const dniText = document.querySelector('.dni-text');
    if (dniText) {
        dniText.innerHTML = user.dni
            ? `DNI: ${user.dni} <i class="fa-solid fa-lock"></i>`
            : `DNI: No registrado <i class="fa-solid fa-lock"></i>`;
    }

    // Badge verificado
    const badge = document.querySelector('.verified-badge');
    if (badge) {
        badge.style.display = user.identityVerificationStatus === 'approved' ? '' : 'none';
    }

    // Foto de perfil
    const img = document.getElementById('profileImage');
    if (img) {
        window.Utils.setImageWithFallback(img, user.profileImage?.url, window.Utils.USER_FALLBACK);
    }

    // Info principal
    const districtEl = document.getElementById('districtText');
    const occupationEl = document.getElementById('occupationText');
    const descriptionEl = document.getElementById('descriptionText');

    if (districtEl) districtEl.textContent = user.district || 'No especificado';
    if (occupationEl) occupationEl.textContent = user.occupation || 'No especificada';
    if (descriptionEl) descriptionEl.textContent = user.bio || 'Sin descripción.';

    // Correo
    const emailEl = document.querySelector('.account-item .account-text span');
    if (emailEl) emailEl.textContent = user.email;

    // Teléfono
    const phoneView = document.getElementById('phoneView');
    if (phoneView) phoneView.textContent = user.phone || 'No registrado';

    // Preferencias
    renderPreferenceList('positiveView', user.preferences?.lookingFor || []);
    renderPreferenceList('negativeView', user.preferences?.notComfortableWith || []);

    // Sección verificación DNI
    updateDniSection(user);
}

function renderPreferenceList(elementId, items) {
    const ul = document.getElementById(elementId);
    if (!ul) return;
    if (!items.length) {
        ul.innerHTML = '<li>Sin preferencias registradas.</li>';
        return;
    }
    ul.innerHTML = items.map(item => `<li>${window.Utils.escapeHtml(item)}</li>`).join('');
}

function fillDistrictSelect() {
    const select = document.getElementById('districtInput');
    if (!select || !districts.length) return;
    select.innerHTML = districts.map(d =>
        `<option value="${d.name}" ${d.name === userData.district ? 'selected' : ''}>${window.Utils.escapeHtml(d.name)}</option>`
    ).join('');
}

// ── Foto de perfil ──────────────────────────────────────────────────────────
function setupPhotoUpload() {
    const photoInput = document.getElementById('photoInput');
    const profileImage = document.getElementById('profileImage');
    if (!photoInput) return;

    photoInput.addEventListener('change', async () => {
        const file = photoInput.files[0];
        if (!file) return;

        // Vista previa inmediata
        const reader = new FileReader();
        reader.onload = () => { profileImage.src = reader.result; };
        reader.readAsDataURL(file);

        try {
            const formData = new FormData();
            formData.append('profileImage', file);
            const res = await window.Api.upload('/users/me/profile-image', formData, { auth: true });
            userData.profileImage = res.profileImage;
            window.Utils.setImageWithFallback(profileImage, res.profileImage.url, window.Utils.USER_FALLBACK);
            showToast('Foto de perfil actualizada.');
        } catch (err) {
            alert('Error al subir foto: ' + err.message);
            window.Utils.setImageWithFallback(profileImage, userData.profileImage?.url, window.Utils.USER_FALLBACK);
        }
    });
}

// ── Edición principal (distrito, ocupación, bio) ────────────────────────────
function setupMainEdit() {
    const btnEdit = document.getElementById('btnEditMain');
    const btnSave = document.getElementById('btnSaveMain');
    const btnCancel = document.getElementById('btnCancelMain');
    const mainActions = document.getElementById('mainActions');
    const mainView = document.getElementById('mainView');
    const mainEdit = document.getElementById('mainEdit');

    if (!btnEdit) return;

    btnEdit.addEventListener('click', () => {
        document.getElementById('districtInput').value =
            document.getElementById('districtText').textContent.trim();
        document.getElementById('occupationInput').value =
            document.getElementById('occupationText').textContent.trim();
        document.getElementById('descriptionInput').value =
            document.getElementById('descriptionText').textContent.trim();

        fillDistrictSelect();
        mainView.classList.add('d-none');
        mainEdit.classList.remove('d-none');
        btnEdit.classList.add('d-none');
        mainActions.classList.remove('d-none');
    });

    btnCancel.addEventListener('click', () => {
        mainEdit.classList.add('d-none');
        mainView.classList.remove('d-none');
        mainActions.classList.add('d-none');
        btnEdit.classList.remove('d-none');
    });

    btnSave.addEventListener('click', async () => {
        const district = document.getElementById('districtInput').value.trim();
        const occupation = document.getElementById('occupationInput').value.trim();
        const bio = document.getElementById('descriptionInput').value.trim();

        if (!district || !occupation) {
            alert('Distrito y ocupación son obligatorios.');
            return;
        }

        try {
            const res = await window.Api.put('/users/me', { district, occupation, bio }, { auth: true });
            userData = { ...userData, ...res.user };

            document.getElementById('districtText').textContent = district;
            document.getElementById('occupationText').textContent = occupation;
            document.getElementById('descriptionText').textContent = bio;

            mainEdit.classList.add('d-none');
            mainView.classList.remove('d-none');
            mainActions.classList.add('d-none');
            btnEdit.classList.remove('d-none');
            showToast('Perfil actualizado.');
        } catch (err) {
            alert('Error al guardar: ' + err.message);
        }
    });
}

// ── Teléfono ────────────────────────────────────────────────────────────────
function setupPhoneEdit() {
    const btnEdit = document.getElementById('btnEditPhone');
    const btnSave = document.getElementById('btnSavePhone');
    const btnCancel = document.getElementById('btnCancelPhone');
    const view = document.getElementById('phoneView');
    const edit = document.getElementById('phoneEdit');
    const input = document.getElementById('phoneInput');

    if (!btnEdit) return;

    btnEdit.addEventListener('click', () => {
        input.value = userData.phone || '';
        view.classList.add('d-none');
        edit.classList.remove('d-none');
        btnEdit.classList.add('d-none');
    });

    btnCancel.addEventListener('click', () => {
        edit.classList.add('d-none');
        view.classList.remove('d-none');
        btnEdit.classList.remove('d-none');
    });

    btnSave.addEventListener('click', async () => {
        const phone = input.value.trim();
        if (!phone) {
            alert('Ingresa un número de teléfono.');
            return;
        }

        try {
            const res = await window.Api.put('/users/me', { phone }, { auth: true });
            userData.phone = phone;
            view.textContent = phone;
            edit.classList.add('d-none');
            view.classList.remove('d-none');
            btnEdit.classList.remove('d-none');
            showToast('Teléfono actualizado.');
        } catch (err) {
            alert('Error al guardar: ' + err.message);
        }
    });
}

// ── Contraseña ───────────────────────────────────────────────────────────────
function setupPasswordEdit() {
    const btnEdit = document.getElementById('btnEditPassword');
    const btnSave = document.getElementById('btnSavePassword');
    const btnCancel = document.getElementById('btnCancelPassword');
    const view = document.getElementById('passwordView');
    const edit = document.getElementById('passwordEdit');
    const newPwd = document.getElementById('newPassword');
    const confirmPwd = document.getElementById('confirmPassword');

    if (!btnEdit) return;

    btnEdit.addEventListener('click', () => {
        view.classList.add('d-none');
        edit.classList.remove('d-none');
        btnEdit.classList.add('d-none');
    });

    btnCancel.addEventListener('click', () => {
        newPwd.value = '';
        confirmPwd.value = '';
        edit.classList.add('d-none');
        view.classList.remove('d-none');
        btnEdit.classList.remove('d-none');
    });

    btnSave.addEventListener('click', async () => {
        if (newPwd.value.length < 8) {
            alert('La contraseña debe tener mínimo 8 caracteres.');
            return;
        }
        if (newPwd.value !== confirmPwd.value) {
            alert('Las contraseñas no coinciden.');
            return;
        }

        // Para cambiar contraseña necesitamos la actual. Pedirla via prompt simple.
        const currentPassword = prompt('Ingresa tu contraseña actual para confirmar el cambio:');
        if (!currentPassword) return;

        try {
            await window.Api.put('/users/me/password', {
                currentPassword,
                newPassword: newPwd.value,
            }, { auth: true });

            newPwd.value = '';
            confirmPwd.value = '';
            edit.classList.add('d-none');
            view.classList.remove('d-none');
            btnEdit.classList.remove('d-none');
            showToast('Contraseña actualizada.');
        } catch (err) {
            alert('Error: ' + err.message);
        }
    });
}

// ── Preferencias ─────────────────────────────────────────────────────────────
function setupPreferenceEdit(type) {
    const btnEdit = document.getElementById(`btnEdit${type}`);
    const btnSave = document.getElementById(`btnSave${type}`);
    const btnCancel = document.getElementById(`btnCancel${type}`);
    const view = document.getElementById(`${type.toLowerCase()}View`);
    const edit = document.getElementById(`${type.toLowerCase()}Edit`);
    const input = document.getElementById(`${type.toLowerCase()}Input`);

    if (!btnEdit) return;

    btnEdit.addEventListener('click', () => {
        const items = [...view.querySelectorAll('li')]
            .map(li => li.textContent.trim())
            .filter(t => t !== 'Sin preferencias registradas.');
        input.value = items.join('\n');
        view.classList.add('d-none');
        edit.classList.remove('d-none');
        btnEdit.classList.add('d-none');
    });

    btnCancel.addEventListener('click', () => {
        edit.classList.add('d-none');
        view.classList.remove('d-none');
        btnEdit.classList.remove('d-none');
    });

    btnSave.addEventListener('click', async () => {
        const values = input.value
            .split('\n')
            .map(v => v.trim())
            .filter(v => v !== '');

        if (!values.length) {
            alert('Agrega al menos una preferencia.');
            return;
        }

        const lookingFor = type === 'Positive'
            ? values
            : (userData.preferences?.lookingFor || []);
        const notComfortableWith = type === 'Negative'
            ? values
            : (userData.preferences?.notComfortableWith || []);

        try {
            const res = await window.Api.put('/users/me/preferences', { lookingFor, notComfortableWith }, { auth: true });
            userData.preferences = res.preferences;

            renderPreferenceList(`${type.toLowerCase()}View`, values);

            edit.classList.add('d-none');
            view.classList.remove('d-none');
            btnEdit.classList.remove('d-none');
            showToast('Preferencias actualizadas.');
        } catch (err) {
            alert('Error al guardar: ' + err.message);
        }
    });
}

// ── Verificación de DNI ───────────────────────────────────────────────────────
function updateDniSection(user) {
    const section = document.getElementById('dniVerificationSection');
    if (!section) return;

    const status = user.identityVerificationStatus;

    if (status === 'approved') {
        section.innerHTML = `
            <div class="alert alert-success">
                <i class="fa-solid fa-circle-check"></i>
                Tu identidad está verificada.
            </div>`;
    } else if (status === 'pending') {
        section.innerHTML = `
            <div class="alert alert-warning">
                <i class="fa-solid fa-clock"></i>
                Tu solicitud de verificación está siendo revisada.
            </div>`;
    } else {
        section.innerHTML = `
            <div class="mb-3">
                <p class="text-muted">Verifica tu identidad con tu DNI para generar más confianza.</p>
                <form id="dniVerificationForm">
                    <div class="mb-2">
                        <label class="form-label">Número de DNI</label>
                        <input type="text" id="dniInput" class="form-control" maxlength="8" placeholder="12345678">
                    </div>
                    <div class="mb-2">
                        <label class="form-label">Foto del DNI (parte delantera)</label>
                        <input type="file" id="dniFrontFile" class="form-control" accept="image/*">
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Selfie sosteniéndolo</label>
                        <input type="file" id="selfieFile" class="form-control" accept="image/*">
                    </div>
                    <button type="submit" class="btn btn-primary btn-sm">Enviar verificación</button>
                </form>
            </div>`;

        document.getElementById('dniVerificationForm').addEventListener('submit', submitDniVerification);
    }
}

function setupDniVerification() {
    // updateDniSection ya adjunta el evento si es necesario
    updateDniSection(userData);
}

async function submitDniVerification(e) {
    e.preventDefault();
    const dni = document.getElementById('dniInput').value.trim();
    const dniFile = document.getElementById('dniFrontFile').files[0];
    const selfieFile = document.getElementById('selfieFile').files[0];

    if (!dni || !dniFile || !selfieFile) {
        alert('Completa todos los campos de verificación.');
        return;
    }

    if (!/^\d{8}$/.test(dni)) {
        alert('El DNI debe tener exactamente 8 dígitos.');
        return;
    }

    const formData = new FormData();
    formData.append('dni', dni);
    formData.append('dniFrontImage', dniFile);
    formData.append('selfieWithDniImage', selfieFile);

    try {
        await window.Api.upload('/identity-verifications', formData, { auth: true });
        userData.identityVerificationStatus = 'pending';
        userData.dni = dni;
        updateDniSection(userData);
        showToast('Solicitud de verificación enviada. Será revisada pronto.');
    } catch (err) {
        alert('Error: ' + err.message);
    }
}

// ── Toast simple ─────────────────────────────────────────────────────────────
function showToast(msg) {
    const toast = document.createElement('div');
    toast.textContent = msg;
    toast.style.cssText = `
        position: fixed; bottom: 24px; right: 24px; z-index: 9999;
        background: #198754; color: #fff; padding: 12px 20px;
        border-radius: 8px; font-size: 14px; box-shadow: 0 4px 12px rgba(0,0,0,.2);
        animation: fadeIn .3s ease;
    `;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

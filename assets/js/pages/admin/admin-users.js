/**
 * Admin: gestión de usuarios.
 * GET /api/admin/users, PATCH /api/admin/users/:id/status
 */
document.addEventListener('DOMContentLoaded', async () => {
    if (!window.Auth.requireAuth()) return;
    await loadUsers();
});

async function loadUsers() {
    const container = document.getElementById('usersContainer');
    if (!container) return;
    container.innerHTML = `<tr><td colspan="6" class="text-center py-4"><div class="spinner-border spinner-border-sm"></div> Cargando...</td></tr>`;

    try {
        const res = await window.Api.get('/admin/users', { auth: true });
        const users = res.users || [];

        if (!users.length) {
            container.innerHTML = `<tr><td colspan="6" class="text-center text-muted py-4">No hay usuarios.</td></tr>`;
            return;
        }

        container.innerHTML = users.map(u => `
            <tr id="user-row-${u._id}">
                <td>${window.Utils.escapeHtml(u.firstName)} ${window.Utils.escapeHtml(u.lastName)}</td>
                <td>${window.Utils.escapeHtml(u.email)}</td>
                <td>${identityStatusBadge(u.identityVerificationStatus)}</td>
                <td>${u.isEmailVerified ? '<span class="badge bg-success">Sí</span>' : '<span class="badge bg-secondary">No</span>'}</td>
                <td>${u.isActive ? '<span class="badge bg-success">Activo</span>' : '<span class="badge bg-danger">Suspendido</span>'}</td>
                <td>
                    <button class="btn btn-sm ${u.isActive ? 'btn-outline-danger' : 'btn-outline-success'}"
                        onclick="toggleUserStatus('${u._id}', ${!u.isActive})">
                        ${u.isActive ? 'Suspender' : 'Activar'}
                    </button>
                </td>
            </tr>`).join('');
    } catch (err) {
        container.innerHTML = `<tr><td colspan="6" class="text-danger py-4">Error: ${err.message}</td></tr>`;
    }
}

window.toggleUserStatus = async function(id, isActive) {
    if (!confirm(`¿Estás seguro de ${isActive ? 'activar' : 'suspender'} este usuario?`)) return;
    try {
        await window.Api.request(`/admin/users/${id}/status`, {
            method: 'PATCH', body: { isActive }, auth: true,
        });
        await loadUsers();
    } catch (err) {
        alert('Error: ' + err.message);
    }
};

function identityStatusBadge(status) {
    const map = {
        not_submitted: '<span class="badge bg-light text-dark border">No enviado</span>',
        pending: '<span class="badge bg-warning text-dark">Pendiente</span>',
        approved: '<span class="badge bg-success">Aprobado</span>',
        rejected: '<span class="badge bg-danger">Rechazado</span>',
    };
    return map[status] || status;
}

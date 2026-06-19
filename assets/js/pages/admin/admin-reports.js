/**
 * Admin: gestión de reportes.
 * GET /api/admin/reports, PATCH /api/admin/reports/:id/status
 */
document.addEventListener('DOMContentLoaded', async () => {
    if (!window.Auth.requireAuth()) return;
    await loadReports();
});

async function loadReports() {
    const container = document.getElementById('reportsContainer');
    if (!container) return;
    container.innerHTML = `<tr><td colspan="5" class="text-center py-4"><div class="spinner-border spinner-border-sm"></div> Cargando...</td></tr>`;

    try {
        const res = await window.Api.get('/admin/reports', { auth: true });
        const reports = res.reports || [];

        if (!reports.length) {
            container.innerHTML = `<tr><td colspan="5" class="text-center text-muted py-4">No hay reportes.</td></tr>`;
            return;
        }

        container.innerHTML = reports.map(r => {
            const reporter = r.reporterId ? `${r.reporterId.firstName} ${r.reporterId.lastName}` : 'Desconocido';
            const reported = r.reportedUserId
                ? `Usuario: ${r.reportedUserId.firstName} ${r.reportedUserId.lastName}`
                : r.reportedRoomId
                    ? `Habitación: ${r.reportedRoomId.title}`
                    : 'No especificado';
            const statusBadge = reportStatusBadge(r.status);
            const date = new Date(r.createdAt).toLocaleDateString('es-PE');

            const actions = r.status === 'pending' ? `
                <div class="d-flex gap-1">
                    <button class="btn btn-sm btn-success" onclick="updateReportStatus('${r._id}', 'reviewed')">Revisado</button>
                    <button class="btn btn-sm btn-secondary" onclick="updateReportStatus('${r._id}', 'dismissed')">Desestimar</button>
                </div>` : '—';

            return `
            <tr>
                <td>${window.Utils.escapeHtml(reporter)}</td>
                <td>${window.Utils.escapeHtml(reported)}</td>
                <td class="small">${window.Utils.escapeHtml(r.description)}</td>
                <td>${statusBadge}</td>
                <td>${actions}</td>
            </tr>`;
        }).join('');
    } catch (err) {
        container.innerHTML = `<tr><td colspan="5" class="text-danger py-4">Error: ${err.message}</td></tr>`;
    }
}

window.updateReportStatus = async function(id, status) {
    try {
        await window.Api.request(`/admin/reports/${id}/status`, {
            method: 'PATCH', body: { status }, auth: true,
        });
        await loadReports();
    } catch (err) {
        alert('Error: ' + err.message);
    }
};

function reportStatusBadge(status) {
    const map = {
        pending: '<span class="badge bg-warning text-dark">Pendiente</span>',
        reviewed: '<span class="badge bg-success">Revisado</span>',
        dismissed: '<span class="badge bg-secondary">Desestimado</span>',
    };
    return map[status] || status;
}

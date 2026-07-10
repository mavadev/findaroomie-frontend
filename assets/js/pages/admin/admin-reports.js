/**
 * Admin: gestión de reportes.
 * GET /api/admin/reports
 * PATCH /api/admin/reports/:id/status
 * PATCH /api/admin/users/:id/status
 */

document.addEventListener('DOMContentLoaded', async () => {
	if (!window.Auth.requireAuth()) return;

	await loadReports();
});

async function loadReports() {
	const container = document.getElementById('reportsContainer');

	if (!container) return;

	container.innerHTML = `
		<tr>
			<td colspan="6" class="text-center py-4">
				<div class="spinner-border spinner-border-sm"></div>
				Cargando...
			</td>
		</tr>
	`;

	try {
		const res = await window.Api.get('/admin/reports', { auth: true });
		const reports = res.reports || [];

		if (!reports.length) {
			container.innerHTML = `
				<tr>
					<td colspan="6" class="text-center text-muted py-4">
						No hay reportes.
					</td>
				</tr>
			`;
			return;
		}

		container.innerHTML = reports.map(report => renderReportRow(report)).join('');
	} catch (err) {
		container.innerHTML = `
			<tr>
				<td colspan="6" class="text-danger py-4">
					Error: ${window.Utils.escapeHtml(err.message)}
				</td>
			</tr>
		`;
	}
}

function renderReportRow(report) {
	const reporter = report.reporterId;
	const reportedUser = report.reportedUserId;
	const reportedRoom = report.reportedRoomId;

	const reporterName = reporter ? `${reporter.firstName} ${reporter.lastName}` : 'Desconocido';

	const reporterHtml = reporter
		? `
			<a
				href="/pages/profile/profile.html?id=${reporter._id}"
				class="user-link">
				${window.Utils.escapeHtml(reporterName)}
			</a>
			<br>
			<span class="text-muted small">${window.Utils.escapeHtml(reporter.email || '')}</span>
		`
		: 'Desconocido';

	let reportedHtml = 'No especificado';

	if (reportedUser) {
		const reportedName = `${reportedUser.firstName} ${reportedUser.lastName}`;

		reportedHtml = `
			<a
				href="/pages/profile/profile.html?id=${reportedUser._id}"
				class="user-link">
				${window.Utils.escapeHtml(reportedName)}
			</a>
			<br>
			<span class="text-muted small">${window.Utils.escapeHtml(reportedUser.email || '')}</span>
		`;
	} else if (reportedRoom) {
		reportedHtml = `
			<span class="fw-bold">
				${window.Utils.escapeHtml(reportedRoom.title)}
			</span>
			<br>
			<span class="text-muted small">Habitación reportada</span>
		`;
	}

	const evidenceHtml = renderEvidence(report.evidence);
	const statusBadge = reportStatusBadge(report.status);
	const actions = renderActions(report);

	return `
		<tr>
			<td>${reporterHtml}</td>
			<td>${reportedHtml}</td>
			<td class="small report-description">
				${window.Utils.escapeHtml(report.description || 'Sin descripción')}
			</td>
			<td>${evidenceHtml}</td>
			<td>${statusBadge}</td>
			<td>${actions}</td>
		</tr>
	`;
}

function renderEvidence(evidence) {
	if (!evidence?.url) {
		return `<span class="text-muted small">Sin evidencia</span>`;
	}

	const fileUrl = evidence.url;
	const isPdf = fileUrl.toLowerCase().includes('.pdf');

	if (isPdf) {
		return `
			<a
				href="${fileUrl}"
				target="_blank"
				class="btn btn-sm btn-outline-secondary">
				<i class="fa-regular fa-file-pdf"></i>
				Ver PDF
			</a>
		`;
	}

	return `
		<a
			href="${fileUrl}"
			target="_blank"
			class="evidence-link">
			<img
				src="${fileUrl}"
				alt="Evidencia del reporte"
				class="evidence-img">
		</a>
	`;
}

function renderActions(report) {
	const reportedUserId = report.reportedUserId?._id;

	if (report.status !== 'pending') {
		if (report.reportedUserId && report.reportedUserId.isActive === false) {
			return `
				<span class="badge bg-danger">
					<i class="fa-solid fa-user-slash"></i>
					Usuario suspendido
				</span>
			`;
		}

		if (report.status === 'dismissed') {
			return `
				<span class="text-muted small">
					Reporte descartado
				</span>
			`;
		}

		return `
			<span class="text-muted small">
				Reporte revisado
			</span>
		`;
	}

	return `
		<div class="report-actions">
			<button
				class="btn btn-sm btn-success"
				onclick="updateReportStatus('${report._id}', 'reviewed')">
				Marcar revisado
			</button>

			${
				reportedUserId
					? `
					<button
						class="btn btn-sm btn-outline-danger"
						onclick="suspendReportedUser('${reportedUserId}', '${report._id}')">
						Suspender usuario
					</button>
				`
					: ''
			}

			<button
				class="btn btn-sm btn-secondary"
				onclick="updateReportStatus('${report._id}', 'dismissed')">
				Descartar
			</button>
		</div>
	`;
}

window.updateReportStatus = async function (id, status) {
	const message = status === 'reviewed' ? '¿Marcar este reporte como revisado?' : '¿Descartar este reporte?';

	if (!confirm(message)) return;

	try {
		await window.Api.request(`/admin/reports/${id}/status`, {
			method: 'PATCH',
			body: { status },
			auth: true,
		});

		await loadReports();
	} catch (err) {
		alert('Error: ' + err.message);
	}
};

window.suspendReportedUser = async function (userId, reportId) {
	if (!confirm('¿Seguro que deseas suspender a este usuario reportado?')) return;

	try {
		await window.Api.request(`/admin/users/${userId}/status`, {
			method: 'PATCH',
			body: { isActive: false },
			auth: true,
		});

		await window.Api.request(`/admin/reports/${reportId}/status`, {
			method: 'PATCH',
			body: { status: 'reviewed' },
			auth: true,
		});

		alert('Usuario suspendido y reporte marcado como revisado.');

		await loadReports();
	} catch (err) {
		alert('Error al suspender usuario: ' + err.message);
	}
};

function reportStatusBadge(status) {
	const map = {
		pending: '<span class="badge bg-warning text-dark">Pendiente</span>',
		reviewed: '<span class="badge bg-success">Revisado</span>',
		dismissed: '<span class="badge bg-secondary">Descartado</span>',
	};

	return map[status] || status;
}

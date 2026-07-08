const API_URL = 'http://localhost:4000/api';

document.addEventListener('DOMContentLoaded', async () => {
	if (!window.Auth.requireAuth()) return;

	await loadDashboardData();
});

async function loadDashboardData() {
	try {
		const [usersData, roomsData] = await Promise.all([
			window.Api.get('/admin/users', { auth: true }),
			fetch(`${API_URL}/rooms`).then(res => res.json()),
		]);

		const users = usersData.users || [];
		const rooms = roomsData.rooms || roomsData || [];

		renderSummary(users, rooms);
		renderUsersChart(users);
		renderRoomsByDistrictChart(rooms);
	} catch (error) {
		console.error('Error cargando dashboard:', error);
	}
}

function renderSummary(users, rooms) {
	document.getElementById('totalUsers').textContent = users.length;
	document.getElementById('totalRooms').textContent = rooms.length;
}

function renderUsersChart(users) {
	const months = getLastSixMonths();
	const usersByMonth = months.map(month => {
		return users.filter(user => {
			const date = new Date(user.createdAt);
			const key = `${date.getFullYear()}-${date.getMonth()}`;
			return key === month.key;
		}).length;
	});

	const ctx = document.getElementById('usersChart');

	new Chart(ctx, {
		type: 'line',
		data: {
			labels: months.map(month => month.label),
			datasets: [
				{
					label: 'Usuarios registrados',
					data: usersByMonth,
					borderWidth: 3,
					tension: 0.35,
					fill: true,
				},
			],
		},
		options: {
			responsive: true,
			plugins: {
				legend: {
					display: false,
				},
			},
			scales: {
				y: {
					beginAtZero: true,
					ticks: {
						precision: 0,
					},
				},
			},
		},
	});
}

function renderRoomsByDistrictChart(rooms) {
	const districtCounts = {};

	rooms.forEach(room => {
		const district = room.location?.district?.name || 'Sin distrito';

		if (!districtCounts[district]) {
			districtCounts[district] = 0;
		}

		districtCounts[district]++;
	});

	const labels = Object.keys(districtCounts);
	const values = Object.values(districtCounts);

	const ctx = document.getElementById('roomsByDistrictChart');

	new Chart(ctx, {
		type: 'bar',
		data: {
			labels,
			datasets: [
				{
					label: 'Habitaciones publicadas',
					data: values,
					borderWidth: 1,
				},
			],
		},
		options: {
			responsive: true,
			plugins: {
				legend: {
					display: false,
				},
			},
			scales: {
				y: {
					beginAtZero: true,
					ticks: {
						precision: 0,
					},
				},
			},
		},
	});
}

function getLastSixMonths() {
	const months = [];
	const formatter = new Intl.DateTimeFormat('es-PE', {
		month: 'short',
	});

	const today = new Date();

	for (let i = 5; i >= 0; i--) {
		const date = new Date(today.getFullYear(), today.getMonth() - i, 1);

		months.push({
			key: `${date.getFullYear()}-${date.getMonth()}`,
			label: formatter.format(date),
		});
	}

	return months;
}

let categoryChart;

async function loadHomeData() {
    const status = document.getElementById('home-status');
    const featured = document.getElementById('featured-spots');

    try {
        const response = await fetch('/api/spots');
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Unable to load locations.');

        const libraryCount = data.spots.filter((spot) => spot.category === 'library').length;
        const cafeCount = data.spots.filter((spot) => spot.category === 'cafe').length;
        drawCategoryChart(libraryCount, cafeCount);

        featured.innerHTML = '';
        data.spots.slice(0, 5).forEach((spot) => {
            const row = document.createElement('div');
            row.className = 'featured-item';
            const name = document.createElement('strong');
            const category = document.createElement('span');
            name.textContent = spot.name;
            category.textContent = spot.category;
            row.append(name, category);
            featured.appendChild(row);
        });

        status.textContent = `${data.spots.length} locations loaded from ${data.source}.`;
    } catch (error) {
        status.textContent = error.message;
        featured.textContent = 'Locations could not be loaded.';
    }
}

function drawCategoryChart(libraries, cafes) {
    const context = document.getElementById('category-chart');
    categoryChart = new Chart(context, {
        type: 'doughnut',
        data: {
            labels: ['Libraries', 'Cafes'],
            datasets: [{
                data: [libraries, cafes],
                backgroundColor: ['#234d35', '#d66b3d'],
                borderColor: '#fffdf7',
                borderWidth: 5
            }]
        },
        options: {
            maintainAspectRatio: false,
            plugins: { legend: { position: 'bottom' } }
        }
    });
}

document.addEventListener('DOMContentLoaded', loadHomeData);

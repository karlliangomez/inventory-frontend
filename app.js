// Security Check: Redirect to login if no token exists
if (!localStorage.getItem("jwtToken")) {
    window.location.href = "index.html";
}

function logout() {
    localStorage.removeItem("jwtToken");
    window.location.href = "index.html";
}

// Navigation Logic
function showSection(section) {
    const overview = document.getElementById('overview-section');
    const tableTitle = document.getElementById('table-title');
    const title = document.getElementById('section-title');
    const desc = document.getElementById('section-desc');

    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    
    if (section === 'supplies') {
        overview.classList.add('hidden');
        document.getElementById('nav-supplies').classList.add('active');
        tableTitle.innerText = "All Supplies Management";
        title.innerText = "Supplies Management";
        desc.innerText = "Add, edit, or remove items from inventory";
    } else {
        overview.classList.remove('hidden');
        document.getElementById('nav-overview').classList.add('active');
        tableTitle.innerText = "Recent Activity";
        title.innerText = "Dashboard";
        desc.innerText = "Overview of your office supplies";
    }
    refreshTable();
}

// Table Rendering
async function refreshTable() {
    const supplies = await getSupplies();
    const tbody = document.getElementById('inventory-table-body');
    if(!tbody) return;
    
    tbody.innerHTML = '';
    let totalStock = 0;
    let lowStockCount = 0;

    supplies.forEach(item => {
        const { item_name, category, quantity, unit, min_threshold } = item.attributes;
        const id = item.id;
        const threshold = min_threshold || 5;
        const isLow = quantity <= threshold;

        totalStock += quantity;
        if (isLow) lowStockCount++;

        tbody.innerHTML += `
            <tr class="hover:bg-gray-50 transition">
                <td class="p-4 font-semibold text-gray-700">${item_name}</td>
                <td class="p-4 text-gray-500">${category}</td>
                <td class="p-4 ${isLow ? 'text-orange-600 font-bold' : ''}">${quantity}</td>
                <td class="p-4 text-gray-400 text-sm">${unit}</td>
                <td class="p-4 text-right">
                    <button onclick="editUI(${id}, '${item_name}', '${category}', ${quantity}, '${unit}', ${threshold})" class="text-blue-600 mr-3">Edit</button>
                    <button onclick="deleteUI(${id})" class="text-red-400">Delete</button>
                </td>
            </tr>
        `;
    });

    if(document.getElementById('stat-total')) {
        document.getElementById('stat-total').innerText = supplies.length;
        document.getElementById('stat-stock').innerText = totalStock;
        document.getElementById('stat-low').innerText = lowStockCount;
    }
}

// Modal Form Submission
document.getElementById('item-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('edit-id').value;
    const payload = {
        item_name: document.getElementById('m-name').value,
        category: document.getElementById('m-category').value,
        quantity: parseInt(document.getElementById('m-qty').value),
        unit: document.getElementById('m-unit').value,
        min_threshold: parseInt(document.getElementById('m-threshold').value)
    };

    const success = id ? await updateSupply(id, payload) : await addSupply(payload);
    if (success) { closeModal(); refreshTable(); }
});

// UI Helper Functions
function openModal() {
    document.getElementById('item-form').reset();
    document.getElementById('edit-id').value = '';
    document.getElementById('modal-header').innerText = "Add New Supply";
    document.getElementById('item-modal').classList.remove('hidden');
}

function closeModal() { document.getElementById('item-modal').classList.add('hidden'); }

function editUI(id, name, cat, qty, unit, threshold) {
    openModal();
    document.getElementById('modal-header').innerText = "Edit Supply";
    document.getElementById('edit-id').value = id;
    document.getElementById('m-name').value = name;
    document.getElementById('m-category').value = cat;
    document.getElementById('m-qty').value = qty;
    document.getElementById('m-unit').value = unit;
    document.getElementById('m-threshold').value = threshold;
}

async function deleteUI(id) {
    if (confirm("Delete this item?")) {
        if (await deleteSupply(id)) refreshTable();
    }
}

// Run refresh on load
refreshTable();
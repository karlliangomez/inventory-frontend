if (!localStorage.getItem("jwtToken")) window.location.href = "index.html";

function logout() { localStorage.removeItem("jwtToken"); window.location.href = "index.html"; }

let currentTab = 'overview';

function showSection(section) {
    currentTab = section;
    const table = document.getElementById('inventory-table');
    const overview = document.getElementById('overview-section');
    
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));

    if (section === 'supplies') {
        overview.classList.add('hidden');
        table.classList.add('show-actions'); // SHOWS THE COLUMN
        document.getElementById('nav-supplies').classList.add('active');
        document.getElementById('section-title').innerText = "Supplies Management";
    } else {
        overview.classList.remove('hidden');
        table.classList.remove('show-actions'); // HIDES THE COLUMN
        document.getElementById('nav-overview').classList.add('active');
        document.getElementById('section-title').innerText = "Dashboard";
    }
    refreshTable();
}

async function refreshTable() {
    const supplies = await getSupplies();
    const tbody = document.getElementById('inventory-table-body');
    tbody.innerHTML = '';

    let totalStock = 0, lowCount = 0;

    supplies.forEach(item => {
        const data = item.attributes || item;
        const id = item.id;
        const isLow = data.quantity <= (data.min_threshold || 5);
        
        totalStock += (data.quantity || 0);
        if (isLow) lowCount++;

        // We use data-attributes to avoid breaking the onclick with quotes
        tbody.innerHTML += `
            <tr>
                <td class="p-4 font-medium">${data.item_name}</td>
                <td class="p-4 text-gray-500">${data.category}</td>
                <td class="p-4">${data.quantity}</td>
                <td class="p-4 text-gray-400 text-sm">${data.unit}</td>
                <td class="p-4 text-right column-action">
                    <button onclick="prepareEdit(${id})" class="text-blue-600 mr-2">Edit</button>
                    <button onclick="handleDelete(${id})" class="text-red-400">Delete</button>
                </td>
            </tr>
        `;
        // Store the data on the window so prepareEdit can find it easily
        window[`item_${id}`] = data;
    });

    document.getElementById('stat-total').innerText = supplies.length;
    document.getElementById('stat-stock').innerText = totalStock;
    document.getElementById('stat-low').innerText = lowCount;
}

// Fixed Edit function: Finds the data in the stored window object
function prepareEdit(id) {
    const data = window[`item_${id}`];
    openModal();
    document.getElementById('modal-header').innerText = "Edit Item";
    document.getElementById('edit-id').value = id;
    document.getElementById('m-name').value = data.item_name;
    document.getElementById('m-category').value = data.category;
    document.getElementById('m-qty').value = data.quantity;
    document.getElementById('m-unit').value = data.unit;
    document.getElementById('m-threshold').value = data.min_threshold;
}

// Update these specific functions in app.js:

async function handleDelete(id) {
    if (confirm("Are you sure you want to delete this item?")) {
        const success = await deleteSupply(id);
        if (success) {
            // Wait for the table to fetch the NEW list from the server
            await refreshTable(); 
            alert("Deleted successfully!");
        } else {
            alert("Failed to delete. Check Strapi Permissions for 'Delete'.");
        }
    }
}

// Fixed Form Submission Logic
document.getElementById('item-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const id = document.getElementById('edit-id').value;
    const payload = {
        item_name: document.getElementById('m-name').value,
        category: document.getElementById('m-category').value,
        quantity: parseInt(document.getElementById('m-qty').value),
        unit: document.getElementById('m-unit').value,
        min_threshold: parseInt(document.getElementById('m-threshold').value)
    };

    let success;
    if (id) {
        // We have an ID, so we are editing an existing item
        success = await updateSupply(id, payload);
    } else {
        // No ID, so we are creating a new item
        success = await addSupply(payload);
    }

    if (success) {
        closeModal();
        await refreshTable(); // Ensure this is awaited!
    } else {
        alert("Error: Could not save data to server.");
    }
});

function openModal() { document.getElementById('item-modal').classList.remove('hidden'); }
function closeModal() { document.getElementById('item-modal').classList.add('hidden'); document.getElementById('item-form').reset(); }

refreshTable();
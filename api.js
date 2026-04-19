const API_URL = "http://localhost:1337/api";

function getToken() {
    return localStorage.getItem("jwtToken");
}

async function getSupplies() {
    const response = await fetch(`${API_URL}/supplies`, {
        headers: { Authorization: `Bearer ${getToken()}` }
    });
    const result = await response.json();
    return result.data || [];
}

async function addSupply(data) {
    const response = await fetch(`${API_URL}/supplies`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${getToken()}`,
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ data })
    });
    return response.ok;
}

async function updateSupply(id, data) {
    const response = await fetch(`${API_URL}/supplies/${id}`, {
        method: "PUT",
        headers: {
            Authorization: `Bearer ${getToken()}`,
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ data })
    });
    return response.ok;
}

async function deleteSupply(id) {
    const response = await fetch(`${API_URL}/supplies/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${getToken()}` }
    });
    return response.ok;
}
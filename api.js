const API_URL = "http://localhost:1337/api";

function getToken() { return localStorage.getItem("jwtToken"); }

async function getSupplies() {
    try {
        const response = await fetch(`${API_URL}/supplies`, {
            headers: { Authorization: `Bearer ${getToken()}` }
        });
        const result = await response.json();
        return result.data || [];
    } catch (err) { return []; }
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

// Replace your existing functions in api.js with these:

async function updateSupply(id, payload) {
    try {
        const response = await fetch(`${API_URL}/supplies/${id}`, {
            method: "PUT",
            headers: {
                "Authorization": `Bearer ${getToken()}`,
                "Content-Type": "application/json"
            },
            // CRITICAL: Strapi v4/v5 MUST have the "data" wrapper
            body: JSON.stringify({ data: payload }) 
        });
        const result = await response.json();
        console.log("Update Response:", result); // Debugging
        return response.ok;
    } catch (err) {
        console.error("Update Error:", err);
        return false;
    }
}

async function deleteSupply(id) {
    try {
        const response = await fetch(`${API_URL}/supplies/${id}`, {
            method: "DELETE",
            headers: {
                "Authorization": `Bearer ${getToken()}`
            }
        });
        return response.ok;
    } catch (err) {
        console.error("Delete Error:", err);
        return false;
    }
}
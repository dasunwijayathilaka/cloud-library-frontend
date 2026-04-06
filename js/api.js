/**
 * API Module - All requests go through the API Gateway
 *
 * IMPORTANT: Change GATEWAY_URL to your deployed API Gateway URL.
 * For local development: http://localhost:8080
 * For GCP deployment:    http://<YOUR_LOAD_BALANCER_IP>
 */
const GATEWAY_URL = 'http://localhost:8080';

// ==================== MEMBER API ====================

async function getMembers() {
    const res = await fetch(`${GATEWAY_URL}/members`);
    if (!res.ok) throw new Error('Failed to fetch members');
    return res.json();
}

async function getMember(id) {
    const res = await fetch(`${GATEWAY_URL}/members/${id}`);
    if (!res.ok) throw new Error('Failed to fetch member');
    return res.json();
}

async function createMember(data) {
    const res = await fetch(`${GATEWAY_URL}/members`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    if (!res.ok) {
        const err = await res.text();
        throw new Error(err || 'Failed to create member');
    }
    return res.json();
}

async function updateMember(id, data) {
    const res = await fetch(`${GATEWAY_URL}/members/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to update member');
    return res.json();
}

async function deleteMember(id) {
    const res = await fetch(`${GATEWAY_URL}/members/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete member');
    return res.json();
}

// ==================== BOOK API ====================

async function getBooks() {
    const res = await fetch(`${GATEWAY_URL}/books`);
    if (!res.ok) throw new Error('Failed to fetch books');
    return res.json();
}

async function createBook(data) {
    const res = await fetch(`${GATEWAY_URL}/books`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to create book');
    return res.json();
}

async function updateBook(id, data) {
    const res = await fetch(`${GATEWAY_URL}/books/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to update book');
    return res.json();
}

async function deleteBook(id) {
    const res = await fetch(`${GATEWAY_URL}/books/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete book');
    return res.json();
}

async function uploadBookCover(bookId, file) {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${GATEWAY_URL}/books/${bookId}/cover`, {
        method: 'POST',
        body: formData
    });
    if (!res.ok) throw new Error('Failed to upload cover');
    return res.json();
}

// ==================== BORROWING API ====================

async function getBorrowings() {
    const res = await fetch(`${GATEWAY_URL}/borrowings`);
    if (!res.ok) throw new Error('Failed to fetch borrowings');
    return res.json();
}

async function createBorrowing(data) {
    const res = await fetch(`${GATEWAY_URL}/borrowings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to create borrowing');
    return res.json();
}

async function returnBorrowing(id) {
    const res = await fetch(`${GATEWAY_URL}/borrowings/${id}/return`, { method: 'PUT' });
    if (!res.ok) throw new Error('Failed to return book');
    return res.json();
}

async function deleteBorrowing(id) {
    const res = await fetch(`${GATEWAY_URL}/borrowings/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete borrowing');
    return res.json();
}

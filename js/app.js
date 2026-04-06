/**
 * App Module - UI logic for Cloud Library Management System
 */

// ==================== TAB NAVIGATION ====================

function showTab(tab) {
    document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(el => el.classList.remove('active'));

    document.getElementById(tab + '-tab').classList.add('active');
    event.target.classList.add('active');

    // Reload data when switching tabs
    if (tab === 'members') loadMembers();
    if (tab === 'books') loadBooks();
    if (tab === 'borrowings') loadBorrowings();
}

// ==================== MEMBERS ====================

async function loadMembers() {
    const container = document.getElementById('members-list');
    container.innerHTML = '<p class="loading">Loading members...</p>';
    try {
        const members = await getMembers();
        if (members.length === 0) {
            container.innerHTML = '<p class="loading">No members yet. Add one above.</p>';
            return;
        }
        container.innerHTML = members.map(m => `
            <div class="card">
                <div class="card-info">
                    <h4>${m.name}</h4>
                    <p>Email: ${m.email}</p>
                    <p>Phone: ${m.phone || 'N/A'} | Address: ${m.address || 'N/A'}</p>
                    <p style="font-size:0.8em;color:#999;">ID: ${m.id}</p>
                </div>
                <div class="card-actions">
                    <button class="btn-edit" onclick='editMember(${JSON.stringify(m)})'>Edit</button>
                    <button class="btn-danger" onclick="removeMember(${m.id})">Delete</button>
                </div>
            </div>
        `).join('');
    } catch (err) {
        container.innerHTML = '<p class="error">Failed to load members. Is the API Gateway running?</p>';
        console.error(err);
    }
}

async function saveMember() {
    const id = document.getElementById('member-id').value;
    const data = {
        name: document.getElementById('member-name').value,
        email: document.getElementById('member-email').value,
        phone: document.getElementById('member-phone').value,
        address: document.getElementById('member-address').value
    };

    if (!data.name || !data.email) {
        alert('Name and Email are required');
        return;
    }

    try {
        if (id) {
            await updateMember(id, data);
        } else {
            await createMember(data);
        }
        clearMemberForm();
        loadMembers();
    } catch (err) {
        alert('Error saving member: ' + err.message);
    }
}

function editMember(member) {
    document.getElementById('member-id').value = member.id;
    document.getElementById('member-name').value = member.name;
    document.getElementById('member-email').value = member.email;
    document.getElementById('member-phone').value = member.phone || '';
    document.getElementById('member-address').value = member.address || '';
    document.getElementById('member-form-title').textContent = 'Edit Member';
}

async function removeMember(id) {
    if (!confirm('Delete this member?')) return;
    try {
        await deleteMember(id);
        loadMembers();
    } catch (err) {
        alert('Error deleting member: ' + err.message);
    }
}

function clearMemberForm() {
    document.getElementById('member-id').value = '';
    document.getElementById('member-name').value = '';
    document.getElementById('member-email').value = '';
    document.getElementById('member-phone').value = '';
    document.getElementById('member-address').value = '';
    document.getElementById('member-form-title').textContent = 'Add New Member';
}

// ==================== BOOKS ====================

let currentUploadBookId = null;

async function loadBooks() {
    const container = document.getElementById('books-list');
    container.innerHTML = '<p class="loading">Loading books...</p>';
    try {
        const books = await getBooks();
        if (books.length === 0) {
            container.innerHTML = '<p class="loading">No books yet. Add one above.</p>';
            return;
        }
        container.innerHTML = books.map(b => `
            <div class="card">
                <div style="display:flex;align-items:center;">
                    ${b.coverImageUrl ? `<img src="${b.coverImageUrl}" class="cover-thumb" alt="Cover">` : ''}
                    <div class="card-info">
                        <h4>${b.title}</h4>
                        <p>Author: ${b.author} | ISBN: ${b.isbn || 'N/A'}</p>
                        <p>Category: ${b.category || 'N/A'} | Qty: ${b.quantity}</p>
                        <p style="font-size:0.8em;color:#999;">ID: ${b.id}</p>
                    </div>
                </div>
                <div class="card-actions">
                    <button class="btn-upload" onclick="showCoverUpload('${b.id}', '${b.title}')">Cover</button>
                    <button class="btn-edit" onclick='editBook(${JSON.stringify(b)})'>Edit</button>
                    <button class="btn-danger" onclick="removeBook('${b.id}')">Delete</button>
                </div>
            </div>
        `).join('');
    } catch (err) {
        container.innerHTML = '<p class="error">Failed to load books. Is the API Gateway running?</p>';
        console.error(err);
    }
}

async function saveBook() {
    const id = document.getElementById('book-id').value;
    const data = {
        title: document.getElementById('book-title').value,
        author: document.getElementById('book-author').value,
        isbn: document.getElementById('book-isbn').value,
        category: document.getElementById('book-category').value,
        quantity: parseInt(document.getElementById('book-quantity').value) || 1
    };

    if (!data.title || !data.author) {
        alert('Title and Author are required');
        return;
    }

    try {
        if (id) {
            await updateBook(id, data);
        } else {
            await createBook(data);
        }
        clearBookForm();
        loadBooks();
    } catch (err) {
        alert('Error saving book: ' + err.message);
    }
}

function editBook(book) {
    document.getElementById('book-id').value = book.id;
    document.getElementById('book-title').value = book.title;
    document.getElementById('book-author').value = book.author;
    document.getElementById('book-isbn').value = book.isbn || '';
    document.getElementById('book-category').value = book.category || '';
    document.getElementById('book-quantity').value = book.quantity;
    document.getElementById('book-form-title').textContent = 'Edit Book';
}

function showCoverUpload(bookId, bookTitle) {
    currentUploadBookId = bookId;
    document.getElementById('cover-upload-section').style.display = 'block';
    document.getElementById('cover-upload-book-name').textContent = 'Book: ' + bookTitle;
    document.getElementById('cover-file').value = '';
}

async function uploadCover() {
    const fileInput = document.getElementById('cover-file');
    if (!fileInput.files[0]) {
        alert('Please select an image file');
        return;
    }
    try {
        await uploadBookCover(currentUploadBookId, fileInput.files[0]);
        document.getElementById('cover-upload-section').style.display = 'none';
        loadBooks();
        alert('Cover image uploaded successfully!');
    } catch (err) {
        alert('Error uploading cover: ' + err.message);
    }
}

async function removeBook(id) {
    if (!confirm('Delete this book?')) return;
    try {
        await deleteBook(id);
        loadBooks();
    } catch (err) {
        alert('Error deleting book: ' + err.message);
    }
}

function clearBookForm() {
    document.getElementById('book-id').value = '';
    document.getElementById('book-title').value = '';
    document.getElementById('book-author').value = '';
    document.getElementById('book-isbn').value = '';
    document.getElementById('book-category').value = '';
    document.getElementById('book-quantity').value = '1';
    document.getElementById('book-form-title').textContent = 'Add New Book';
}

// ==================== BORROWINGS ====================

async function loadBorrowings() {
    const container = document.getElementById('borrowings-list');
    container.innerHTML = '<p class="loading">Loading borrowings...</p>';

    // Also populate dropdowns
    try {
        const [members, books] = await Promise.all([getMembers(), getBooks()]);
        const memberSelect = document.getElementById('borrow-member');
        memberSelect.innerHTML = '<option value="">-- Select Member --</option>' +
            members.map(m => `<option value="${m.id}" data-name="${m.name}">${m.name} (${m.email})</option>`).join('');

        const bookSelect = document.getElementById('borrow-book');
        bookSelect.innerHTML = '<option value="">-- Select Book --</option>' +
            books.filter(b => b.quantity > 0).map(b => `<option value="${b.id}" data-title="${b.title}">${b.title} by ${b.author} (Qty: ${b.quantity})</option>`).join('');
    } catch (err) {
        console.error('Failed to load dropdowns', err);
    }

    try {
        const borrowings = await getBorrowings();
        if (borrowings.length === 0) {
            container.innerHTML = '<p class="loading">No borrowing records yet.</p>';
            return;
        }
        container.innerHTML = borrowings.map(b => {
            const statusClass = b.status === 'RETURNED' ? 'status-returned' : 'status-borrowed';
            const borrowDate = b.borrowDate ? new Date(b.borrowDate).toLocaleDateString() : 'N/A';
            const dueDate = b.dueDate ? new Date(b.dueDate).toLocaleDateString() : 'N/A';
            const returnDate = b.returnDate ? new Date(b.returnDate).toLocaleDateString() : '-';

            return `
                <div class="card">
                    <div class="card-info">
                        <h4>${b.bookTitle || 'Unknown Book'}</h4>
                        <p>Borrowed by: ${b.memberName || 'Unknown'} (Member ID: ${b.memberId})</p>
                        <p>Borrowed: ${borrowDate} | Due: ${dueDate} | Returned: ${returnDate}</p>
                        <span class="status-badge ${statusClass}">${b.status}</span>
                    </div>
                    <div class="card-actions">
                        ${b.status === 'BORROWED' ? `<button class="btn-success" onclick="returnBookAction('${b.id}')">Return</button>` : ''}
                        <button class="btn-danger" onclick="removeBorrowing('${b.id}')">Delete</button>
                    </div>
                </div>
            `;
        }).join('');
    } catch (err) {
        container.innerHTML = '<p class="error">Failed to load borrowings. Is the API Gateway running?</p>';
        console.error(err);
    }
}

async function borrowBook() {
    const memberSelect = document.getElementById('borrow-member');
    const bookSelect = document.getElementById('borrow-book');

    const memberId = memberSelect.value;
    const bookId = bookSelect.value;

    if (!memberId || !bookId) {
        alert('Please select both a member and a book');
        return;
    }

    const memberName = memberSelect.options[memberSelect.selectedIndex].getAttribute('data-name');
    const bookTitle = bookSelect.options[bookSelect.selectedIndex].getAttribute('data-title');

    try {
        await createBorrowing({
            memberId: parseInt(memberId),
            memberName: memberName,
            bookId: bookId,
            bookTitle: bookTitle
        });
        loadBorrowings();
        alert('Book borrowed successfully!');
    } catch (err) {
        alert('Error borrowing book: ' + err.message);
    }
}

async function returnBookAction(id) {
    if (!confirm('Mark this book as returned?')) return;
    try {
        await returnBorrowing(id);
        loadBorrowings();
    } catch (err) {
        alert('Error returning book: ' + err.message);
    }
}

async function removeBorrowing(id) {
    if (!confirm('Delete this borrowing record?')) return;
    try {
        await deleteBorrowing(id);
        loadBorrowings();
    } catch (err) {
        alert('Error deleting borrowing: ' + err.message);
    }
}

// ==================== INIT ====================

document.addEventListener('DOMContentLoaded', () => {
    loadMembers();
});

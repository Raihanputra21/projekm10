// Cek login
const user = JSON.parse(sessionStorage.getItem('user'));
if (!user || user.role !== 'admin') {
    window.location.href = 'index.html';
}

// Load data
let hotelData = JSON.parse(localStorage.getItem('hotelData'));

// DOM Ready
document.addEventListener('DOMContentLoaded', function() {
    // Load semua data
    loadDashboard();
    loadFacilities();
    loadRooms();
    loadBookings();
    
    // Form tambah fasilitas
    document.getElementById('addFacilityForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const newFacility = {
            id: hotelData.facilities.length + 1,
            name: document.getElementById('facilityName').value,
            desc: document.getElementById('facilityDesc').value
        };
        
        hotelData.facilities.push(newFacility);
        saveData();
        loadFacilities();
        loadDashboard();
        
        this.reset();
        alert('Fasilitas berhasil ditambahkan!');
    });
    
    // Form tambah kamar
    document.getElementById('addRoomForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const newRoom = {
            id: hotelData.rooms.length + 1,
            name: document.getElementById('roomName').value,
            price: parseInt(document.getElementById('roomPrice').value),
            desc: document.getElementById('roomDesc').value
        };
        
        hotelData.rooms.push(newRoom);
        saveData();
        loadRooms();
        loadDashboard();
        
        this.reset();
        alert('Kamar berhasil ditambahkan!');
    });
});

// Fungsi save data
function saveData() {
    localStorage.setItem('hotelData', JSON.stringify(hotelData));
}

// Fungsi logout
function logout() {
    sessionStorage.removeItem('user');
    window.location.href = 'index.html';
}

// Fungsi show section
function showSection(sectionId) {
    // Sembunyikan semua section
    document.querySelectorAll('.section').forEach(section => {
        section.style.display = 'none';
    });
    
    // Tampilkan section yang dipilih
    document.getElementById(sectionId).style.display = 'block';
    
    // Update menu aktif
    document.querySelectorAll('.sidebar a').forEach(link => {
        link.classList.remove('active');
    });
    event.target.classList.add('active');
    
    // Reload data jika perlu
    if (sectionId === 'pesanan') loadBookings();
    if (sectionId === 'dashboard') loadDashboard();
}

// Fungsi load dashboard
function loadDashboard() {
    const totalBookings = hotelData.bookings.length;
    const pendingBookings = hotelData.bookings.filter(b => b.status === 'pending').length;
    const totalRooms = hotelData.rooms.length;
    
    document.getElementById('totalBookings').textContent = totalBookings;
    document.getElementById('pendingBookings').textContent = pendingBookings;
    document.getElementById('totalRooms').textContent = totalRooms;
}

// Fungsi load fasilitas
function loadFacilities() {
    const container = document.getElementById('facilityList');
    container.innerHTML = '';
    
    hotelData.facilities.forEach((facility, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${facility.name}</td>
            <td>${facility.desc}</td>
            <td class="actions">
                <button class="edit-btn" onclick="editFacility(${facility.id})">Edit</button>
                <button class="delete-btn" onclick="deleteFacility(${facility.id})">Hapus</button>
            </td>
        `;
        container.appendChild(row);
    });
}

// Fungsi load kamar
function loadRooms() {
    const container = document.getElementById('roomList');
    container.innerHTML = '';
    
    hotelData.rooms.forEach((room, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${room.name}</td>
            <td>Rp ${room.price.toLocaleString()}</td>
            <td>${room.desc}</td>
            <td class="actions">
                <button class="edit-btn" onclick="editRoom(${room.id})">Edit</button>
                <button class="delete-btn" onclick="deleteRoom(${room.id})">Hapus</button>
            </td>
        `;
        container.appendChild(row);
    });
}

// Fungsi load bookings
function loadBookings() {
    const container = document.getElementById('bookingList');
    container.innerHTML = '';
    
    if (hotelData.bookings.length === 0) {
        container.innerHTML = '<tr><td colspan="7">Belum ada pesanan</td></tr>';
        return;
    }
    
    hotelData.bookings.forEach((booking, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${booking.id}</td>
            <td>${booking.nama}</td>
            <td>${booking.tipeKamar}</td>
            <td>${booking.checkin}</td>
            <td>${booking.checkout}</td>
            <td>
                <span class="status ${booking.status}">${booking.status}</span>
            </td>
            <td class="actions">
                <button class="edit-btn" onclick="updateBooking(${booking.id}, 'confirmed')">Konfirmasi</button>
                <button class="delete-btn" onclick="updateBooking(${booking.id}, 'cancelled')">Batalkan</button>
            </td>
        `;
        container.appendChild(row);
    });
}

// Fungsi edit fasilitas
function editFacility(id) {
    const facility = hotelData.facilities.find(f => f.id === id);
    if (!facility) return;
    
    const newName = prompt('Nama fasilitas:', facility.name);
    const newDesc = prompt('Deskripsi:', facility.desc);
    
    if (newName && newDesc) {
        facility.name = newName;
        facility.desc = newDesc;
        saveData();
        loadFacilities();
        alert('Fasilitas berhasil diubah!');
    }
}

// Fungsi delete fasilitas
function deleteFacility(id) {
    if (confirm('Hapus fasilitas ini?')) {
        hotelData.facilities = hotelData.facilities.filter(f => f.id !== id);
        saveData();
        loadFacilities();
        loadDashboard();
        alert('Fasilitas berhasil dihapus!');
    }
}

// Fungsi edit kamar
function editRoom(id) {
    const room = hotelData.rooms.find(r => r.id === id);
    if (!room) return;
    
    const newName = prompt('Nama kamar:', room.name);
    const newPrice = prompt('Harga:', room.price);
    const newDesc = prompt('Deskripsi:', room.desc);
    
    if (newName && newPrice && newDesc) {
        room.name = newName;
        room.price = parseInt(newPrice);
        room.desc = newDesc;
        saveData();
        loadRooms();
        alert('Kamar berhasil diubah!');
    }
}

// Fungsi delete kamar
function deleteRoom(id) {
    if (confirm('Hapus kamar ini?')) {
        hotelData.rooms = hotelData.rooms.filter(r => r.id !== id);
        saveData();
        loadRooms();
        loadDashboard();
        alert('Kamar berhasil dihapus!');
    }
}

// Fungsi update booking
function updateBooking(id, status) {
    const booking = hotelData.bookings.find(b => b.id === id);
    if (booking) {
        booking.status = status;
        saveData();
        loadBookings();
        loadDashboard();
        alert('Status pesanan berhasil diubah!');
    }
}
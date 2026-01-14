// Cek login
const user = JSON.parse(sessionStorage.getItem('user'));
if (!user || user.role !== 'user') {
    window.location.href = 'index.html';
}

// Load data
let hotelData = JSON.parse(localStorage.getItem('hotelData'));

// DOM Ready
document.addEventListener('DOMContentLoaded', function() {
    loadUserFacilities();
    loadUserRooms();
    loadUserBookings();
});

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
    
    // Load history jika masuk ke menu history
    if (sectionId === 'history') {
        loadHistorySederhana();
    }
}

// Fungsi load fasilitas untuk user
function loadUserFacilities() {
    const container = document.getElementById('userFacilities');
    container.innerHTML = '';
    
    hotelData.facilities.forEach(facility => {
        const card = document.createElement('div');
        card.className = 'card';
        
        let imageHTML = '';
        if (facility.image) {
            imageHTML = `<img src="${facility.image}" alt="${facility.name}" class="facility-img">`;
        }
        
        card.innerHTML = `
            ${imageHTML}
            <h3>${facility.name}</h3>
            <p>${facility.desc}</p>
        `;
        container.appendChild(card);
    });
}

// Fungsi load kamar untuk user
function loadUserRooms() {
    const container = document.getElementById('userRooms');
    container.innerHTML = '';
    
    hotelData.rooms.forEach(room => {
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
            <h3>Kamar ${room.name}</h3>
            <div class="price">Rp ${room.price.toLocaleString()}/malam</div>
            <p>${room.desc}</p>
            <button class="btn" onclick="pesanKamar('${room.name}')">Pesan Sekarang</button>
        `;
        container.appendChild(card);
    });
}

// Fungsi load bookings untuk user
function loadUserBookings() {
    const container = document.getElementById('userBookings');
    container.innerHTML = '';
    
    // Ambil username dari user yang login
    const currentUser = JSON.parse(sessionStorage.getItem('user'));
    
    // Cari pesanan berdasarkan nama (sederhana: cari yang mengandung 'user')
    const userBookings = hotelData.bookings.filter(b => 
        b.email && b.email.includes(currentUser.username)
    );
    
    if (userBookings.length === 0) {
        container.innerHTML = '<tr><td colspan="6">Belum ada pesanan</td></tr>';
        return;
    }
    
    // Urutkan dari yang terbaru
    userBookings.sort((a, b) => new Date(b.tanggal || b.id) - new Date(a.tanggal || a.id));
    
    userBookings.forEach(booking => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${booking.id}</td>
            <td>${booking.tipeKamar}</td>
            <td>${booking.checkin}</td>
            <td>${booking.checkout}</td>
            <td>
                <span class="status ${booking.status}">${booking.status}</span>
            </td>
            <td class="actions">
                <button class="edit-btn" onclick="lihatDetail(${booking.id})">Detail</button>
            </td>
        `;
        container.appendChild(row);
    });
}

// FUNGSI HISTORY SEDERHANA
function loadHistorySederhana() {
    const container = document.getElementById('historyList');
    container.innerHTML = '';
    
    const currentUser = JSON.parse(sessionStorage.getItem('user'));
    const userBookings = hotelData.bookings.filter(b => 
        b.email && b.email.includes(currentUser.username)
    );
    
    if (userBookings.length === 0) {
        container.innerHTML = '<tr><td colspan="6">Belum ada history pemesanan</td></tr>';
        document.getElementById('totalPesanan').textContent = '0';
        document.getElementById('statusTerbaru').textContent = '-';
        return;
    }
    
    // Tampilkan total pesanan
    document.getElementById('totalPesanan').textContent = userBookings.length;
    
    // Tampilkan status terbaru
    const latestBooking = userBookings[0]; // Karena sudah diurutkan
    document.getElementById('statusTerbaru').textContent = latestBooking.status;
    
    // Urutkan dari yang terbaru
    userBookings.sort((a, b) => new Date(b.tanggal || b.id) - new Date(a.tanggal || a.id));
    
    userBookings.forEach((booking, index) => {
        // Hitung durasi menginap
        const checkIn = new Date(booking.checkin);
        const checkOut = new Date(booking.checkout);
        const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
        
        // Hitung total harga
        const room = hotelData.rooms.find(r => r.name === booking.tipeKamar);
        const roomPrice = room ? room.price : 0;
        const totalPrice = roomPrice * nights * (booking.jumlah || 1);
        
        // Format tanggal pesanan
        const tanggalPesan = booking.tanggal || 
                            new Date(parseInt(booking.id.toString().replace('BK', ''))).toLocaleDateString() ||
                            'Tidak diketahui';
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${tanggalPesan}</td>
            <td>${booking.tipeKamar}</td>
            <td>${nights} malam</td>
            <td>Rp ${totalPrice.toLocaleString()}</td>
            <td>
                <span class="status ${booking.status}">${booking.status}</span>
            </td>
        `;
        container.appendChild(row);
    });
}

// Fungsi lihat detail pesanan
function lihatDetail(bookingId) {
    const booking = hotelData.bookings.find(b => b.id === bookingId);
    if (!booking) {
        alert('Pesanan tidak ditemukan!');
        return;
    }
    
    // Hitung total harga
    const room = hotelData.rooms.find(r => r.name === booking.tipeKamar);
    const roomPrice = room ? room.price : 0;
    const checkIn = new Date(booking.checkin);
    const checkOut = new Date(booking.checkout);
    const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
    const totalPrice = roomPrice * nights * (booking.jumlah || 1);
    
    alert(
        `📋 DETAIL PEMESANAN\n\n` +
        `ID Pesanan: ${booking.id}\n` +
        `Nama Pemesan: ${booking.nama}\n` +
        `Email: ${booking.email}\n` +
        `Telepon: ${booking.telepon}\n` +
        `Tipe Kamar: ${booking.tipeKamar}\n` +
        `Check-in: ${booking.checkin}\n` +
        `Check-out: ${booking.checkout}\n` +
        `Durasi: ${nights} malam\n` +
        `Jumlah Kamar: ${booking.jumlah || 1}\n` +
        `Total Harga: Rp ${totalPrice.toLocaleString()}\n` +
        `Status: ${booking.status}\n` +
        `Tanggal Pesan: ${booking.tanggal || 'Tidak tersedia'}`
    );
}

// Fungsi pesan kamar
function pesanKamar(roomName) {
    window.location.href = 'index.html#pesan';
}
// Data awal
let hotelData = {
    facilities: [
        { id: 1, name: "Kolam Renang", desc: "Kolam renang dengan air bersih" },
        { id: 2, name: "Restoran", desc: "Menyajikan makanan lezat" },
        { id: 3, name: "Parkir Luas", desc: "Parkir aman dan luas" },
        { id: 4, name: "WiFi Gratis", desc: "Internet cepat di seluruh area" }
    ],
    rooms: [
        { id: 1, name: "Standard", price: 500000, desc: "Kamar nyaman untuk 2 orang" },
        { id: 2, name: "Deluxe", price: 800000, desc: "Kamar lebih luas dengan view bagus" },
        { id: 3, name: "Suite", price: 1200000, desc: "Kamar mewah dengan fasilitas lengkap" }
    ],
    bookings: [],
    users: [
        { username: "admin", password: "admin123", role: "admin" },
        { username: "user", password: "user123", role: "user" }
    ]
};

// Simpan ke localStorage
if (!localStorage.getItem('hotelData')) {
    localStorage.setItem('hotelData', JSON.stringify(hotelData));
} else {
    hotelData = JSON.parse(localStorage.getItem('hotelData'));
}

// DOM Ready
document.addEventListener('DOMContentLoaded', function() {
    // Load data
    loadFacilities();
    loadRooms();
    
    // Modal login
    const loginBtn = document.getElementById('loginBtn');
    const modal = document.getElementById('loginModal');
    const closeBtn = document.querySelector('.close');
    
    loginBtn.addEventListener('click', function(e) {
        e.preventDefault();
        modal.style.display = 'block';
    });
    
    closeBtn.addEventListener('click', function() {
        modal.style.display = 'none';
    });
    
    window.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });
    
    // Form login
    document.getElementById('loginForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const role = document.getElementById('role').value;
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        
        const user = hotelData.users.find(u => 
            u.username === username && u.password === password && u.role === role
        );
        
        if (user) {
            // Simpan session
            sessionStorage.setItem('user', JSON.stringify(user));
            
            // Redirect
            if (role === 'admin') {
                window.location.href = 'admin.html';
            } else {
                window.location.href = 'user.html';
            }
        } else {
            alert('Username atau password salah!');
        }
    });
    
    // Form booking
    document.getElementById('bookingForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Cek login
        const user = JSON.parse(sessionStorage.getItem('user'));
        if (!user || user.role !== 'user') {
            alert('Silakan login sebagai user terlebih dahulu!');
            modal.style.display = 'block';
            return;
        }
        
        // Buat booking
        const booking = {
            id: Date.now(),
            nama: document.getElementById('nama').value,
            email: document.getElementById('email').value,
            telepon: document.getElementById('telepon').value,
            tipeKamar: document.getElementById('tipeKamar').value,
            checkin: document.getElementById('checkin').value,
            checkout: document.getElementById('checkout').value,
            jumlah: document.getElementById('jumlah').value,
            status: 'pending',
            tanggal: new Date().toLocaleDateString()
        };
        
        hotelData.bookings.push(booking);
        localStorage.setItem('hotelData', JSON.stringify(hotelData));
        
        // Reset form
        this.reset();
        
        alert('Pemesanan berhasil! ID Booking: ' + booking.id);
    });
    
    // Set tanggal min
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('checkin').min = today;
    
    document.getElementById('checkin').addEventListener('change', function() {
        document.getElementById('checkout').min = this.value;
    });
});

// Fungsi load fasilitas
function loadFacilities() {
    const container = document.getElementById('facilitiesList');
    container.innerHTML = '';
    
    hotelData.facilities.forEach(facility => {
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
            <h3>${facility.name}</h3>
            <p>${facility.desc}</p>
        `;
        container.appendChild(card);
    });
}

// Fungsi load kamar
function loadRooms() {
    const container = document.getElementById('roomsList');
    container.innerHTML = '';
    
    hotelData.rooms.forEach(room => {
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
            <h3>Kamar ${room.name}</h3>
            <div class="price">Rp ${room.price.toLocaleString()}/malam</div>
            <p>${room.desc}</p>
        `;
        container.appendChild(card);
    });
}
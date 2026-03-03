let currentMode = 'suratMasuk';

// --- LOGIKA GANTI TEMA ---
function toggleTheme() {
    const htmlElement = document.documentElement;
    const themeIcon = document.getElementById('themeIcon');
    
    if (htmlElement.getAttribute('data-bs-theme') === 'dark') {
        htmlElement.setAttribute('data-bs-theme', 'light');
        themeIcon.className = 'bi bi-moon-stars-fill text-primary';
        localStorage.setItem('sikurTheme', 'light');
    } else {
        htmlElement.setAttribute('data-bs-theme', 'dark');
        themeIcon.className = 'bi bi-sun-fill text-warning';
        localStorage.setItem('sikurTheme', 'dark');
    }
}

// Cek preferensi tema user
if (localStorage.getItem('sikurTheme') === 'dark') {
    document.documentElement.setAttribute('data-bs-theme', 'dark');
    document.getElementById('themeIcon').className = 'bi bi-sun-fill text-warning';
}

// --- LOGIKA MANAJEMEN DATA ---
function showSection(mode) {
    currentMode = mode;
    
    // Perbarui Tombol Sidebar
    document.getElementById('btnMasuk').classList.toggle('nav-active', mode === 'suratMasuk');
    document.getElementById('btnKeluar').classList.toggle('nav-active', mode === 'suratKeluar');
    
    // Perbarui Teks Label
    document.getElementById('sectionTitle').innerText = mode === 'suratMasuk' ? 'Manajemen Surat Masuk' : 'Manajemen Surat Keluar';
    document.getElementById('thAsalTujuan').innerText = mode === 'suratMasuk' ? 'Asal Surat' : 'Tujuan Surat';
    document.getElementById('labelPihak').innerText = mode === 'suratMasuk' ? 'Asal Surat' : 'Tujuan Surat';
    document.getElementById('pengirimTujuan').placeholder = mode === 'suratMasuk' ? 'Instansi / Desa' : 'Tujuan Pengiriman';
    
    renderTable();
}

// Proses Simpan Data
document.getElementById('mailForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const data = {
        id: Date.now(),
        tgl: new Date().toLocaleDateString('id-ID', {day:'2-digit', month:'short', year:'numeric'}),
        no: document.getElementById('noSurat').value,
        pihak: document.getElementById('pengirimTujuan').value,
        perihal: document.getElementById('perihal').value
    };

    let listSurat = JSON.parse(localStorage.getItem('sikur_' + currentMode)) || [];
    listSurat.unshift(data); // Tambah ke urutan teratas
    localStorage.setItem('sikur_' + currentMode, JSON.stringify(listSurat));
    
    this.reset();
    renderTable();
});

// Tampilkan Data ke Tabel
function renderTable() {
    const tableBody = document.getElementById('tableBody');
    const listSurat = JSON.parse(localStorage.getItem('sikur_' + currentMode)) || [];
    
    tableBody.innerHTML = '';
    
    if (listSurat.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="5" class="text-center py-4 opacity-50 italic">Data masih kosong...</td></tr>';
        return;
    }

    listSurat.forEach((item, index) => {
        tableBody.innerHTML += `
            <tr>
                <td class="small">${item.tgl}</td>
                <td><span class="badge bg-info text-dark">${item.no}</span></td>
                <td class="fw-semibold">${item.pihak}</td>
                <td>${item.perihal}</td>
                <td class="text-center">
                    <button onclick="hapusSurat(${index})" class="btn btn-outline-danger btn-sm border-0">
                        <i class="bi bi-trash3-fill"></i>
                    </button>
                </td>
            </tr>
        `;
    });
}

// Fungsi Hapus
function hapusSurat(index) {
    if(confirm('Hapus data surat ini dari arsip Sikur?')) {
        let listSurat = JSON.parse(localStorage.getItem('sikur_' + currentMode));
        listSurat.splice(index, 1);
        localStorage.setItem('sikur_' + currentMode, JSON.stringify(listSurat));
        renderTable();
    }
}

// Jalankan saat pertama dimuat
renderTable();
// Fungsi untuk Ekspor ke CSV (Bisa dibuka langsung di Excel)
function exportToExcel() {
    const listSurat = JSON.parse(localStorage.getItem('sikur_' + currentMode)) || [];
    
    if (listSurat.length === 0) {
        alert("Tidak ada data untuk diekspor!");
        return;
    }

    // Header Kolom
    let csvContent = "Tanggal Input,Nomor Surat," + (currentMode === 'suratMasuk' ? "Asal Surat" : "Tujuan Surat") + ",Perihal\n";

    // Isi Data
    listSurat.forEach(item => {
        let row = `${item.tgl},${item.no},${item.pihak},${item.perihal}`;
        csvContent += row + "\n";
    });

    // Proses Download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Laporan_${currentMode}_Sikur_${new Date().toLocaleDateString()}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}
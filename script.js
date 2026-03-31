function login(event) {
    event.preventDefault();

    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;
    const role = document.getElementById("role").value;
    const kelas = document.getElementById("kelas").value;

    // ADMIN
    if (role === "admin" && username === "admin" && password === "admin123") {
        localStorage.setItem("role", "admin");
        window.location.href = "admin.html";
    }

    // GURU
    else if (role === "guru") {
        const dataGuru = JSON.parse(localStorage.getItem("dataGuru")) || [];
        const guru = dataGuru.find(g => g.username === username && g.password === password);
        
        if (guru) {
            localStorage.setItem("role", "guru");
            localStorage.setItem("namaGuru", guru.nama);
            localStorage.setItem("usernameGuru", guru.username);
            localStorage.setItem("kelasGuru", guru.kelas);
            window.location.href = "guru.html";
        } else {
            alert("Username atau password salah!");
        }
    }

    // SISWA
    else if (role === "user") {
        const dataSiswa = JSON.parse(localStorage.getItem("dataSiswa")) || [];
        const siswa = dataSiswa.find(s => 
            s.username === username && 
            s.password === password &&
            s.kelas === kelas);
        if (siswa) {
            localStorage.setItem("role", "user");
            localStorage.setItem("namaSiswa", siswa.nama);
            localStorage.setItem("usernameSiswa", siswa.username);
            localStorage.setItem("kelasSiswa", siswa.kelas);
            window.location.href = "user.html";
        } else {
            alert("Username,kelas yang anda pilih atau password salah, atau siswa belum terdaftar!");
        }
    }
    else {
        alert("Lengkapi data login!");
    }
}

// Fungsi untuk toggle visibility select kelas (hanya untuk siswa)
function toggleKelasSelect() {
    const role = document.getElementById("role").value;
    const kelas = document.getElementById("kelas");

    if (role === "user") {
        kelas.classList.remove("kelas-select-hidden");
        kelas.required = true;
    } else {
        kelas.classList.add("kelas-select-hidden");
        kelas.required = false;
        kelas.value = "";
    }
}


// Inisialisasi saat halaman login dimuat
if (document.getElementById("role")) {
    toggleKelasSelect();
}

function logout() {
    localStorage.removeItem("role");
    localStorage.removeItem("namaGuru");
    localStorage.removeItem("usernameGuru");
    localStorage.removeItem("kelasGuru");
    localStorage.removeItem("namaSiswa");
    localStorage.removeItem("usernameSiswa");
    localStorage.removeItem("kelasSiswa");
    window.location.href = "login.html";
}
function simpanAbsensi() {
    const status = document.getElementById("status").value;
    const tanggal = new Date().toLocaleDateString();
    const nama = localStorage.getItem("namaSiswa");
    const kelas = localStorage.getItem("kelasSiswa");

    let dataAbsensi = JSON.parse(localStorage.getItem("dataAbsensi")) || [];

    const sudahAbsen = dataAbsensi.find(
        item => item.nama === nama && item.tanggal === tanggal
    );

    if (sudahAbsen) {
        document.getElementById("info").innerText =
            "Anda sudah absen hari ini (" + sudahAbsen.status + ")";
        return;
    }

    dataAbsensi.push({
        nama,
        kelas,
        tanggal,
        status
    });

    localStorage.setItem("dataAbsensi", JSON.stringify(dataAbsensi));

    document.getElementById("info").innerText =
        "Absensi tersimpan: " + status;
}

function cekAbsensiHariIni() {
    const tanggal = new Date().toLocaleDateString();
    const nama = localStorage.getItem("namaSiswa");

    const dataAbsensi = JSON.parse(localStorage.getItem("dataAbsensi")) || [];

    const absen = dataAbsensi.find(
        item => item.nama === nama && item.tanggal === tanggal
    );

    if (absen) {
        document.getElementById("info").innerText =
            "Anda sudah absen hari ini (" + absen.status + ")";
    }
}

function tampilkanRekap() {
    const tbody = document.getElementById("rekapAbsensi");
    const filterNama = document.getElementById("filterNama").value;
    const filterKelas = document.getElementById("filterKelas").value;
    const filterTanggalDari = document.getElementById("filterTanggalDari").value;
    const filterTanggalSampai = document.getElementById("filterTanggalSampai").value;
    const filterStatus = document.getElementById("filterStatus").value;

    const dataAbsensi = JSON.parse(localStorage.getItem("dataAbsensi")) || [];
    tbody.innerHTML = "";

    let dataTampil = dataAbsensi;

    // Filter berdasarkan kelas
    if (filterKelas !== "all") {
        dataTampil = dataTampil.filter(item => item.kelas === filterKelas);
    }

    // Filter berdasarkan nama
    if (filterNama !== "all") {
        dataTampil = dataTampil.filter(item => item.nama === filterNama);
    }

    // Filter berdasarkan status
    if (filterStatus !== "all") {
        dataTampil = dataTampil.filter(item => item.status === filterStatus);
    }

    // Filter berdasarkan tanggal
    if (filterTanggalDari || filterTanggalSampai) {
        dataTampil = dataTampil.filter(item => {
            // Konversi tanggal dari format Indonesia (dd/mm/yyyy) ke Date object
            const tanggalItem = parseTanggalIndonesia(item.tanggal);
            
            if (!tanggalItem) return false;

            const tanggalDari = filterTanggalDari ? new Date(filterTanggalDari) : null;
            const tanggalSampai = filterTanggalSampai ? new Date(filterTanggalSampai) : null;

            // Set waktu ke awal hari untuk perbandingan yang akurat
            if (tanggalDari) tanggalDari.setHours(0, 0, 0, 0);
            if (tanggalSampai) tanggalSampai.setHours(23, 59, 59, 999);
            tanggalItem.setHours(0, 0, 0, 0);

            let cocok = true;

            if (tanggalDari && tanggalItem < tanggalDari) {
                cocok = false;
            }

            if (tanggalSampai && tanggalItem > tanggalSampai) {
                cocok = false;
            }

            return cocok;
        });
    }

    // Tampilkan pesan jika tidak ada data
    if (dataTampil.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" style="text-align: center; color: #999; padding: 20px;">
                    Tidak ada data absensi yang sesuai dengan filter.
                </td>
            </tr>
        `;
        return;
    }

    dataTampil.forEach((item, index) => {
        tbody.innerHTML += `
            <tr>
                <td>${index + 1}</td>
                <td>${item.nama}</td>
                <td>${item.kelas}</td>
                <td>${item.tanggal}</td>
                <td>${item.status}</td>
            </tr>
        `;
    });
}

// Fungsi helper untuk parse tanggal Indonesia (dd/mm/yyyy) ke Date object
function parseTanggalIndonesia(tanggalStr) {
    // Format: dd/mm/yyyy atau d/m/yyyy
    const parts = tanggalStr.split('/');
    if (parts.length !== 3) return null;

    const hari = parseInt(parts[0], 10);
    const bulan = parseInt(parts[1], 10) - 1; // Bulan dimulai dari 0 di JavaScript
    const tahun = parseInt(parts[2], 10);

    if (isNaN(hari) || isNaN(bulan) || isNaN(tahun)) return null;

    return new Date(tahun, bulan, hari);
}

// Fungsi untuk reset semua filter
function resetFilter() {
    document.getElementById("filterKelas").value = "all";
    document.getElementById("filterNama").value = "all";
    document.getElementById("filterTanggalDari").value = "";
    document.getElementById("filterTanggalSampai").value = "";
    document.getElementById("filterStatus").value = "all";
    
    // Cek apakah di halaman guru atau admin
    const role = localStorage.getItem("role");
    if (role === "guru") {
        tampilkanRekapGuru();
    } else {
        tampilkanRekap();
    }
}

// ========== FUNGSI KHUSUS UNTUK GURU ==========

function tampilkanRekapGuru() {
    const tbody = document.getElementById("rekapAbsensi");
    const filterNama = document.getElementById("filterNama").value;
    const filterKelas = document.getElementById("filterKelas").value;
    const filterTanggalDari = document.getElementById("filterTanggalDari").value;
    const filterTanggalSampai = document.getElementById("filterTanggalSampai").value;
    const filterStatus = document.getElementById("filterStatus").value;

    const kelasGuru = localStorage.getItem("kelasGuru");
    if (!kelasGuru) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" style="text-align: center; color: #999; padding: 20px;">
                    Data kelas tidak ditemukan. Silakan hubungi admin.
                </td>
            </tr>
        `;
        return;
    }

    const dataAbsensi = JSON.parse(localStorage.getItem("dataAbsensi")) || [];
    tbody.innerHTML = "";

    // Filter hanya kelas yang diampu guru
    let dataTampil = dataAbsensi.filter(item => item.kelas === kelasGuru);

    // Filter berdasarkan kelas (jika dipilih)
    if (filterKelas !== "all") {
        dataTampil = dataTampil.filter(item => item.kelas === filterKelas);
    }

    // Filter berdasarkan nama
    if (filterNama !== "all") {
        dataTampil = dataTampil.filter(item => item.nama === filterNama);
    }

    // Filter berdasarkan status
    if (filterStatus !== "all") {
        dataTampil = dataTampil.filter(item => item.status === filterStatus);
    }

    // Filter berdasarkan tanggal
    if (filterTanggalDari || filterTanggalSampai) {
        dataTampil = dataTampil.filter(item => {
            const tanggalItem = parseTanggalIndonesia(item.tanggal);
            
            if (!tanggalItem) return false;

            const tanggalDari = filterTanggalDari ? new Date(filterTanggalDari) : null;
            const tanggalSampai = filterTanggalSampai ? new Date(filterTanggalSampai) : null;

            if (tanggalDari) tanggalDari.setHours(0, 0, 0, 0);
            if (tanggalSampai) tanggalSampai.setHours(23, 59, 59, 999);
            tanggalItem.setHours(0, 0, 0, 0);

            let cocok = true;

            if (tanggalDari && tanggalItem < tanggalDari) {
                cocok = false;
            }

            if (tanggalSampai && tanggalItem > tanggalSampai) {
                cocok = false;
            }

            return cocok;
        });
    }

    // Tampilkan pesan jika tidak ada data
    if (dataTampil.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" style="text-align: center; color: #999; padding: 20px;">
                    Tidak ada data absensi yang sesuai dengan filter.
                </td>
            </tr>
        `;
        return;
    }

    dataTampil.forEach((item, index) => {
        tbody.innerHTML += `
            <tr>
                <td>${index + 1}</td>
                <td>${item.nama}</td>
                <td>${item.kelas}</td>
                <td>${item.tanggal}</td>
                <td>${item.status}</td>
            </tr>
        `;
    });
}

function isiFilterKelasGuru() {
    const select = document.getElementById("filterKelas");
    const kelasGuru = localStorage.getItem("kelasGuru");

    if (!kelasGuru) {
        select.innerHTML = '<option value="all">Semua Kelas</option>';
        return;
    }

    select.innerHTML = '<option value="all">Semua Kelas</option>';
    
    // Hanya tampilkan kelas yang diampu guru
    const option = document.createElement("option");
    option.value = kelasGuru;
    option.textContent = kelasGuru;
    select.appendChild(option);
}

function isiFilterNamaGuru() {
    const select = document.getElementById("filterNama");
    const kelasGuru = localStorage.getItem("kelasGuru");
    const dataAbsensi = JSON.parse(localStorage.getItem("dataAbsensi")) || [];

    select.innerHTML = '<option value="all">Semua Siswa</option>';

    if (!kelasGuru) return;

    // Ambil nama siswa hanya dari kelas yang diampu guru
    const namaUnik = [...new Set(
        dataAbsensi
            .filter(item => item.kelas === kelasGuru)
            .map(item => item.nama)
    )];

    namaUnik.forEach(nama => {
        const option = document.createElement("option");
        option.value = nama;
        option.textContent = nama;
        select.appendChild(option);
    });
}


function hapusRekap() {
    if (confirm("Yakin ingin menghapus semua data absensi?")) {
        localStorage.removeItem("dataAbsensi");
        tampilkanRekap();
    }
}
function isiFilterNama() {
    const select = document.getElementById("filterNama");
    const dataSiswa = JSON.parse(localStorage.getItem("dataSiswa")) || [];
    const dataAbsensi = JSON.parse(localStorage.getItem("dataAbsensi")) || [];

    select.innerHTML = '<option value="all">Semua Siswa</option>';

    // Ambil nama dari data siswa dan data absensi
    const namaDariSiswa = dataSiswa.map(item => item.nama);
    const namaDariAbsensi = dataAbsensi.map(item => item.nama);
    const namaUnik = [...new Set([...namaDariSiswa, ...namaDariAbsensi])];

    namaUnik.forEach(nama => {
        const option = document.createElement("option");
        option.value = nama;
        option.textContent = nama;
        select.appendChild(option);
    });
}
function isiFilterKelas() {
    const select = document.getElementById("filterKelas");
    const dataKelas = JSON.parse(localStorage.getItem("dataKelas")) || [];
    const dataSiswa = JSON.parse(localStorage.getItem("dataSiswa")) || [];
    const dataAbsensi = JSON.parse(localStorage.getItem("dataAbsensi")) || [];

    select.innerHTML = '<option value="all">Semua Kelas</option>';

    // Ambil kelas dari data kelas, data siswa, dan data absensi
    const kelasDariKelas = dataKelas;
    const kelasDariSiswa = dataSiswa.map(item => item.kelas);
    const kelasDariAbsensi = dataAbsensi.map(item => item.kelas);
    const kelasUnik = [...new Set([...kelasDariKelas, ...kelasDariSiswa, ...kelasDariAbsensi])];

    kelasUnik.forEach(kelas => {
        const option = document.createElement("option");
        option.value = kelas;
        option.textContent = kelas;
        select.appendChild(option);
    });
}

// ========== FUNGSI MANAJEMEN SISWA ==========

function tambahSiswa() {
    const nama = document.getElementById("namaSiswaBaru").value.trim();
    const username = document.getElementById("usernameSiswaBaru").value.trim();
    const password = document.getElementById("passwordSiswaBaru").value;
    const kelas = document.getElementById("kelasSiswaBaru").value;

    if (!nama || !username || !password || !kelas) {
        alert("Lengkapi semua data siswa!");
        return;
    }

    let dataSiswa = JSON.parse(localStorage.getItem("dataSiswa")) || [];

    // Cek apakah username sudah ada
    const usernameSudahAda = dataSiswa.find(siswa => siswa.username && siswa.username.toLowerCase() === username.toLowerCase());
    if (usernameSudahAda) {
        alert("Username sudah terdaftar!");
        return;
    }

    // Cek apakah nama sudah ada
    const namaSudahAda = dataSiswa.find(siswa => siswa.nama.toLowerCase() === nama.toLowerCase());
    if (namaSudahAda) {
        alert("Nama siswa sudah terdaftar!");
        return;
    }

    dataSiswa.push({
        nama: nama,
        username: username,
        password: password,
        kelas: kelas
    });

    localStorage.setItem("dataSiswa", JSON.stringify(dataSiswa));

    // Reset form
    document.getElementById("namaSiswaBaru").value = "";
    document.getElementById("usernameSiswaBaru").value = "";
    document.getElementById("passwordSiswaBaru").value = "";
    document.getElementById("kelasSiswaBaru").value = "";

    // Refresh tampilan
    tampilkanDaftarSiswa();
    tampilkanDaftarKelas();
    isiSelectKelas();
    isiFilterKelas();
    isiFilterNama();

    alert("Siswa berhasil ditambahkan!");
}

function tampilkanDaftarSiswa() {
    const tbody = document.getElementById("daftarSiswa");
    const dataSiswa = JSON.parse(localStorage.getItem("dataSiswa")) || [];

    tbody.innerHTML = "";

    if (dataSiswa.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" style="text-align: center; color: #999; padding: 20px;">
                    Belum ada data siswa. Silakan tambah siswa baru.
                </td>
            </tr>
        `;
        return;
    }

    dataSiswa.forEach((siswa, index) => {
        tbody.innerHTML += `
            <tr>
                <td>${index + 1}</td>
                <td>${siswa.nama}</td>
                <td>${siswa.username || '-'}</td>
                <td>${siswa.kelas}</td>
                <td>
                    <button onclick="editSiswa(${index})" class="btn-edit">Edit</button>
                    <button onclick="hapusSiswa(${index})" class="btn-hapus">Hapus</button>
                </td>
            </tr>
        `;
    });
}

function editSiswa(index) {
    const dataSiswa = JSON.parse(localStorage.getItem("dataSiswa")) || [];
    const siswa = dataSiswa[index];

    if (!siswa) {
        alert("Data siswa tidak ditemukan!");
        return;
    }

    document.getElementById("editNamaSiswa").value = siswa.nama;
    document.getElementById("editUsernameSiswa").value = siswa.username || "";
    document.getElementById("editPasswordSiswa").value = "";
    document.getElementById("editKelasSiswa").value = siswa.kelas;
    document.getElementById("editIndex").value = index;

    // Pastikan select kelas sudah terisi
    isiSelectKelas();
    
    // Set nilai kelas setelah select terisi
    setTimeout(() => {
        document.getElementById("editKelasSiswa").value = siswa.kelas;
    }, 100);

    document.getElementById("modalEdit").classList.add("show");
}

function simpanEditSiswa() {
    const index = parseInt(document.getElementById("editIndex").value);
    const nama = document.getElementById("editNamaSiswa").value.trim();
    const username = document.getElementById("editUsernameSiswa").value.trim();
    const password = document.getElementById("editPasswordSiswa").value;
    const kelas = document.getElementById("editKelasSiswa").value;

    if (!nama || !username || !kelas) {
        alert("Lengkapi nama, username, dan kelas siswa!");
        return;
    }

    let dataSiswa = JSON.parse(localStorage.getItem("dataSiswa")) || [];
    const siswaLama = dataSiswa[index];

    // Cek apakah username sudah ada (kecuali siswa yang sedang diedit)
    const usernameSudahAda = dataSiswa.find((siswa, idx) => 
        idx !== index && siswa.username && siswa.username.toLowerCase() === username.toLowerCase()
    );
    if (usernameSudahAda) {
        alert("Username sudah terdaftar!");
        return;
    }

    // Cek apakah nama sudah ada (kecuali siswa yang sedang diedit)
    const namaSudahAda = dataSiswa.find((siswa, idx) => 
        idx !== index && siswa.nama.toLowerCase() === nama.toLowerCase()
    );
    if (namaSudahAda) {
        alert("Nama siswa sudah terdaftar!");
        return;
    }

    // Update data siswa
    const dataUpdate = {
        nama: nama,
        username: username,
        password: password || siswaLama.password, // Gunakan password lama jika tidak diubah
        kelas: kelas
    };

    dataSiswa[index] = dataUpdate;

    // Update juga data absensi jika nama berubah
    let dataAbsensi = JSON.parse(localStorage.getItem("dataAbsensi")) || [];
    dataAbsensi = dataAbsensi.map(item => {
        if (item.nama === siswaLama.nama) {
            return {
                ...item,
                nama: nama,
                kelas: kelas
            };
        }
        return item;
    });

    localStorage.setItem("dataSiswa", JSON.stringify(dataSiswa));
    localStorage.setItem("dataAbsensi", JSON.stringify(dataAbsensi));

    tutupModalEdit();
    tampilkanDaftarSiswa();
    tampilkanDaftarKelas();
    isiSelectKelas();
    isiFilterKelas();
    isiFilterNama();
    tampilkanRekap();

    alert("Data siswa berhasil diupdate!");
}

function hapusSiswa(index) {
    if (!confirm("Yakin ingin menghapus siswa ini?")) {
        return;
    }

    const dataSiswa = JSON.parse(localStorage.getItem("dataSiswa")) || [];
    const siswa = dataSiswa[index];

    if (!siswa) {
        alert("Data siswa tidak ditemukan!");
        return;
    }

    // Hapus dari data siswa
    dataSiswa.splice(index, 1);
    localStorage.setItem("dataSiswa", JSON.stringify(dataSiswa));

    // Hapus juga data absensi siswa tersebut
    let dataAbsensi = JSON.parse(localStorage.getItem("dataAbsensi")) || [];
    dataAbsensi = dataAbsensi.filter(item => item.nama !== siswa.nama);
    localStorage.setItem("dataAbsensi", JSON.stringify(dataAbsensi));

    tampilkanDaftarSiswa();
    tampilkanDaftarKelas();
    isiFilterKelas();
    isiFilterNama();
    tampilkanRekap();

    alert("Siswa berhasil dihapus!");
}

function tutupModalEdit() {
    const modal = document.getElementById("modalEdit");
    if (modal) {
        modal.classList.remove("show");
    }
    const editNama = document.getElementById("editNamaSiswa");
    const editUsername = document.getElementById("editUsernameSiswa");
    const editPassword = document.getElementById("editPasswordSiswa");
    const editKelas = document.getElementById("editKelasSiswa");
    const editIndex = document.getElementById("editIndex");
    if (editNama) editNama.value = "";
    if (editUsername) editUsername.value = "";
    if (editPassword) editPassword.value = "";
    if (editKelas) editKelas.value = "";
    if (editIndex) editIndex.value = "";
}

// ========== FUNGSI MANAJEMEN KELAS ==========

function tambahKelas() {
    const namaKelas = document.getElementById("namaKelasBaru").value.trim();

    if (!namaKelas) {
        alert("Masukkan nama kelas!");
        return;
    }

    let dataKelas = JSON.parse(localStorage.getItem("dataKelas")) || [];

    // Cek apakah kelas sudah ada
    const sudahAda = dataKelas.find(kelas => kelas.toLowerCase() === namaKelas.toLowerCase());
    if (sudahAda) {
        alert("Kelas sudah terdaftar!");
        return;
    }

    dataKelas.push(namaKelas);
    localStorage.setItem("dataKelas", JSON.stringify(dataKelas));

    // Reset form
    document.getElementById("namaKelasBaru").value = "";

    // Refresh tampilan
    tampilkanDaftarKelas();
    isiSelectKelas();
    isiFilterKelas();

    alert("Kelas berhasil ditambahkan!");
}

function tampilkanDaftarKelas() {
    const tbody = document.getElementById("daftarKelas");
    const dataKelas = JSON.parse(localStorage.getItem("dataKelas")) || [];
    const dataSiswa = JSON.parse(localStorage.getItem("dataSiswa")) || [];

    tbody.innerHTML = "";

    if (dataKelas.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="4" style="text-align: center; color: #999; padding: 20px;">
                    Belum ada data kelas. Silakan tambah kelas baru.
                </td>
            </tr>
        `;
        return;
    }

    dataKelas.forEach((kelas, index) => {
        // Hitung jumlah siswa per kelas
        const jumlahSiswa = dataSiswa.filter(siswa => siswa.kelas === kelas).length;

        tbody.innerHTML += `
            <tr>
                <td>${index + 1}</td>
                <td>${kelas}</td>
                <td><strong>${jumlahSiswa}</strong> siswa</td>
                <td>
                    <button onclick="editKelas(${index})" class="btn-edit">Edit</button>
                    <button onclick="hapusKelas(${index})" class="btn-hapus">Hapus</button>
                </td>
            </tr>
        `;
    });
}

function editKelas(index) {
    const dataKelas = JSON.parse(localStorage.getItem("dataKelas")) || [];
    const kelas = dataKelas[index];

    if (!kelas) {
        alert("Data kelas tidak ditemukan!");
        return;
    }

    document.getElementById("editNamaKelas").value = kelas;
    document.getElementById("editIndexKelas").value = index;

    document.getElementById("modalEditKelas").classList.add("show");
}

function simpanEditKelas() {
    const index = parseInt(document.getElementById("editIndexKelas").value);
    const namaKelas = document.getElementById("editNamaKelas").value.trim();

    if (!namaKelas) {
        alert("Masukkan nama kelas!");
        return;
    }

    let dataKelas = JSON.parse(localStorage.getItem("dataKelas")) || [];
    const kelasLama = dataKelas[index];

    // Cek apakah kelas sudah ada (kecuali kelas yang sedang diedit)
    const sudahAda = dataKelas.find((kelas, idx) => 
        idx !== index && kelas.toLowerCase() === namaKelas.toLowerCase()
    );
    if (sudahAda) {
        alert("Kelas sudah terdaftar!");
        return;
    }

    // Update data kelas
    dataKelas[index] = namaKelas;

    // Update juga data siswa dan absensi jika kelas berubah
    let dataSiswa = JSON.parse(localStorage.getItem("dataSiswa")) || [];
    dataSiswa = dataSiswa.map(item => {
        if (item.kelas === kelasLama) {
            return {
                ...item,
                kelas: namaKelas
            };
        }
        return item;
    });

    let dataAbsensi = JSON.parse(localStorage.getItem("dataAbsensi")) || [];
    dataAbsensi = dataAbsensi.map(item => {
        if (item.kelas === kelasLama) {
            return {
                ...item,
                kelas: namaKelas
            };
        }
        return item;
    });

    // Update juga data guru jika kelas berubah
    let dataGuru = JSON.parse(localStorage.getItem("dataGuru")) || [];
    dataGuru = dataGuru.map(item => {
        if (item.kelas === kelasLama) {
            return {
                ...item,
                kelas: namaKelas
            };
        }
        return item;
    });

    localStorage.setItem("dataKelas", JSON.stringify(dataKelas));
    localStorage.setItem("dataSiswa", JSON.stringify(dataSiswa));
    localStorage.setItem("dataAbsensi", JSON.stringify(dataAbsensi));
    localStorage.setItem("dataGuru", JSON.stringify(dataGuru));

    tutupModalEditKelas();
    tampilkanDaftarKelas();
    tampilkanDaftarGuru();
    isiSelectKelas();
    isiFilterKelas();
    tampilkanDaftarSiswa();
    tampilkanRekap();

    alert("Data kelas berhasil diupdate!");
}

function hapusKelas(index) {
    const dataKelas = JSON.parse(localStorage.getItem("dataKelas")) || [];
    const kelas = dataKelas[index];
    const dataSiswa = JSON.parse(localStorage.getItem("dataSiswa")) || [];

    // Cek apakah ada siswa di kelas ini
    const siswaDiKelas = dataSiswa.filter(siswa => siswa.kelas === kelas);
    if (siswaDiKelas.length > 0) {
        if (!confirm(`Kelas ini memiliki ${siswaDiKelas.length} siswa. Yakin ingin menghapus? Semua siswa di kelas ini juga akan dihapus.`)) {
            return;
        }
    } else {
        if (!confirm("Yakin ingin menghapus kelas ini?")) {
            return;
        }
    }

    // Hapus dari data kelas
    dataKelas.splice(index, 1);
    localStorage.setItem("dataKelas", JSON.stringify(dataKelas));

    // Hapus juga siswa dan absensi di kelas tersebut
    let dataSiswaBaru = dataSiswa.filter(siswa => siswa.kelas !== kelas);
    localStorage.setItem("dataSiswa", JSON.stringify(dataSiswaBaru));

    let dataAbsensi = JSON.parse(localStorage.getItem("dataAbsensi")) || [];
    dataAbsensi = dataAbsensi.filter(item => item.kelas !== kelas);
    localStorage.setItem("dataAbsensi", JSON.stringify(dataAbsensi));

    // Hapus juga guru yang mengampu kelas tersebut
    let dataGuru = JSON.parse(localStorage.getItem("dataGuru")) || [];
    const guruDiKelas = dataGuru.filter(guru => guru.kelas === kelas);
    if (guruDiKelas.length > 0) {
        if (!confirm(`Kelas ini memiliki ${guruDiKelas.length} guru. Yakin ingin menghapus? Semua guru di kelas ini juga akan dihapus.`)) {
            return;
        }
        dataGuru = dataGuru.filter(guru => guru.kelas !== kelas);
        localStorage.setItem("dataGuru", JSON.stringify(dataGuru));
    }

    tampilkanDaftarKelas();
    tampilkanDaftarGuru();
    isiSelectKelas();
    isiFilterKelas();
    tampilkanDaftarSiswa();
    isiFilterNama();
    tampilkanRekap();

    alert("Kelas berhasil dihapus!");
}

function tutupModalEditKelas() {
    const modal = document.getElementById("modalEditKelas");
    if (modal) {
        modal.classList.remove("show");
    }
    const editNamaKelas = document.getElementById("editNamaKelas");
    const editIndexKelas = document.getElementById("editIndexKelas");
    if (editNamaKelas) editNamaKelas.value = "";
    if (editIndexKelas) editIndexKelas.value = "";
}

function isiSelectKelas() {
    const dataKelas = JSON.parse(localStorage.getItem("dataKelas")) || [];
    
    // Update select di form tambah siswa
    const selectTambah = document.getElementById("kelasSiswaBaru");
    if (selectTambah) {
        selectTambah.innerHTML = '<option value="">-- Pilih Kelas --</option>';
        dataKelas.forEach(kelas => {
            const option = document.createElement("option");
            option.value = kelas;
            option.textContent = kelas;
            selectTambah.appendChild(option);
        });
    }

    // Update select di modal edit siswa
    const selectEdit = document.getElementById("editKelasSiswa");
    if (selectEdit) {
        selectEdit.innerHTML = '<option value="">-- Pilih Kelas --</option>';
        dataKelas.forEach(kelas => {
            const option = document.createElement("option");
            option.value = kelas;
            option.textContent = kelas;
            selectEdit.appendChild(option);
        });
    }

    // Update select di form login
    const selectLogin = document.getElementById("kelas");
    if (selectLogin) {
        selectLogin.innerHTML = '<option value="">-- Pilih Kelas --</option>';
        dataKelas.forEach(kelas => {
            const option = document.createElement("option");
            option.value = kelas;
            option.textContent = kelas;
            selectLogin.appendChild(option);
        });
    }

    // Update select di form tambah guru
    const selectKelasGuruBaru = document.getElementById("kelasGuruBaru");
    if (selectKelasGuruBaru) {
        selectKelasGuruBaru.innerHTML = '<option value="">-- Pilih Kelas --</option>';
        dataKelas.forEach(kelas => {
            const option = document.createElement("option");
            option.value = kelas;
            option.textContent = kelas;
            selectKelasGuruBaru.appendChild(option);
        });
    }

    // Update select di modal edit guru
    const selectKelasGuruEdit = document.getElementById("editKelasGuru");
    if (selectKelasGuruEdit) {
        selectKelasGuruEdit.innerHTML = '<option value="">-- Pilih Kelas --</option>';
        dataKelas.forEach(kelas => {
            const option = document.createElement("option");
            option.value = kelas;
            option.textContent = kelas;
            selectKelasGuruEdit.appendChild(option);
        });
    }
}

// ========== FUNGSI MANAJEMEN GURU ==========

function tambahGuru() {
    const nama = document.getElementById("namaGuruBaru").value.trim();
    const username = document.getElementById("usernameGuruBaru").value.trim();
    const password = document.getElementById("passwordGuruBaru").value;
    const kelas = document.getElementById("kelasGuruBaru").value;

    if (!nama || !username || !password || !kelas) {
        alert("Lengkapi semua data guru!");
        return;
    }

    let dataGuru = JSON.parse(localStorage.getItem("dataGuru")) || [];

    // Cek apakah username sudah ada
    const sudahAda = dataGuru.find(guru => guru.username.toLowerCase() === username.toLowerCase());
    if (sudahAda) {
        alert("Username sudah terdaftar!");
        return;
    }

    dataGuru.push({
        nama: nama,
        username: username,
        password: password,
        kelas: kelas
    });

    localStorage.setItem("dataGuru", JSON.stringify(dataGuru));

    // Reset form
    document.getElementById("namaGuruBaru").value = "";
    document.getElementById("usernameGuruBaru").value = "";
    document.getElementById("passwordGuruBaru").value = "";
    document.getElementById("kelasGuruBaru").value = "";

    // Refresh tampilan
    tampilkanDaftarGuru();

    alert("Guru berhasil ditambahkan!");
}

function tampilkanDaftarGuru() {
    const tbody = document.getElementById("daftarGuru");
    const dataGuru = JSON.parse(localStorage.getItem("dataGuru")) || [];

    tbody.innerHTML = "";

    if (dataGuru.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" style="text-align: center; color: #999; padding: 20px;">
                    Belum ada data guru. Silakan tambah guru baru.
                </td>
            </tr>
        `;
        return;
    }

    dataGuru.forEach((guru, index) => {
        tbody.innerHTML += `
            <tr>
                <td>${index + 1}</td>
                <td>${guru.nama}</td>
                <td>${guru.username}</td>
                <td>${guru.kelas}</td>
                <td>
                    <button onclick="editGuru(${index})" class="btn-edit">Edit</button>
                    <button onclick="hapusGuru(${index})" class="btn-hapus">Hapus</button>
                </td>
            </tr>
        `;
    });
}

function editGuru(index) {
    const dataGuru = JSON.parse(localStorage.getItem("dataGuru")) || [];
    const guru = dataGuru[index];

    if (!guru) {
        alert("Data guru tidak ditemukan!");
        return;
    }

    document.getElementById("editNamaGuru").value = guru.nama;
    document.getElementById("editUsernameGuru").value = guru.username;
    document.getElementById("editPasswordGuru").value = "";
    document.getElementById("editKelasGuru").value = guru.kelas;
    document.getElementById("editIndexGuru").value = index;

    // Pastikan select kelas sudah terisi
    isiSelectKelas();
    
    // Set nilai kelas setelah select terisi
    setTimeout(() => {
        document.getElementById("editKelasGuru").value = guru.kelas;
    }, 100);

    document.getElementById("modalEditGuru").classList.add("show");
}

function simpanEditGuru() {
    const index = parseInt(document.getElementById("editIndexGuru").value);
    const nama = document.getElementById("editNamaGuru").value.trim();
    const username = document.getElementById("editUsernameGuru").value.trim();
    const password = document.getElementById("editPasswordGuru").value;
    const kelas = document.getElementById("editKelasGuru").value;

    if (!nama || !username || !kelas) {
        alert("Lengkapi nama, username, dan kelas!");
        return;
    }

    let dataGuru = JSON.parse(localStorage.getItem("dataGuru")) || [];
    const guruLama = dataGuru[index];

    // Cek apakah username sudah ada (kecuali guru yang sedang diedit)
    const sudahAda = dataGuru.find((guru, idx) => 
        idx !== index && guru.username.toLowerCase() === username.toLowerCase()
    );
    if (sudahAda) {
        alert("Username sudah terdaftar!");
        return;
    }

    // Update data guru
    const dataUpdate = {
        nama: nama,
        username: username,
        password: password || guruLama.password, // Gunakan password lama jika tidak diubah
        kelas: kelas
    };

    dataGuru[index] = dataUpdate;
    localStorage.setItem("dataGuru", JSON.stringify(dataGuru));

    tutupModalEditGuru();
    tampilkanDaftarGuru();

    alert("Data guru berhasil diupdate!");
}

function hapusGuru(index) {
    if (!confirm("Yakin ingin menghapus guru ini?")) {
        return;
    }

    const dataGuru = JSON.parse(localStorage.getItem("dataGuru")) || [];
    dataGuru.splice(index, 1);
    localStorage.setItem("dataGuru", JSON.stringify(dataGuru));

    tampilkanDaftarGuru();

    alert("Guru berhasil dihapus!");
}

function tutupModalEditGuru() {
    const modal = document.getElementById("modalEditGuru");
    if (modal) {
        modal.classList.remove("show");
    }
    const editNamaGuru = document.getElementById("editNamaGuru");
    const editUsernameGuru = document.getElementById("editUsernameGuru");
    const editPasswordGuru = document.getElementById("editPasswordGuru");
    const editKelasGuru = document.getElementById("editKelasGuru");
    const editIndexGuru = document.getElementById("editIndexGuru");
    if (editNamaGuru) editNamaGuru.value = "";
    if (editUsernameGuru) editUsernameGuru.value = "";
    if (editPasswordGuru) editPasswordGuru.value = "";
    if (editKelasGuru) editKelasGuru.value = "";
    if (editIndexGuru) editIndexGuru.value = "";
}

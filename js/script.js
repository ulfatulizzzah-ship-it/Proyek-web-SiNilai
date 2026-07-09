// ==========================================
// BAGIAN 1: FUNGSI UTILITAS / HELPER
// ==========================================
function ambilDataNilai(){
    var dataTersimpan = localStorage.getItem('dataNilai');

    if(dataTersimpan === null){
        return [];
    }

    return JSON.parse(dataTersimpan);
}

function simpanDataNilai(arrayData){
    localStorage.setItem('dataNilai', JSON.stringify(arrayData));
}

function tentukanGrade(nilai){
    if(nilai >= 85){
        return 'A';
    }else if(nilai >= 75){
        return 'B';
    }else if(nilai >= 65){
        return 'C';
    }else if(nilai >= 55){
        return 'D';
    }else{
        return 'E';
    }        
}

function WarnaBadgeGrade(grade){
    if(grade === 'A'){
        return 'bg-success';
    }else if(grade === 'B'){
        return 'bg-primary';
    }else if(grade === 'C'){
        return 'bg-warning text-dark'; 
    }else if(grade === 'D'){
        return 'bg-orange text-dark';
    }else{
        return 'bg-danger';
    }
}

function tentukanStatusLulus(grade) {
    if (grade === 'A' || grade === 'B' || grade === 'C' || grade === 'D') {
        return '<span class="badge bg-success">Lulus</span>';
    } else {
        return '<span class="badge bg-danger">Tidak Lulus</span>';
    }
}

// 💥 BARU: Fungsi konversi grade ke bobot angka standar IPK (Skala 4)
function dapatkanBobotGrade(grade){
    if(grade === 'A') return 4;
    if(grade === 'B') return 3;
    if(grade === 'C') return 2;
    if(grade === 'D') return 1;
    return 0; 
}

// 🛠️ PERBAIKAN: Mengubah perhitungan nilai angka (0-100) menjadi bobot SKS standar akreditasi
function hitungIpk(arrayData){
    if(arrayData.length === 0){
        return '-';
    }

    var totalBobotKaliSks = 0;
    var totalSks = 0;

    for(var i = 0; i < arrayData.length; i++){
        var mk = arrayData[i];
        
        var gradeMk = tentukanGrade(mk.nilai);
        var bobotAngka = dapatkanBobotGrade(gradeMk);

        totalBobotKaliSks = totalBobotKaliSks + (bobotAngka * mk.sks);
        totalSks = totalSks + mk.sks;
    }

    if(totalSks === 0) return 0;

    var ipk = totalBobotKaliSks / totalSks;
    return Math.round(ipk * 100) / 100;
}

// ==========================================
// BAGIAN 2: HALAMAN DASHBOARD
// ==========================================
var elementStatIpk = document.getElementById('statIpk');

if(elementStatIpk !== null){
    var semuaNilai = ambilDataNilai();

    if(semuaNilai.length === 0){
        if(document.getElementById('pesanBelumAda')) {
            document.getElementById('pesanBelumAda').classList.remove('d-none');
        }
        document.getElementById('areaTabelDashboard').classList.add('d-none');

        document.getElementById('statIpk').innerHTML = '-';
        document.getElementById('statJumlahMk').innerHTML = '0';
        document.getElementById('statTertinggi').innerHTML = '-';
        document.getElementById('statTerendah').innerHTML = '-';

    } else {
        if(document.getElementById('pesanBelumAdaData')) {
            document.getElementById('pesanBelumAdaData').classList.add('d-none');
        }
        document.getElementById('areaTabelDashboard').classList.remove('d-none');
        
        var ipkSekarang = hitungIpk(semuaNilai);
        document.getElementById('statIpk').innerHTML = ipkSekarang;
        document.getElementById('statJumlahMk').innerHTML = semuaNilai.length;

        // 🛠️ PERBAIKAN: Logika Peringatan Kotak IPK (Tantangan 3)
        var elemenPesanIpk = document.getElementById('pesanIpk');
        if (elemenPesanIpk !== null) {
            if (semuaNilai.length === 0 || ipkSekarang === '-') {
                elemenPesanIpk.innerHTML = '<div class="alert alert-info border-0 shadow-sm mb-0">💡 Belum ada data nilai. Silakan masukkan nilai Anda di menu <strong>Input Nilai</strong> terlebih dahulu.</div>';
            } else {
                var angkaIpk = parseFloat(ipkSekarang);

                if (angkaIpk < 2.50) {
                    elemenPesanIpk.innerHTML = '<div class="alert alert-warning border-0 shadow-sm mb-0">⚠️ <strong>Peringatan!</strong> IPK Anda saat ini adalah <strong>' + ipkSekarang + '</strong> (di bawah 2.50). Yuk, tingkatkan lagi belajarnya!</div>';
                } else {
                    elemenPesanIpk.innerHTML = '<div class="alert alert-success border-0 shadow-sm mb-0">🎉 <strong>Selamat!</strong> IPK Anda aman di angka <strong>' + ipkSekarang + '</strong>. Pertahankan terus prestasimu!</div>';
                }
            }
        }

        var tertinggi = semuaNilai[0].nilai;
        var terendah = semuaNilai[0].nilai;

        for (var i = 1; i < semuaNilai.length; i++) {
            if (semuaNilai[i].nilai > tertinggi) {
                tertinggi = semuaNilai[i].nilai; 
            }
            if (semuaNilai[i].nilai < terendah) {
                terendah = semuaNilai[i].nilai;
            }
        }
        document.getElementById('statTertinggi').innerHTML = tertinggi;
        document.getElementById('statTerendah').innerHTML = terendah;
    } 

    var isiBaris = '';
    for(var j = 0; j < semuaNilai.length; j++){
        var mk = semuaNilai[j];

        var grade = tentukanGrade(mk.nilai);
        var warna = WarnaBadgeGrade(grade); 

        var classBarisWarna = '';
        if(grade === 'A'){
            classBarisWarna = 'baris-grade-a';
        } else if(grade === 'E'){
            classBarisWarna = 'baris-grade-e';
        }

        isiBaris += '<tr class="' + classBarisWarna + '">'; 
        isiBaris += '<td>' + (j + 1) + '</td>';
        isiBaris += '<td class="fw-semibold">' + mk.namaMk + '</td>';
        isiBaris += '<td class="text-center">' + mk.sks + '</td>';
        isiBaris += '<td class="text-center fw-bold">' + mk.nilai + '</td>';

        isiBaris += '<td class="text-center">';
        isiBaris += '<span class="badge ' + warna + '">' + grade + '</span>';
        isiBaris += '</td>';

        isiBaris += '<td class="text-center">semester ' + mk.semester + '</td>';
        isiBaris += '</tr>';
    }

    if(document.getElementById('isiTabelDashboard')){
        document.getElementById('isiTabelDashboard').innerHTML = isiBaris;
    } else if(document.getElementById('tabelDashboard')) {
        document.getElementById('tabelDashboard').innerHTML = isiBaris;
    }
}

// ==========================================
// BAGIAN 3: HALAMAN INPUT NILAI
// ==========================================
var elemenFormInputNilai = document.getElementById('formInputNilai');

if (elemenFormInputNilai != null) {

    function perbaruiTampilan() {
        var data = ambilDataNilai();
        var badgeJml = document.getElementById('badgeJumlahData');
        var badgeIpkEl = document.getElementById('badgeIpk');
        var tombolHapusSemua = document.getElementById('tombolHapusSemua');

        if (data.length === 0) {
            document.getElementById('pesanTabelKosong').classList.remove('d-none');
            document.getElementById('areaTabelInput').classList.add('d-none');
            tombolHapusSemua.classList.add('d-none');

            badgeJml.innerHTML = '0 MK';
            badgeIpkEl.innerHTML = '-';
        } else {
            document.getElementById('pesanTabelKosong').classList.add('d-none');
            document.getElementById('areaTabelInput').classList.remove('d-none');
            tombolHapusSemua.classList.remove('d-none');

            badgeJml.innerHTML = data.length + ' MK';
            badgeIpkEl.innerHTML = hitungIpk(data);

            var kataKunci = '';
            var elemenCari = document.getElementById('inputCariMk');
            if (elemenCari) {
                kataKunci = elemenCari.value.toLowerCase(); 
            }

            var baris = '';
            var nomorUrut = 1; 

            for (var i = 0; i < data.length; i++) {
                var mk = data[i];

                if (mk.namaMk.toLowerCase().indexOf(kataKunci) === -1) {
                    continue; 
                }

                var grade = tentukanGrade(mk.nilai);
                var warnaBadge = WarnaBadgeGrade(grade);
                var statusLulus = tentukanStatusLulus(grade);

                var classWarnaBaris = '';
                if (grade === 'A') {
                    classWarnaBaris = 'baris-grade-a';
                } else if (grade === 'E') {
                    classWarnaBaris = 'baris-grade-e';
                }

                baris += '<tr class="' + classWarnaBaris + '">';
                baris += '<td>' + nomorUrut + '</td>'; 
                baris += '<td class="fw-semibold">' + mk.namaMk + '</td>';
                baris += '<td class="text-center">' + mk.sks + '</td>';
                baris += '<td class="text-center fw-bold">' + mk.nilai + '</td>';
                
                baris += '<td class="text-center">';
                baris += '<span class="badge ' + warnaBadge + ' px-3">' + grade + '</span>';
                baris += '</td>';
                baris += '<td class="text-center">' + statusLulus + '</td>';
                baris += '<td class="text-center">' + mk.semester + '</td>';
                baris += '<td class="text-center">';
                baris += '<button class="btn btn-outline-danger btn-sm" onclick="hapusSatuNilai(' + i + ')"> 🗑️ </button>';
                baris += '</td>';
                baris += '</tr>';

                nomorUrut++; 
            }
            
            document.getElementById('tabelInputNilai').innerHTML = baris;
        }
    }

    if (document.getElementById('inputCariMk')) {
        document.getElementById('inputCariMk').addEventListener('input', perbaruiTampilan);
    }

    function tampilkanAlert(tipe, pesan) {
        var areaAlert = document.getElementById('areaAlert');
        areaAlert.className = 'alert alert-' + tipe + ' mb-3';
        areaAlert.innerHTML = pesan;
        
        setTimeout(function() {
            areaAlert.className = 'alert d-none mb-3';
        }, 3000);
    }

    if(document.getElementById('inputNilaiAngka')){
        document.getElementById('inputNilaiAngka').addEventListener('input', function() {
            var nilaiDiketik = parseInt(this.value);
            var divPreview = document.getElementById('previewGrade');

            if (isNaN(nilaiDiketik) || nilaiDiketik < 0 || nilaiDiketik > 100) {
                divPreview.classList.add('d-none');
                return;
            }

            var gradePreview = tentukanGrade(nilaiDiketik);
            divPreview.classList.remove('d-none');
            divPreview.innerHTML = 'Grade sementara: <strong class="ms-1">' + gradePreview + '</strong>';
        });
    }

    elemenFormInputNilai.addEventListener('submit', function(event) {
        event.preventDefault();

        var semuaInput = document.querySelectorAll('.form-control, .form-select');
        for (var k = 0; k < semuaInput.length; k++) {
            semuaInput[k].classList.remove('is-invalid');
        }

        var namaMk     = document.getElementById('inputNamaMk').value.trim();
        var sks        = document.getElementById('inputSks').value;
        var nilaiStr   = document.getElementById('inputNilaiAngka').value;
        var semester   = document.getElementById('inputSemester').value;
        var adaError = false;

        if (namaMk === '') {
            document.getElementById('inputNamaMk').classList.add('is-invalid');
            adaError = true;
        }
        if (sks === '') {
            document.getElementById('inputSks').classList.add('is-invalid');
            adaError = true;
        }

        var nilaiAngka = parseInt(nilaiStr);
        if (nilaiStr === '' || isNaN(nilaiAngka) || nilaiAngka < 0 || nilaiAngka > 100) {
            document.getElementById('inputNilaiAngka').classList.add('is-invalid');
            adaError = true;
        }
        if (semester === '') {
            document.getElementById('inputSemester').classList.add('is-invalid');
            adaError = true;
        }

        if (adaError) return;

        var dataNilaiBaru = {
            namaMk: namaMk,
            sks: parseInt(sks),
            nilai: nilaiAngka,
            semester: parseInt(semester)
        };

        var semuaData = ambilDataNilai();
        semuaData.push(dataNilaiBaru);
        simpanDataNilai(semuaData);
        perbaruiTampilan();

        var gradeYangDisimpan = tentukanGrade(nilaiAngka);
        tampilkanAlert('success', '✅ Nilai <strong>' + namaMk + '</strong> berhasil disimpan. Grade: <strong>' + gradeYangDisimpan + '</strong>');

        elemenFormInputNilai.reset();
        document.getElementById('previewGrade').classList.add('d-none');
    });

    function hapusSatuNilai(indeks) {
        var semuaData = ambilDataNilai();
        var namaYangDihapus = semuaData[indeks].namaMk;
        
        semuaData.splice(indeks, 1);
        simpanDataNilai(semuaData);
        perbaruiTampilan();
        
        tampilkanAlert('warning', '🗑️ Nilai <strong>' + namaYangDihapus + '</strong> telah dihapus.');
    }
    window.hapusSatuNilai = hapusSatuNilai;

    if(document.getElementById('tombolHapusSemua')){
        document.getElementById('tombolHapusSemua').addEventListener('click', function() {
            var yakin = confirm('Apakah Anda yakin ingin menghapus SEMUA data nilai?\nTindakan ini tidak bisa dibatalkan.');
            if (yakin === true) {
                localStorage.removeItem('dataNilai');
                perbaruiTampilan();
                tampilkanAlert('danger', '🗑️ Semua data nilai telah dihapus.');
            }
        });
    }

    perbaruiTampilan();
}

// ==========================================
// BAGIAN 4: HALAMAN REKAP SEMESTER
// ==========================================
var elemenAreaTabs = document.getElementById('areaTabs');

if (elemenAreaTabs !== null) {
    var semuaDataRekap = ambilDataNilai();

    if (semuaDataRekap.length === 0) {
        document.getElementById('pesanRekapKosong').classList.remove('d-none');
    } else {
        document.getElementById('areaTabs').classList.remove('d-none');

        var kelompokPerSemester = {};
        for (var i = 0; i < semuaDataRekap.length; i++) {
            var mk = semuaDataRekap[i];
            var kunciSem = 'sem' + mk.semester;

            if (kelompokPerSemester[kunciSem] === undefined) {
                kelompokPerSemester[kunciSem] = [];
            }
            kelompokPerSemester[kunciSem].push(mk);
        }

        var daftarKunciSem = Object.keys(kelompokPerSemester);
        daftarKunciSem.sort();

        var htmlTombolTab = '';
        var htmlKontenTab = '';

        for (var j = 0; j < daftarKunciSem.length; j++) {
            var kunci = daftarKunciSem[j];
            var mkDiSemIni = kelompokPerSemester[kunci];
            var nomorSemester = kunci.replace('sem', '');
            var idTab = 'tab-' + kunci;
            var apakahAktif = (j === 0);

            htmlTombolTab += '<li class="nav-item" role="presentation">';
            htmlTombolTab += '<button class="nav-link' + (apakahAktif ? ' active' : '') + '"';
            htmlTombolTab += ' id="btn-' + idTab + '" data-bs-toggle="tab" data-bs-target="#' + idTab + '"';
            htmlTombolTab += ' type="button" role="tab" aria-controls="' + idTab + '" aria-selected="' + apakahAktif + '">';
            htmlTombolTab += 'Semester ' + nomorSemester;
            htmlTombolTab += ' <span class="badge bg-secondary ms-1">' + mkDiSemIni.length + '</span>';
            htmlTombolTab += '</button></li>';

            var ipkSemIni = hitungIpk(mkDiSemIni);
            var totalSksSemIni = 0;
            for (var m = 0; m < mkDiSemIni.length; m++) {
                totalSksSemIni = totalSksSemIni + mkDiSemIni[m].sks;
            }

            htmlKontenTab += '<div class="tab-pane fade' + (apakahAktif ? ' show active' : '') + '" id="' + idTab + '" role="tabpanel">';
            htmlKontenTab += '<div class="d-flex gap-3 mb-3 flex-wrap">';
            htmlKontenTab += '<span class="badge bg-dark p-2">' + mkDiSemIni.length + ' Mata Kuliah</span>';
            htmlKontenTab += '<span class="badge bg-dark p-2">Total SKS: ' + totalSksSemIni + '</span>';
            htmlKontenTab += '<span class="badge bg-dark p-2">IPS: ' + ipkSemIni + '</span>';
            htmlKontenTab += '</div>';

            htmlKontenTab += '<div class="table-responsive">';
            htmlKontenTab += '<table class="table table-hover table-sm mb-0">';
            htmlKontenTab += '<thead class="table-secondary">';
            htmlKontenTab += '<tr><th>No</th><th>Mata Kuliah</th><th class="text-center">SKS</th><th class="text-center">Nilai</th><th class="text-center">Grade</th></tr>';
            htmlKontenTab += '</thead><tbody>';

            for (var n = 0; n < mkDiSemIni.length; n++) {
                var mkItem = mkDiSemIni[n];
                var gradeItem = tentukanGrade(mkItem.nilai);
                var warnaBadgeItem = WarnaBadgeGrade(gradeItem); 

                htmlKontenTab += '<tr>';
                htmlKontenTab += '<td>' + (n + 1) + '</td>';
                htmlKontenTab += '<td>' + mkItem.namaMk + '</td>';
                htmlKontenTab += '<td class="text-center">' + mkItem.sks + '</td>';
                htmlKontenTab += '<td class="text-center fw-bold">' + mkItem.nilai + '</td>';
                htmlKontenTab += '<td class="text-center"><span class="badge ' + warnaBadgeItem + '">' + gradeItem + '</span></td>';
                htmlKontenTab += '</tr>';
            }

            htmlKontenTab += '</tbody></table></div></div>';
        }

        document.getElementById('tabSemester').innerHTML = htmlTombolTab;
        document.getElementById('kontenTab').innerHTML = htmlKontenTab;
    }
}
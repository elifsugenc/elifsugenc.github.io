// Yıllara basınca salonun o yılki hali geliyor.
// Sayılar paftadan: ışık yüzdesi, o yıla kadar asılan levhalardan sonra kalan.
(function () {
    const YILLAR = [
        { levha: 0, salon: 100, avlu: 100 },
        { levha: 199, salon: 99, avlu: 94 },
        { levha: 462, salon: 92, avlu: 94 },
        { levha: 1128, salon: 78, avlu: 93 },
        { levha: 1994, salon: 65, avlu: 89 }
    ];
    const resimler = document.querySelectorAll('.yil-resimler img');
    const dugmeler = document.querySelectorAll('.yil-dugmeler button');

    function yilAc(no) {
        resimler.forEach(function (r, i) { r.classList.toggle('acik', i === no); });
        dugmeler.forEach(function (d, i) { d.setAttribute('aria-pressed', String(i === no)); });
        document.getElementById('yil-levha').textContent = YILLAR[no].levha.toLocaleString('en');
        document.getElementById('yil-salon').textContent = YILLAR[no].salon + '%';
        document.getElementById('yil-avlu').textContent = YILLAR[no].avlu + '%';
    }
    dugmeler.forEach(function (d, i) { d.addEventListener('click', function () { yilAc(i); }); });
    yilAc(4);
})();

// Prototipler: telefonda hover yok, o yüzden dokununca da açılıp kapanıyor. Esc kapatıyor.
(function () {
    document.querySelectorAll('.deneme').forEach(function (b) {
        function kapat() { b.setAttribute('aria-expanded', 'false'); }
        b.addEventListener('click', function () { b.setAttribute('aria-expanded', String(b.getAttribute('aria-expanded') !== 'true')); });
        b.addEventListener('blur', kapat);
        b.addEventListener('mouseleave', function () { kapat(); b.classList.remove('kapali'); });
        b.addEventListener('keydown', function (e) { if (e.key === 'Escape') { kapat(); b.classList.add('kapali'); } });
        b.addEventListener('focus', function () { b.classList.remove('kapali'); });
    });
})();

// Araştırma paftası: fareyle tutup sürüklüyorum. Telefonda parmakla zaten kayıyor.
(function () {
    document.querySelectorAll('.serit').forEach(function (s) {
        var basX = 0, basKay = 0, tutuldu = false, kaydi = false;
        var dugme = s.nextElementSibling.querySelector('.serit-ac');
        function acKapat() {
            var acik = s.classList.toggle('acik');
            dugme.setAttribute('aria-expanded', String(acik));
            dugme.textContent = acik ? 'Close \u2212' : 'Open the whole board +';
        }
        dugme.addEventListener('click', acKapat);
        s.addEventListener('click', function (e) { if (!kaydi && e.target.tagName === 'IMG') acKapat(); kaydi = false; });
        s.addEventListener('pointerdown', function (e) {
            if (e.pointerType !== 'mouse' || e.button !== 0 || e.offsetY > s.clientHeight) return;   // alttaki çubuk kendi kendine çalışsın
            tutuldu = true; kaydi = false; basX = e.clientX; basKay = s.scrollLeft;
            s.classList.add('tutuldu');
        });
        s.addEventListener('pointermove', function (e) { 
            if (!tutuldu) return;
            if (Math.abs(e.clientX - basX) > 4 && !kaydi) { kaydi = true; s.setPointerCapture(e.pointerId); }   // az oynadıysa sürükleme değil, tıklama
            if (kaydi) s.scrollLeft = basKay - (e.clientX - basX);
        });
        function birak() { tutuldu = false; s.classList.remove('tutuldu'); }
        window.addEventListener('pointerup', birak);
        s.addEventListener('pointercancel', birak);
    });
})();

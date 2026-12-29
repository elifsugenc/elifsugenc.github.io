// Yıllara basınca salonun o yılki hali geliyor.
// Sayılar paftadan: ışık yüzdesi, o yıla kadar asılan levhalardan sonra kalan.
(function () {
    const YILLAR = [
        { levha: 0, salon: 100, avlu: 100 },
        { levha: 171, salon: 99, avlu: 89 },
        { levha: 434, salon: 84, avlu: 89 },
        { levha: 875, salon: 72, avlu: 79 },
        { levha: 955, salon: 68, avlu: 78 }
    ];
    const resimler = document.querySelectorAll('.yil-resimler img');
    const dugmeler = document.querySelectorAll('.yil-dugmeler button');

    function yilAc(no) {
        resimler.forEach(function (r, i) { r.classList.toggle('acik', i === no); });
        dugmeler.forEach(function (d, i) { d.setAttribute('aria-pressed', String(i === no)); });
        document.getElementById('yil-levha').textContent = YILLAR[no].levha;
        document.getElementById('yil-salon').textContent = YILLAR[no].salon + '%';
        document.getElementById('yil-avlu').textContent = YILLAR[no].avlu + '%';
    }
    dugmeler.forEach(function (d, i) { d.addEventListener('click', function () { yilAc(i); }); });
    yilAc(4);
})();

// Analytics beni saymasın diye. Analytics'ten önce yükleniyor.
// Kendi bilgisayarımdaki önizlemeler hiç sayılmıyor.
// Canlı sitede her tarayıcıda bir kere ?ben ile giriyorum, sonra hatırlıyor. ?ben=0 geri alıyor.
(function () {
    var yerel = location.protocol === 'file:' || /^(localhost|127\.0\.0\.1|\[::1\]|192\.168\.\d+\.\d+|.+\.localhost)$/.test(location.hostname);
    var ben = false;
    try {
        var adres = new URL(location.href);
        if (adres.searchParams.has('ben')) {
            var geriAl = adres.searchParams.get('ben') === '0';
            if (geriAl) localStorage.removeItem('beni-sayma'); else localStorage.setItem('beni-sayma', '1');
            adres.searchParams.delete('ben');
            history.replaceState(history.state, '', adres);   // linki birine atarsam o da sayılmaz olmasın
            alert(geriAl ? 'Bu tarayıcı yeniden sayılıyor.' : 'Tamam, bu tarayıcı artık sayılmıyor.');
        }
        ben = localStorage.getItem('beni-sayma') === '1';
    } catch (e) { /* kayıt kapalıysa herkes gibi sayılırım */ }
    if (yerel || ben) window['ga-disable-G-9TY3XQ7MBT'] = true;
})();

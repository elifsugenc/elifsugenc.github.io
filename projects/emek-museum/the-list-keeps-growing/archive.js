(() => {
    // Memorial archive of mining deaths in Türkiye (1983-2026).
    // Ölü sayısı için alt sınır yok: tek kişinin öldüğü kaza da burada.
    // 2013 sonrası için İSİG Meclisi raporundaki bütün isimler var, öncesi henüz eksik.
    // Sources: What Light Costs catalogue (p. 22, p. 64), Erol & Ürünveren (2021),
    // TMMOB MMO, GMİS, TBMM records, Bianet, Anadolu Ajansı, Hürriyet, Milliyet, Evrensel.
    const ARCHIVE_GROUPS = [
    {
        "date": "1983-03-07",
        "eventName": "Armutçuk mine disaster",
        "incidentTime": "17:50",
        "namesSource": "https://www.halkinsesi.com.tr/babalarinin-oldugu-maden-ocaginda-calisiyorlar; https://www.aa.com.tr/tr/gundem/kamuda-istihdamda-tarih-sinirlamasinin-kaldirilmasi-maden-kazalarinda-yasamini-yitirenlerin-yakinlarini-sevindirdi/2739872; https://www.haber1.com/genel/grizu-faciasinda-kaybettikleri-babalarini-39-yildir-dualarla-aniyorlar/; https://www.ereglihakimiyet.com/haberler.asp?id=19727; https://www.akittv.com.tr/aktuel/haber/48801-boyle-tevafuk-gorulmedi-aci-hikaye-kahrediyor",
        "timeSource": "https://www.yeniadimgazetesi.com/7-mart-1983-saat-1750",
        "names": [
            "Ahmet Yiğit",
            "Ali Artırmak",
            "Hasan Tura",
            "Hüseyin Okut",
            "Kemal Arıkan",
            "Necati Şahin"
        ],
        "unrecordedCount": 97,
        "notes": "Partial list (6 of 103). No complete digitized list of all 103 victims is published online across GMİS, TTK, TBMM, Wikipedia TR, or web news archives; full lists exist only in physical TTK/GMİS archives, the Kandilli memorial monument, and March 1983 print newspapers. All 6 names are verified from published anniversary/news reports interviewing surviving family members (some reports also quote bereaved children such as Yaşar Acar, İsmail Soner, and İsmail Yavuz without giving their fathers' first names, so those are omitted). Some sources (e.g. AA photo archive) cite 102 dead; GMİS, MMO, and TBMM cite 103."
    },
    {
        "date": "1983-04-10",
        "eventName": "Kozlu mine disaster (1983)",
        "incidentTime": "18:00",
        "namesSource": "https://www.zhaber.com.tr/onlari-unutmayalim",
        "timeSource": "https://api2.maden.org.tr/uploads/publicationFiles/2023-21-7-18-01-23-456870.pdf",
        "names": [
            "Hilmi Kurul",
            "Abdullah Dibek",
            "Mustafa Kuduz",
            "Şaban Döngelli",
            "Muzaffer Altuntaş",
            "Ahmet Demirkan",
            "Ali Rıza Terzioğlu",
            "İbrahim Acun",
            "Ahmet Acar",
            "Kemal Ayaz"
        ],
        "unrecordedCount": 0,
        "notes": "Complete (10 of 10). Names from GMİS General Secretary Hüseyin Kolçak's 11 April 2020 memorial list published in Z Haber, cross-verified (8 of 10 names) with surviving engineer Kemal Reşit Kutlu's memoir in TMMOB MMO 4 Aralık 2019 Madenciler Günü Bülteni (pp. 35-36) and TMMOB MMO obituary for Hilmi Kurul (https://www.maden.org.tr/uploads/portal/resimler/ekler/9fb05dd477d4ae6_ek.pdf). Date/time note: coal heating began on 10 April 1983, while the firedamp explosion during barrier sealing at TTK/EKİ Kozlu İhsaniye Ocağı (-425 level) occurred on 11 April 1983 just before 18:00 ('Saat 18:00'e gelirken'). Surname variant: Kolçak gives 'Ali Rıza Terzioğlu', whereas Kutlu's memoir gives 'Ali Rıza Telli'."
    },
    {
        "date": "1983-07-14",
        "eventName": "Yeni Çeltek mine disaster (1983)",
        "incidentTime": "03:00",
        "namesSource": "https://www.mto.org.tr/uploads/mto/contentFile_991_2708055ec05a854eea.pdf",
        "timeSource": "https://www.mto.org.tr/uploads/mto/contentFile_991_2708055ec05a854eea.pdf",
        "names": [
            "Duran Yıldırım",
            "Hasan Can",
            "Abdullah Savaş",
            "Ali Katırcı"
        ],
        "unrecordedCount": 1,
        "notes": "Partial (4 of 5). Directly read from front-page scan of Cumhuriyet (15 July 1983, archived on p. 16 of Merzifon TSO PDF), which reports a firedamp explosion around 03:00 on 14 July 1983 during cement-barrier work at Yeniçeltek, causing a runaway mine cart (dekovil) to strike workers; 4 of the 8 injured brought to Merzifon State Hospital died immediately (named above). Later MMO/İSİG catalogues list 5 dead (likely one of the 4 remaining injured—two of whom, Turan Eryaz and Büyükmehmet Kılıç, were listed as injured on p. 1—died later in hospital, but the 5th fatality's name was not found in open online archives)."
    },
    {
        "date": "1987-01-31",
        "eventName": "Kozlu mine collapse (1987)",
        "namesSource": "What Light Costs catalogue, p. 22",
        "timeSource": "What Light Costs catalogue, p. 22",
        "names": [],
        "unrecordedCount": 8,
        "notes": "None found (0 of 8) in open online archives. Confirmed as a collapse (göçük) on 31 January 1987 at TTK Kozlu TİM İncirharmanı İşletmesi killing 8 overtime miners (7 bodies recovered 1 Feb, buried 2 Feb 1987). Contemporary Hürriyet articles (1-3 Feb 1987) are indexed on https://teknolojikkazalar.org/show/mine_accident/465eba71470f7 without full text due to copyright, and Milliyet archive requires login."
    },
    {
        "date": "1990-01-31",
        "eventName": "Amasra mine disaster (1990)",
        "incidentTime": "06:30",
        "namesSource": "https://www.teknolojikkazalar.org/show/mine_accident/465ec0182c554",
        "timeSource": "https://www.teknolojikkazalar.org/show/mine_accident/465ec0182c554",
        "names": [],
        "unrecordedCount": 5,
        "notes": "None found (0 of 5) in open online archives. Firedamp explosion at TTK Amasra Müessesesi. Catalogues list 31 January 1990, while Teknolojik Kazalar Bilgi Sistemi records 1990/02/01 06:30 (citing Hürriyet 1-2 Feb 1990: initially 4 dead, rising to 5). Full newspaper articles from 1-2 Feb 1990 are not publicly accessible without archive login."
    },
    {
        "date": "1990-02-07",
        "eventName": "Yeni Çeltek mine disaster",
        "incidentTime": "19:30",
        "namesSource": "https://artigercek.com/guncel/yeni-celtek-maden-faciasinin-34uncu-yili-sag-kurtulanlar-o-gunu-anlatti-283271h; https://ilketv.com.tr/yeni-celtek-katliami-betonla-kapatilan-gercekler/; https://www.aa.com.tr/tr/turkiye/sehit-komutanin-koyunde-yas-var/22206",
        "timeSource": "https://artigercek.com/guncel/yeni-celtek-maden-faciasinin-34uncu-yili-sag-kurtulanlar-o-gunu-anlatti-283271h",
        "names": [
            "Ali Meç",
            "Dursun Kulaksız",
            "Hamza Meç",
            "Muharrem Baba",
            "Nusret Akgül",
            "Selman Meç",
            "Veli Topuz"
        ],
        "unrecordedCount": 61,
        "notes": "Partial list (7 of 68). No complete digitized list of all 68 victims is published online; full names and photos are displayed physically at the Kayadüzü Village Madenci Anıtı ve Anı Evi (Merzifon, Amasya) and held in Maden-İş Çeltek Branch archives. Explosion occurred at 19:30 during the 16:00-24:00 shift at 316 m depth ('243. uzunayak'). 65 bodies were recovered while 3 (Muharrem Baba, Selman Meç, Veli Topuz) remained entombed after the mine entrance was sealed with concrete to extinguish the fire."
    },
    {
        "date": "1992-03-03",
        "eventName": "Kozlu mine disaster",
        "incidentTime": "19:50",
        "namesSource": "https://www.zhaber.com.tr/3-mart-1992-kozlu-faciasinda-sehit-olan-263-maden-isçisinin-isimleri",
        "timeSource": "https://www.zhaber.com.tr/3-mart-1992-kozlu-faciasinda-sehit-olan-263-maden-isçisinin-isimleri",
        "ageContext": "Verified individual records from official casualty registry (3 March 1992)",
        "records": [
            {
                "name": "Celal KAPLANGİL",
                "regId": "2449401",
                "birthYear": 1949,
                "age": 43,
                "hometown": "Erzincan"
            },
            {
                "name": "Muzaffer TURKÖLÇ",
                "regId": "2473990",
                "birthYear": 1958,
                "age": 34,
                "hometown": "Zonguldak"
            },
            {
                "name": "Orhan AVŞAR",
                "regId": "10246945",
                "birthYear": 1957,
                "age": 35,
                "hometown": "Ereğli"
            },
            {
                "name": "Erol ÖZTÜRK",
                "regId": "14320609",
                "birthYear": 1960,
                "age": 32,
                "hometown": "Maçka"
            },
            {
                "name": "Ahmet NAZMAN",
                "regId": "2466578",
                "birthYear": 1956,
                "age": 36,
                "hometown": "Kozlu"
            },
            {
                "name": "Recep BAŞOĞLU",
                "regId": "12608999",
                "birthYear": 1953,
                "age": 39,
                "hometown": "Çaycuma"
            },
            {
                "name": "Kazım AYDIN",
                "regId": "2473300",
                "birthYear": 1954,
                "age": 38,
                "hometown": "Yenice"
            },
            {
                "name": "Recep TETİK",
                "regId": "2478583",
                "birthYear": 1961,
                "age": 31,
                "hometown": "Çaycuma"
            },
            {
                "name": "Muharrem SEZER",
                "regId": "2471017",
                "birthYear": 1955,
                "age": 37,
                "hometown": "Devrek"
            },
            {
                "name": "Muhammet MADAK",
                "regId": "10254756",
                "birthYear": 1954,
                "age": 38,
                "hometown": "Yenice"
            },
            {
                "name": "Enver TOPAL",
                "regId": "2456291",
                "birthYear": 1952,
                "age": 40,
                "hometown": "Devrek"
            },
            {
                "name": "Zekeriya MANTARCI",
                "regId": "13908915",
                "birthYear": 1962,
                "age": 30,
                "hometown": "Devrek"
            },
            {
                "name": "Necati KANCA",
                "regId": "2454176",
                "birthYear": 1951,
                "age": 41,
                "hometown": "Yenice"
            },
            {
                "name": "Şevki ÇENESİZ",
                "regId": "2454717",
                "birthYear": 1951,
                "age": 41,
                "hometown": "Yenice"
            },
            {
                "name": "Recep HATIL",
                "regId": "10242062",
                "birthYear": 1958,
                "age": 34,
                "hometown": "Devrek"
            },
            {
                "name": "Ahmet ÇİLLİ",
                "regId": "9395643",
                "birthYear": 1955,
                "age": 37,
                "hometown": "Devrek"
            },
            {
                "name": "Hasn TAŞÇI",
                "regId": "2471177",
                "birthYear": 1955,
                "age": 37,
                "hometown": "Devrek"
            },
            {
                "name": "Nevzat KIZILBOĞA",
                "regId": "2481839",
                "birthYear": 1959,
                "age": 33,
                "hometown": "Ereğli"
            },
            {
                "name": "Şaban DEMİRBAY",
                "regId": "2476600",
                "birthYear": 1958,
                "age": 34,
                "hometown": "Ereğli"
            },
            {
                "name": "Şeref DEMİRBAY",
                "regId": "2477821",
                "birthYear": 1955,
                "age": 37,
                "hometown": "Ereğli"
            },
            {
                "name": "Ahmet BAYRAM",
                "regId": "8204365",
                "birthYear": 1954,
                "age": 38,
                "hometown": "Devrek"
            },
            {
                "name": "Nafız ELİİYİ",
                "regId": "2452361",
                "birthYear": 1950,
                "age": 42,
                "hometown": "Devrek"
            },
            {
                "name": "Bayram ÇİLLİ",
                "regId": "2452942",
                "birthYear": 1951,
                "age": 41,
                "hometown": "Devrek"
            },
            {
                "name": "Şeref KARAHAN",
                "regId": "2456060",
                "birthYear": 1952,
                "age": 40,
                "hometown": "Ereğli"
            },
            {
                "name": "Ziya ODABAŞ",
                "regId": "2476225",
                "birthYear": 1954,
                "age": 38,
                "hometown": "Yenice"
            },
            {
                "name": "İzzet ARAT",
                "regId": "5634876",
                "birthYear": 1951,
                "age": 41,
                "hometown": "Yenice"
            },
            {
                "name": "M.Emin SUBAŞI",
                "regId": "14319209",
                "birthYear": 1964,
                "age": 28,
                "hometown": "Devrek"
            },
            {
                "name": "Yakup KOZLU",
                "regId": "13857782",
                "birthYear": 1962,
                "age": 30,
                "hometown": "Devrek"
            },
            {
                "name": "Zihni KORKMAZ",
                "regId": "2475672",
                "birthYear": 1957,
                "age": 35,
                "hometown": "Yenice"
            },
            {
                "name": "Talat GÜMÜŞTAŞ",
                "regId": "2429676",
                "birthYear": 1943,
                "age": 49,
                "hometown": "Devrek"
            },
            {
                "name": "Recep TERZİOĞLU",
                "regId": "10263025",
                "birthYear": 1955,
                "age": 37,
                "hometown": "Devrek"
            },
            {
                "name": "Şaban SİVRİ",
                "regId": "2476184",
                "birthYear": 1957,
                "age": 35,
                "hometown": "Devrek"
            },
            {
                "name": "İsmail ACAR",
                "regId": "2477356",
                "birthYear": 1959,
                "age": 33,
                "hometown": "Çaycuma"
            },
            {
                "name": "Emin KUNDAKÇI",
                "regId": "2473224",
                "birthYear": 1955,
                "age": 37,
                "hometown": "Devrek"
            },
            {
                "name": "Hüseyin KARATAŞ",
                "regId": "10247295",
                "birthYear": 1954,
                "age": 38,
                "hometown": "Devrek"
            },
            {
                "name": "Satılmış KARAÇAM",
                "regId": "2481843",
                "birthYear": 1965,
                "age": 27,
                "hometown": "Devrek"
            },
            {
                "name": "Ahmet AYHAN",
                "regId": "2442860",
                "birthYear": 1947,
                "age": 45,
                "hometown": "Kozlu"
            },
            {
                "name": "Reşat YAMAN",
                "regId": "2476244",
                "birthYear": 1957,
                "age": 35,
                "hometown": "Ereğli"
            },
            {
                "name": "Ramazan ÇAKAR",
                "regId": "2473138",
                "birthYear": 1955,
                "age": 37,
                "hometown": "Ereğli"
            },
            {
                "name": "İsmail ZORBA",
                "regId": "2476238",
                "birthYear": 1958,
                "age": 34,
                "hometown": "Devrek"
            },
            {
                "name": "Ersin ARSLAN",
                "regId": "5614099",
                "birthYear": 1953,
                "age": 39,
                "hometown": "Devrek"
            },
            {
                "name": "Recep TAŞCI",
                "regId": "2472743",
                "birthYear": 1955,
                "age": 37,
                "hometown": "Devrek"
            },
            {
                "name": "Sabri TERZİ",
                "regId": "10263026",
                "birthYear": 1955,
                "age": 37,
                "hometown": "Devrek"
            },
            {
                "name": "Şükrü ÖZTÜRK",
                "regId": "2476651",
                "birthYear": 1956,
                "age": 36,
                "hometown": "Ereğli"
            },
            {
                "name": "Ali AKÇABELEN",
                "regId": "2463744",
                "birthYear": 1950,
                "age": 42,
                "hometown": "Devrek"
            },
            {
                "name": "Durmuş KOCADAYI",
                "regId": "2457088",
                "birthYear": 1951,
                "age": 41,
                "hometown": "Devrek"
            },
            {
                "name": "Bekir ÇELİK",
                "regId": "2457584",
                "birthYear": 1951,
                "age": 41,
                "hometown": "Devrek"
            },
            {
                "name": "Sabahattin AYTAN",
                "regId": "16693982",
                "birthYear": 1965,
                "age": 27,
                "hometown": "Kozlu"
            },
            {
                "name": "Recep KİREN",
                "regId": "5599141",
                "birthYear": 1950,
                "age": 42,
                "hometown": "Devrek"
            },
            {
                "name": "Hidayet DERİN",
                "regId": "5177221",
                "birthYear": 1950,
                "age": 42,
                "hometown": "Devrek"
            },
            {
                "name": "Muharem KÖSE",
                "regId": "9576626",
                "birthYear": 1958,
                "age": 34,
                "hometown": "Devrek"
            },
            {
                "name": "Hakkı SAĞIR",
                "regId": "5179985",
                "birthYear": 1950,
                "age": 42,
                "hometown": "Devrek"
            },
            {
                "name": "İbrahim ELİİYİ",
                "regId": "2462207",
                "birthYear": 1954,
                "age": 38,
                "hometown": "Devrek"
            },
            {
                "name": "Hüseyin SARIOĞLU",
                "regId": "2463830",
                "birthYear": 1948,
                "age": 44,
                "hometown": "Devrek"
            },
            {
                "name": "Muzaffer KABAOĞLU",
                "regId": "2439578",
                "birthYear": 1945,
                "age": 47,
                "hometown": "Devrek"
            },
            {
                "name": "Sefer ÇATAKLI",
                "regId": "2465734",
                "birthYear": 1955,
                "age": 37,
                "hometown": "Devrek"
            },
            {
                "name": "Yaşar KARA",
                "regId": "9344390",
                "birthYear": 1955,
                "age": 37,
                "hometown": "Maçka"
            },
            {
                "name": "Hüseyin OKUMUŞ",
                "regId": "2470774",
                "birthYear": 1954,
                "age": 38,
                "hometown": "Kozlu"
            },
            {
                "name": "Sefer KARADAYI",
                "regId": "2481844",
                "birthYear": 1959,
                "age": 33,
                "hometown": "Devrek"
            },
            {
                "name": "Muharrem BAŞLI",
                "regId": "2476078",
                "birthYear": 1958,
                "age": 34,
                "hometown": "Devrek"
            },
            {
                "name": "Sezai KARABÜGÜL",
                "regId": "2453041",
                "birthYear": 1950,
                "age": 42,
                "hometown": "Ereğli"
            },
            {
                "name": "M.Ali TERZİ",
                "regId": "30086719",
                "birthYear": 1960,
                "age": 32,
                "hometown": "Devrek"
            },
            {
                "name": "Muharrem AYDIN",
                "regId": "2471220",
                "birthYear": 1953,
                "age": 39,
                "hometown": "Devrek"
            },
            {
                "name": "Niyazi TAŞCI",
                "regId": "2472748",
                "birthYear": 1955,
                "age": 37,
                "hometown": "Devrek"
            },
            {
                "name": "Dursun DERİN",
                "regId": "2471162",
                "birthYear": 1955,
                "age": 37,
                "hometown": "Devrek"
            },
            {
                "name": "Recep ÖZOĞLU",
                "regId": "2464741",
                "birthYear": 1950,
                "age": 42,
                "hometown": "Devrek"
            },
            {
                "name": "A.Osman YOLCU",
                "regId": "2451737",
                "birthYear": 1950,
                "age": 42,
                "hometown": "Devrek"
            },
            {
                "name": "Şaban KÖSEOĞLU",
                "regId": "2481243",
                "birthYear": 1962,
                "age": 30,
                "hometown": "Devrek"
            },
            {
                "name": "Talat SARAÇ",
                "regId": "10837872",
                "birthYear": 1959,
                "age": 33,
                "hometown": "Devrek"
            },
            {
                "name": "Kemal AKÇAPINAR",
                "regId": "2476668",
                "birthYear": 1954,
                "age": 38,
                "hometown": "Devrek"
            },
            {
                "name": "Rıza KAYAALTI",
                "regId": "2466018",
                "birthYear": 1955,
                "age": 37,
                "hometown": "Devrek"
            },
            {
                "name": "A.İhsan GÖKYAR",
                "regId": "2478721",
                "birthYear": 1960,
                "age": 32,
                "hometown": "Devrek"
            },
            {
                "name": "Aziz YILMAZ",
                "regId": "5619074",
                "birthYear": 1953,
                "age": 39,
                "hometown": "Devrek"
            },
            {
                "name": "İsmail KARAASLAN",
                "regId": "2465385",
                "birthYear": 1955,
                "age": 37,
                "hometown": "Kozlu"
            },
            {
                "name": "Muhammet KARAYANIK",
                "regId": "10248220",
                "birthYear": 1960,
                "age": 32,
                "hometown": "Devrek"
            },
            {
                "name": "A.Yılmaz ENSECİ",
                "regId": "2482565",
                "birthYear": 1961,
                "age": 31,
                "hometown": "Devrek"
            },
            {
                "name": "Tahsin KARAYANIK",
                "regId": "2458154",
                "birthYear": 1951,
                "age": 41,
                "hometown": "Devrek"
            },
            {
                "name": "Hasan CANBAŞ",
                "regId": "10247250",
                "birthYear": 1957,
                "age": 35,
                "hometown": "Devrek"
            },
            {
                "name": "Duran SUER",
                "regId": "2481830",
                "birthYear": 1960,
                "age": 32,
                "hometown": "Devrek"
            },
            {
                "name": "Nevzat KARAYANIK",
                "regId": "10247304",
                "birthYear": 1951,
                "age": 41,
                "hometown": "Devrek"
            },
            {
                "name": "Tahir ADATEPE",
                "regId": "10276912",
                "birthYear": 1955,
                "age": 37,
                "hometown": "Devrek"
            },
            {
                "name": "Kudret YAMAN",
                "regId": "12075274",
                "birthYear": 1959,
                "age": 33,
                "hometown": "Zonguldak"
            },
            {
                "name": "Hasan ÖZBAY",
                "regId": "2478071",
                "birthYear": 1960,
                "age": 32,
                "hometown": "Devrek"
            },
            {
                "name": "Recep BAYRAM",
                "regId": "14922884",
                "birthYear": 1963,
                "age": 29,
                "hometown": "Devrek"
            },
            {
                "name": "Hasan ÖZDAL",
                "regId": "9468896",
                "birthYear": 1952,
                "age": 40,
                "hometown": "Devrek"
            },
            {
                "name": "İsmail ÇALTEPE",
                "regId": "2472751",
                "birthYear": 1959,
                "age": 33,
                "hometown": "Devrek"
            },
            {
                "name": "Şakir KARAÇAM",
                "regId": "2454596",
                "birthYear": 1952,
                "age": 40,
                "hometown": "Devrek"
            },
            {
                "name": "Mehmet GÖKYAR",
                "regId": "10248213",
                "birthYear": 1961,
                "age": 31,
                "hometown": "Devrek"
            },
            {
                "name": "Muhammet KARAÇAM",
                "regId": "10247289",
                "birthYear": 1956,
                "age": 36,
                "hometown": "Devrek"
            },
            {
                "name": "Yaşar KARAÇAM",
                "regId": "2451822",
                "birthYear": 1950,
                "age": 42,
                "hometown": "Devrek"
            },
            {
                "name": "Firuzan AKTEPE",
                "regId": "10245611",
                "birthYear": 1956,
                "age": 36,
                "hometown": "Devrek"
            },
            {
                "name": "Abdullah GÖKBAŞ",
                "regId": "2447506",
                "birthYear": 1949,
                "age": 43,
                "hometown": "Devrek"
            },
            {
                "name": "Hakkı GÖKKAYA",
                "regId": "10266237",
                "birthYear": 1960,
                "age": 32,
                "hometown": "Devrek"
            },
            {
                "name": "Mustafa BIYIKLI",
                "regId": "10258851",
                "birthYear": 1958,
                "age": 34,
                "hometown": "Devrek"
            },
            {
                "name": "İshak KARAYANIK",
                "regId": "10258317",
                "birthYear": 1958,
                "age": 34,
                "hometown": "Devrek"
            },
            {
                "name": "Satılmış ALÇANLI",
                "regId": "10244963",
                "birthYear": 1959,
                "age": 33,
                "hometown": "Devrek"
            },
            {
                "name": "Kadir KALAYCI",
                "regId": "10247285",
                "birthYear": 1952,
                "age": 40,
                "hometown": "Devrek"
            },
            {
                "name": "Satılmış KARAHAN",
                "regId": "2471210",
                "birthYear": 1955,
                "age": 37,
                "hometown": "Ereğli"
            },
            {
                "name": "Arif KOCAMAN",
                "regId": "2477771",
                "birthYear": 1959,
                "age": 33,
                "hometown": "Devrek"
            },
            {
                "name": "Sait YILDIZ",
                "regId": "2458061",
                "birthYear": 1948,
                "age": 44,
                "hometown": "Bartın"
            },
            {
                "name": "Recep KULAÇ",
                "regId": "10265613",
                "birthYear": 1959,
                "age": 33,
                "hometown": "Devrek"
            },
            {
                "name": "A.Rıza ARSLAN",
                "regId": "2460891",
                "birthYear": 1952,
                "age": 40,
                "hometown": "Ereğli"
            },
            {
                "name": "Kadir ÇAM",
                "regId": "2454105",
                "birthYear": 1951,
                "age": 41,
                "hometown": "Ereğli"
            },
            {
                "name": "Cemal YILMAZ",
                "regId": "2455588",
                "birthYear": 1948,
                "age": 44,
                "hometown": "Ereğli"
            },
            {
                "name": "Recep TELLİOĞLU",
                "regId": "10968352",
                "birthYear": 1963,
                "age": 29,
                "hometown": "Devrek"
            },
            {
                "name": "Sefer KÖSE",
                "regId": "2452355",
                "birthYear": 1951,
                "age": 41,
                "hometown": "Devrek"
            },
            {
                "name": "Ahmet BAYRAM",
                "regId": "14318232",
                "birthYear": 1964,
                "age": 28,
                "hometown": "Devrek"
            },
            {
                "name": "Hüseyin TAŞÇI",
                "regId": "2473241",
                "birthYear": 1956,
                "age": 36,
                "hometown": "Devrek"
            },
            {
                "name": "Yusuf DERİN",
                "regId": "14184955",
                "birthYear": 1963,
                "age": 29,
                "hometown": "Devrek"
            },
            {
                "name": "Halit TOPAL",
                "regId": "2482510",
                "birthYear": 1965,
                "age": 27,
                "hometown": "Devrek"
            },
            {
                "name": "Mehmet YANIK",
                "regId": "10207266",
                "birthYear": 1958,
                "age": 34,
                "hometown": "Devrek"
            },
            {
                "name": "Mehmet KÖSE",
                "regId": "2473488",
                "birthYear": 1953,
                "age": 39,
                "hometown": "Devrek"
            },
            {
                "name": "Muhammet ELİİYİ",
                "regId": "2481257",
                "birthYear": 1963,
                "age": 29,
                "hometown": "Devrek"
            },
            {
                "name": "Şaban AKKURT",
                "regId": "7421067",
                "birthYear": 1957,
                "age": 35,
                "hometown": "Devrek"
            },
            {
                "name": "Remzi DERİN",
                "regId": "2460863",
                "birthYear": 1953,
                "age": 39,
                "hometown": "Devrek"
            },
            {
                "name": "Hüseyin TOPAL",
                "regId": "2459108",
                "birthYear": 1953,
                "age": 39,
                "hometown": "Devrek"
            },
            {
                "name": "Ramazan MUMCU",
                "regId": "10259900",
                "birthYear": 1958,
                "age": 34,
                "hometown": "Kozlu"
            },
            {
                "name": "İsmail TAŞKIN",
                "regId": "2453053",
                "birthYear": 1946,
                "age": 46,
                "hometown": "Kozlu"
            },
            {
                "name": "Burhan ÇIRAK",
                "regId": "2479657",
                "birthYear": 1961,
                "age": 31,
                "hometown": "Devrek"
            },
            {
                "name": "İbrahim DEMİRHAN",
                "regId": "2465743",
                "birthYear": 1950,
                "age": 42,
                "hometown": "Ereğli"
            },
            {
                "name": "Ekrem KAYIK",
                "regId": "12507364",
                "birthYear": 1960,
                "age": 32,
                "hometown": "Kastamonu"
            },
            {
                "name": "Metin DEMİROĞLU",
                "regId": "13863088",
                "birthYear": 1960,
                "age": 32,
                "hometown": "Ordu"
            },
            {
                "name": "Cemali TETİK",
                "regId": "2456295",
                "birthYear": 1947,
                "age": 45,
                "hometown": "Yenice"
            },
            {
                "name": "Kemal KAYAOĞLU",
                "regId": "2479650",
                "birthYear": 1959,
                "age": 33,
                "hometown": "Yenice"
            },
            {
                "name": "Sami AYNAGÖZ",
                "regId": "10254662",
                "birthYear": 1955,
                "age": 37,
                "hometown": "Karabük"
            },
            {
                "name": "Satılmış USLUBAŞ",
                "regId": "2450054",
                "birthYear": 1950,
                "age": 42,
                "hometown": "Devrek"
            },
            {
                "name": "A.Rıza KILAV",
                "regId": "2457574",
                "birthYear": 1952,
                "age": 40,
                "hometown": "Devrek"
            },
            {
                "name": "Mehmet BÜKRÜCÜ",
                "regId": "2474397",
                "birthYear": 1952,
                "age": 40,
                "hometown": "Devrek"
            },
            {
                "name": "Satılmış ERMİŞ",
                "regId": "2477811",
                "birthYear": 1959,
                "age": 33,
                "hometown": "Devrek"
            },
            {
                "name": "Orhan TOPAL",
                "regId": "2474453",
                "birthYear": 1964,
                "age": 28,
                "hometown": "Devrek"
            },
            {
                "name": "Berat ŞEN",
                "regId": "13914313",
                "birthYear": 1960,
                "age": 32,
                "hometown": "Zonguldak"
            },
            {
                "name": "Hüseyin KELEZ",
                "regId": "2481444",
                "birthYear": 1960,
                "age": 32,
                "hometown": "Devrek"
            },
            {
                "name": "Mustafa BAYRAK",
                "regId": "5615465",
                "birthYear": 1946,
                "age": 46,
                "hometown": "Kurucaşile"
            },
            {
                "name": "Ahmet GÖZEN",
                "regId": "2479140",
                "birthYear": 1957,
                "age": 35,
                "hometown": "Trabzon"
            },
            {
                "name": "Hüseyin SÖNMEZ",
                "regId": "2640267",
                "birthYear": 1956,
                "age": 36,
                "hometown": "Erzincan"
            },
            {
                "name": "Niyazi FİLİZ",
                "regId": "2455427",
                "birthYear": 1947,
                "age": 45,
                "hometown": "Ordu"
            },
            {
                "name": "Cahit GÜNGÖR",
                "regId": "9085217",
                "birthYear": 1955,
                "age": 37,
                "hometown": "Kars"
            },
            {
                "name": "Hüseyin TURAN",
                "regId": "2460916",
                "birthYear": 1949,
                "age": 43,
                "hometown": "Ereğli"
            },
            {
                "name": "Recep KİRİŞ",
                "regId": "2451825",
                "birthYear": 1950,
                "age": 42,
                "hometown": "Devrek"
            },
            {
                "name": "Satılmış AYDOĞAN",
                "regId": "2459841",
                "birthYear": 1948,
                "age": 44,
                "hometown": "Ereğli"
            },
            {
                "name": "Durali GÜLBAĞ",
                "regId": "2477412",
                "birthYear": 1959,
                "age": 33,
                "hometown": "Çankırı"
            },
            {
                "name": "Orhan SAKA",
                "regId": "2478551",
                "birthYear": 1962,
                "age": 30,
                "hometown": "Devrek"
            },
            {
                "name": "Fahrettin KARGA",
                "regId": "16501957",
                "birthYear": 1959,
                "age": 33,
                "hometown": "Devrek"
            },
            {
                "name": "Ferahmuz KILIÇOĞLU",
                "regId": "2458449",
                "birthYear": 1947,
                "age": 45,
                "hometown": "Posof"
            },
            {
                "name": "Mehmet Ali KALAYCI",
                "regId": "14320512",
                "birthYear": 1960,
                "age": 32,
                "hometown": "Trabzon"
            },
            {
                "name": "Mustafa KESER",
                "regId": "10279843",
                "birthYear": 1959,
                "age": 33,
                "hometown": "Zonguldak"
            },
            {
                "name": "İhsan KARAPINAR",
                "regId": "5629318",
                "birthYear": 1956,
                "age": 36,
                "hometown": "Zonguldak"
            },
            {
                "name": "Mevlüt YAZGAN",
                "regId": "2472761",
                "birthYear": 1954,
                "age": 38,
                "hometown": "Kozlu"
            },
            {
                "name": "Ramazan KALAFAT",
                "regId": "5616616",
                "birthYear": 1953,
                "age": 39,
                "hometown": "Kozlu"
            },
            {
                "name": "Mehmet TERZİ",
                "regId": "2431022",
                "birthYear": 1943,
                "age": 49,
                "hometown": "Devrek"
            },
            {
                "name": "Recep ALDIRMAZ",
                "regId": "2455484",
                "birthYear": 1952,
                "age": 40,
                "hometown": "Ereğli"
            },
            {
                "name": "Galip ÖZEN",
                "regId": "2473219",
                "birthYear": 1955,
                "age": 37,
                "hometown": "Ereğli"
            },
            {
                "name": "Mehmet ÜNLÜ",
                "regId": "2470803",
                "birthYear": 1954,
                "age": 38,
                "hometown": "Ereğli"
            },
            {
                "name": "Mustafa GEMİCİOĞLU",
                "regId": "10261830",
                "birthYear": 1954,
                "age": 38,
                "hometown": "Zonguldak"
            },
            {
                "name": "Ahmet ÇOLAK",
                "regId": "2450910",
                "birthYear": 1950,
                "age": 42,
                "hometown": "Devrek"
            },
            {
                "name": "Turgut ESEN",
                "regId": "2477340",
                "birthYear": 1958,
                "age": 34,
                "hometown": "Posof"
            },
            {
                "name": "Mehmet AYDIN",
                "regId": "2453012",
                "birthYear": 1945,
                "age": 47,
                "hometown": "Kozlu"
            },
            {
                "name": "Muharrem OĞUZ",
                "regId": "2473235",
                "birthYear": 1956,
                "age": 36,
                "hometown": "Devrek"
            },
            {
                "name": "Cemal SEZER",
                "regId": "2452868",
                "birthYear": 1951,
                "age": 41,
                "hometown": "Kozlu"
            },
            {
                "name": "Mehmet KIZILKAYPAK",
                "regId": "2472753",
                "birthYear": 1950,
                "age": 42,
                "hometown": "Bartın"
            },
            {
                "name": "Coşkun ÇETİN",
                "regId": "2476160",
                "birthYear": 1957,
                "age": 35,
                "hometown": "Kozlu"
            },
            {
                "name": "Dursun BOZACIOĞLU",
                "regId": "16685747",
                "birthYear": 1964,
                "age": 28,
                "hometown": "Kozlu"
            },
            {
                "name": "Mustafa ÇİV",
                "regId": "2475725",
                "birthYear": 1955,
                "age": 37,
                "hometown": "Kozlu"
            },
            {
                "name": "Recep BOZACIOĞLU",
                "regId": "2478083",
                "birthYear": 1958,
                "age": 34,
                "hometown": "Kozlu"
            },
            {
                "name": "Mevlüt ÇAKMAKÇI",
                "regId": "2482536",
                "birthYear": 1963,
                "age": 29,
                "hometown": "Kozlu"
            },
            {
                "name": "Bekir ÇAKMAKÇI",
                "regId": "2475786",
                "birthYear": 1959,
                "age": 33,
                "hometown": "Kozlu"
            },
            {
                "name": "Sadettin İNAN",
                "regId": "2449377",
                "birthYear": 1949,
                "age": 43,
                "hometown": "Kozlu"
            },
            {
                "name": "Şerafettin ERDOĞAN",
                "regId": "2452049",
                "birthYear": 1951,
                "age": 41,
                "hometown": "Ereğli"
            },
            {
                "name": "Sefer ORHAN",
                "regId": "2447645",
                "birthYear": 1949,
                "age": 43,
                "hometown": "Ereğli"
            },
            {
                "name": "Muharrem KARAGÖZ",
                "regId": "2451535",
                "birthYear": 1950,
                "age": 42,
                "hometown": "Ereğli"
            },
            {
                "name": "Kasım TAYTEKİN",
                "regId": "2453291",
                "birthYear": 1951,
                "age": 41,
                "hometown": "Ereğli"
            },
            {
                "name": "Hüseyin TAYTEKİN",
                "regId": "2454449",
                "birthYear": 1951,
                "age": 41,
                "hometown": "Ereğli"
            },
            {
                "name": "Hayrettin KARAHAN",
                "regId": "2473186",
                "birthYear": 1949,
                "age": 43,
                "hometown": "Ereğli"
            },
            {
                "name": "A.Ali KARAKUŞ",
                "regId": "2473204",
                "birthYear": 1955,
                "age": 37,
                "hometown": "Ereğli"
            },
            {
                "name": "Mevlüt YILDIZHAN",
                "regId": "2476188",
                "birthYear": 1959,
                "age": 33,
                "hometown": "Ereğli"
            },
            {
                "name": "Recep YANAZ",
                "regId": "2477904",
                "birthYear": 1961,
                "age": 31,
                "hometown": "Ereğli"
            },
            {
                "name": "Kadir YILDIZHAN",
                "regId": "2479130",
                "birthYear": 1959,
                "age": 33,
                "hometown": "Ereğli"
            },
            {
                "name": "Necati ERDOĞAN",
                "regId": "9568754",
                "birthYear": 1956,
                "age": 36,
                "hometown": "Ereğli"
            },
            {
                "name": "Bayram AYDIN",
                "regId": "13911864",
                "birthYear": 1964,
                "age": 28,
                "hometown": "Ereğli"
            },
            {
                "name": "Mevlüt ERDOĞAN",
                "regId": "15808384",
                "birthYear": 1963,
                "age": 29,
                "hometown": "Ereğli"
            },
            {
                "name": "Mustafa ERDOĞAN",
                "regId": "16808385",
                "birthYear": 1961,
                "age": 31,
                "hometown": "Ereğli"
            },
            {
                "name": "İdris AYDOĞMUŞ",
                "regId": "2456371",
                "birthYear": 1952,
                "age": 40,
                "hometown": "Kozlu"
            },
            {
                "name": "Şaban YAVUZ",
                "regId": "2458111",
                "birthYear": 1952,
                "age": 40,
                "hometown": "Kozlu"
            },
            {
                "name": "Hamza YILMAZ",
                "regId": "2457851",
                "birthYear": 1953,
                "age": 39,
                "hometown": "Ereğli"
            },
            {
                "name": "Kadir KARAKUŞ",
                "regId": "2457268",
                "birthYear": 1952,
                "age": 40,
                "hometown": "Ereğli"
            },
            {
                "name": "Mehmet ÖZTÜRK",
                "regId": "2481241",
                "birthYear": 1964,
                "age": 28,
                "hometown": "Ereğli"
            },
            {
                "name": "Nizamettin TURGUT",
                "regId": "2471544",
                "birthYear": 1951,
                "age": 41,
                "hometown": "Yenice"
            },
            {
                "name": "Hüseyin ÇELEBİ",
                "regId": "24757789",
                "birthYear": 1956,
                "age": 36,
                "hometown": "Kozlu"
            },
            {
                "name": "Mustafa ŞAHİN",
                "regId": "5626757",
                "birthYear": 1954,
                "age": 38,
                "hometown": "Kozlu"
            },
            {
                "name": "Sabahattin GÖKTAŞ",
                "regId": "2476543",
                "birthYear": 1959,
                "age": 33,
                "hometown": "Yenice"
            },
            {
                "name": "Cevat KAZAN",
                "regId": "5638207",
                "birthYear": 1955,
                "age": 37,
                "hometown": "Yenice"
            },
            {
                "name": "Osman ÇATALÇAM",
                "regId": "8196875",
                "birthYear": 1958,
                "age": 34,
                "hometown": "Yenice"
            },
            {
                "name": "Ali DURAK",
                "regId": "10253225",
                "birthYear": 1957,
                "age": 35,
                "hometown": "Yenice"
            },
            {
                "name": "Kadir YAĞBASAN",
                "regId": "13908107",
                "birthYear": 1966,
                "age": 26,
                "hometown": "Yenice"
            },
            {
                "name": "Salih DURAK",
                "regId": "14320119",
                "birthYear": 1965,
                "age": 27,
                "hometown": "Yenice"
            },
            {
                "name": "Ahmet BAKIRCIK",
                "regId": "14320795",
                "birthYear": 1966,
                "age": 26,
                "hometown": "Yenice"
            },
            {
                "name": "Bilal ÖZKAYA",
                "regId": "2476648",
                "birthYear": 1958,
                "age": 34,
                "hometown": "Kozlu"
            },
            {
                "name": "Şevket KÖROĞLU",
                "regId": "2477774",
                "birthYear": 1959,
                "age": 33,
                "hometown": "Devrek"
            },
            {
                "name": "Durdu ALTAY",
                "regId": "5613456",
                "birthYear": 1955,
                "age": 37,
                "hometown": "Kozlu"
            },
            {
                "name": "Vedat İNAL",
                "regId": "16685699",
                "birthYear": 1964,
                "age": 28,
                "hometown": "Ereğli"
            },
            {
                "name": "Memiş ÖZDEMİR",
                "regId": "2476218",
                "birthYear": 1956,
                "age": 36,
                "hometown": "Ereğli"
            },
            {
                "name": "Ahmet KORKMAZ",
                "regId": "2476228",
                "birthYear": 1959,
                "age": 33,
                "hometown": "Ereğli"
            },
            {
                "name": "İlyas İNAL",
                "regId": "2476287",
                "birthYear": 1957,
                "age": 35,
                "hometown": "Ereğli"
            },
            {
                "name": "Halil İNAL",
                "regId": "2476288",
                "birthYear": 1958,
                "age": 34,
                "hometown": "Ereğli"
            },
            {
                "name": "Fehmi KAYACAN",
                "regId": "2481245",
                "birthYear": 1957,
                "age": 35,
                "hometown": "Ereğli"
            },
            {
                "name": "Yılmaz KARAHAN",
                "regId": "10284875",
                "birthYear": 1954,
                "age": 38,
                "hometown": "Ereğli"
            },
            {
                "name": "Yakup KILIÇARSLAN",
                "regId": "13956477",
                "birthYear": 1958,
                "age": 34,
                "hometown": "Ereğli"
            },
            {
                "name": "Kenan ÖZSOY",
                "regId": "2471151",
                "birthYear": 1948,
                "age": 44,
                "hometown": "Ereğli"
            },
            {
                "name": "Muhterem DOĞANCI",
                "regId": "2429141",
                "birthYear": 1943,
                "age": 49,
                "hometown": "Devrek"
            },
            {
                "name": "Osman KARAKÖK",
                "regId": "2451554",
                "birthYear": 1950,
                "age": 42,
                "hometown": "Devrek"
            },
            {
                "name": "Satılmış TÜRKMEN",
                "regId": "2473994",
                "birthYear": 1956,
                "age": 36,
                "hometown": "Devrek"
            },
            {
                "name": "K.Cemali ÖREN",
                "regId": "2454053",
                "birthYear": 1951,
                "age": 41,
                "hometown": "Yenice"
            },
            {
                "name": "Hüsnü AYAN",
                "regId": "2448421",
                "birthYear": 1949,
                "age": 43,
                "hometown": "Yenice"
            },
            {
                "name": "Satılmış ÇANAKÇI",
                "regId": "2458440",
                "birthYear": 1953,
                "age": 39,
                "hometown": "Yenice"
            },
            {
                "name": "Satılmış ÇANAKÇI",
                "regId": "2476548",
                "birthYear": 1957,
                "age": 35,
                "hometown": "Yenice"
            },
            {
                "name": "Necip ÇANAKÇI",
                "regId": "2476549",
                "birthYear": 1956,
                "age": 36,
                "hometown": "Yenice"
            },
            {
                "name": "Mustafa ÇANAKÇI",
                "regId": "2476550",
                "birthYear": 1957,
                "age": 35,
                "hometown": "Yenice"
            },
            {
                "name": "İsa AYAN",
                "regId": "2477925",
                "birthYear": 1960,
                "age": 32,
                "hometown": "Yenice"
            },
            {
                "name": "Yaşar KUZÖREN",
                "regId": "2478998",
                "birthYear": 1955,
                "age": 37,
                "hometown": "Yenice"
            },
            {
                "name": "Şahin ÇAYLI",
                "regId": "2479952",
                "birthYear": 1966,
                "age": 26,
                "hometown": "Yenice"
            },
            {
                "name": "Mustafa ÇAYLI",
                "regId": "2479953",
                "birthYear": 1960,
                "age": 32,
                "hometown": "Yenice"
            },
            {
                "name": "Nizamettin KAHVECİ",
                "regId": "2479956",
                "birthYear": 1967,
                "age": 25,
                "hometown": "Yenice"
            },
            {
                "name": "Şenol KAHVECİ",
                "regId": "2479957",
                "birthYear": 1963,
                "age": 29,
                "hometown": "Yenice"
            },
            {
                "name": "Ahmet ÇAYLI",
                "regId": "10266197",
                "birthYear": 1956,
                "age": 36,
                "hometown": "Yenice"
            },
            {
                "name": "Hilmi AYAN",
                "regId": "10289419",
                "birthYear": 1953,
                "age": 39,
                "hometown": "Yenice"
            },
            {
                "name": "Metin KAHVECİ",
                "regId": "14320738",
                "birthYear": 1961,
                "age": 31,
                "hometown": "Yenice"
            },
            {
                "name": "Metin ÇANAKÇI",
                "regId": "14327001",
                "birthYear": 1966,
                "age": 26,
                "hometown": "Yenice"
            },
            {
                "name": "Erdal KAHVECİ",
                "regId": "16684969",
                "birthYear": 1967,
                "age": 25,
                "hometown": "Yenice"
            },
            {
                "name": "Hilmi AYAN",
                "regId": "16696812",
                "birthYear": 1962,
                "age": 30,
                "hometown": "Yenice"
            },
            {
                "name": "Mehmet İNCEBACAK",
                "regId": "30101257",
                "birthYear": 1964,
                "age": 28,
                "hometown": "Yenice"
            },
            {
                "name": "Tacettin ÖZTÜRK",
                "regId": "2459213",
                "birthYear": 1949,
                "age": 43,
                "hometown": "Bartın"
            },
            {
                "name": "Ramazan YILMAZ",
                "regId": "2454390",
                "birthYear": 1950,
                "age": 42,
                "hometown": "Kozlu"
            },
            {
                "name": "Celal GÜMÜŞBAŞ",
                "regId": "2478077",
                "birthYear": 1961,
                "age": 31,
                "hometown": "Kozlu"
            },
            {
                "name": "Mustafa YAVUZ",
                "regId": "2475701",
                "birthYear": 1957,
                "age": 35,
                "hometown": "Kozlu"
            },
            {
                "name": "Osman DEMİRCİ",
                "regId": "5911238",
                "birthYear": 1950,
                "age": 42,
                "hometown": "Devrek"
            },
            {
                "name": "Kasım AYDEMİR",
                "regId": "2449128",
                "birthYear": 1949,
                "age": 43,
                "hometown": "Ereğli"
            },
            {
                "name": "Rıfat GEMİCİ",
                "regId": "2468965",
                "birthYear": 1952,
                "age": 40,
                "hometown": "Devrek"
            },
            {
                "name": "A.Nevzat GÜNEYLİ",
                "regId": "2473102",
                "birthYear": 1955,
                "age": 37,
                "hometown": "Devrek"
            },
            {
                "name": "Hurşit PEKMEZCİ",
                "regId": "2473218",
                "birthYear": 1956,
                "age": 36,
                "hometown": "Devrek"
            },
            {
                "name": "Durmuş ALAGÖZ",
                "regId": "2476144",
                "birthYear": 1956,
                "age": 36,
                "hometown": "Devrek"
            },
            {
                "name": "Kemal TÜRKMEN",
                "regId": "2476247",
                "birthYear": 1958,
                "age": 34,
                "hometown": "Devrek"
            },
            {
                "name": "M.Zeki GEMİCİ",
                "regId": "2476294",
                "birthYear": 1958,
                "age": 34,
                "hometown": "Devrek"
            },
            {
                "name": "Recep PEKMEZCİ",
                "regId": "2477830",
                "birthYear": 1954,
                "age": 38,
                "hometown": "Devrek"
            },
            {
                "name": "Yüksel KARAÖZ",
                "regId": "2481442",
                "birthYear": 1965,
                "age": 27,
                "hometown": "Devrek"
            },
            {
                "name": "Yusuf ALAGÖZ",
                "regId": "9399766",
                "birthYear": 1956,
                "age": 36,
                "hometown": "Devrek"
            },
            {
                "name": "İsmail AYDIN",
                "regId": "2452842",
                "birthYear": 1950,
                "age": 42,
                "hometown": "Kozlu"
            },
            {
                "name": "Hüseyin ÇAKMAK",
                "regId": "2460675",
                "birthYear": 1953,
                "age": 39,
                "hometown": "Kozlu"
            },
            {
                "name": "Bekir ALDIRMAZ",
                "regId": "2454792",
                "birthYear": 1952,
                "age": 40,
                "hometown": "Ereğli"
            },
            {
                "name": "Mehmet TEMEL",
                "regId": "2473188",
                "birthYear": 1953,
                "age": 39,
                "hometown": "Ereğli"
            },
            {
                "name": "Mehmet TEKİN",
                "regId": "2476248",
                "birthYear": 1958,
                "age": 34,
                "hometown": "Ereğli"
            },
            {
                "name": "Cemal ÖREN",
                "regId": "2456910",
                "birthYear": 1952,
                "age": 40,
                "hometown": "Yenice"
            },
            {
                "name": "Niyazi YAR",
                "regId": "2457845",
                "birthYear": 1953,
                "age": 39,
                "hometown": "Yenice"
            },
            {
                "name": "Cemali DEMİRCİ",
                "regId": "2473288",
                "birthYear": 1954,
                "age": 38,
                "hometown": "Yenice"
            },
            {
                "name": "İrfan ÖREN",
                "regId": "2475688",
                "birthYear": 1956,
                "age": 36,
                "hometown": "Yenice"
            },
            {
                "name": "Kemal KÖSEOĞLU",
                "regId": "2481244",
                "birthYear": 1964,
                "age": 28,
                "hometown": "Yenice"
            },
            {
                "name": "İmdat KASKATI",
                "regId": "10289422",
                "birthYear": 1959,
                "age": 33,
                "hometown": "Yenice"
            },
            {
                "name": "Ziyafet ÖZTAŞ",
                "regId": "2457805",
                "birthYear": 1948,
                "age": 44,
                "hometown": "Giresun"
            },
            {
                "name": "Aziz ÖREN",
                "regId": "2477086",
                "birthYear": 1958,
                "age": 34,
                "hometown": "Devrek"
            },
            {
                "name": "İsmail KIZILTOPRAK",
                "regId": "2479679",
                "birthYear": 1960,
                "age": 32,
                "hometown": "Bartın"
            },
            {
                "name": "Refik KİREMİTÇİ",
                "regId": "2451521",
                "birthYear": 1950,
                "age": 42,
                "hometown": "Devrek"
            },
            {
                "name": "Mehmet BOZKURT",
                "regId": "2473076",
                "birthYear": 1955,
                "age": 37,
                "hometown": "Ereğli"
            },
            {
                "name": "Kadir AYDIN",
                "regId": "2476007",
                "birthYear": 1956,
                "age": 36,
                "hometown": "Ereğli"
            },
            {
                "name": "Latif KANGAL",
                "regId": "2478688",
                "birthYear": 1956,
                "age": 36,
                "hometown": "Devrek"
            }
        ],
        "unrecordedCount": 0
    },
    {
        "date": "1995-03-26",
        "eventName": "Sorgun mine disaster",
        "incidentTime": "14:45",
        "namesSource": "https://teknolojikkazalar.org/show_mine_accident/465f090a9a3be",
        "timeSource": "https://teknolojikkazalar.org/show_mine_accident/465f090a9a3be",
        "names": [],
        "unrecordedCount": 37,
        "notes": "0 names found online. No published digital list or news article naming individual victims was found (note: sorgun.bel.tr/sehitlerimiz lists military martyrs from 1986-2006, not 1995 mine victims, and was excluded). Date and mine correction: Some earlier catalogues list 'Dedeoğlu mine, 8 August 1995', whereas authoritative Turkish records (TBMM, TMMOB Maden Mühendisleri Odası, Teknolojik Kazalar Bilgi Sistemi, Wikipedia TR, local press) place the Sorgun firedamp disaster on 26 March 1995 at Matsan/Madsan/Medsan Madencilik (38 dead in most official/MMO sources; 37 in some early reports; 39-40 in later Hürriyet/Ayın Tarihi reports). Most victims were migrant miners from Zonguldak. Incident time is reported as 14:45 (teknolojikkazalar.org; eyewitness journalist Aydın Baran on sorgundusuncekulubu.com) or 15:30 (yozgatcamlik.com; Ekonomi Tarihi entry on teknolojikkazalar.org)."
    },
    {
        "date": "2003-08-08",
        "eventName": "Aşkale mine disaster (2003)",
        "incidentTime": "10:30",
        "namesSource": "https://www.hurriyet.com.tr/gundem/5-isci-oldu-2-isci-gocukte-38487675",
        "timeSource": "https://www.hurriyet.com.tr/gundem/5-isci-oldu-2-isci-gocuk-altinda-38487399",
        "names": [
            "Rüstem Aksakal",
            "Mikail Yılmaz",
            "Şafak Yörük",
            "Güngör Ünal",
            "Ersin Yılmaz",
            "Şinasi Güzel",
            "Çetin Aktaş"
        ],
        "unrecordedCount": 0,
        "notes": "Complete for actual death toll (7 of 7; catalogue lists 8). Cross-verified across Hürriyet (8-9 Aug 2003), NTV Arşiv (http://arsiv.ntv.com.tr/news/228070.asp), and DHA (https://www.dha.com.tr/yerel-haberler/erzurum/merkez/askalede-7-arkadasinin-oldugu-grizu-patlamasin-2147187). Contemporary press and survivor reports confirm 7 miners died at ERÇİMSAN Kükürtlü Linyit Kömür Ocağı at 10:30; an 8th worker in the blast zone (Zafer Ateş) survived severely injured."
    },
    {
        "date": "2003-11-22",
        "eventName": "Ermenek mine disaster (2003)",
        "namesSource": "https://www.hurriyet.com.tr/gundem/kahreden-ayrinti-11-yil-once-yine-o-ilcede-27475394",
        "timeSource": "https://www.milliyet.com.tr/gundem/ermenekte-grizu-patlamasi-7-isciden-umit-kesildi-5138334",
        "names": [
            "Eyüp Göker",
            "Yusuf Şahin",
            "Abdullah Şengün",
            "Ali Başar",
            "Hidayet Gürbüz",
            "Ali Şenkal",
            "Mustafa Aygün",
            "Ahmet Bilgin",
            "Sebahattin Ersoy",
            "Hasan Çelik"
        ],
        "unrecordedCount": 0,
        "notes": "Complete 10/10 names verified across Hürriyet (2014) and Milliyet (2003). Spelling variants between the initial trapped-workers list (Milliyet, 2003) and retrospective list (Hürriyet, 2014): Yusuf/Yüksel Şahin, Abdullah Şengün/Şengül, Ali Başar/Başan, Mustafa Aygün/Akgün, Sebahattin Ersoy (misprinted as 'Sebahattin Ersyon' in Hürriyet 2014). Exact clock time and ages were not published in accessible press archives; contemporary Milliyet coverage states 'akşam saatlerinde' (evening hours)."
    },
    {
        "date": "2004-08-09",
        "eventName": "Bayat mine disaster (2004)",
        "incidentTime": "14:00",
        "namesSource": "https://www.hurriyet.com.tr/gundem/grizu-kurbanlari-topraga-verildi-38628607",
        "timeSource": "http://arsiv.ntv.com.tr/news/281829.asp",
        "names": [
            "Arif Kayıp",
            "Osman Sarı",
            "Selahattin Katrancı"
        ],
        "unrecordedCount": 0,
        "ages": {
            "Arif Kayıp": 27,
            "Osman Sarı": 34,
            "Selahattin Katrancı": 29
        },
        "notes": "Complete 3/3 names and ages verified in Hürriyet (12 Aug 2004) and NTV archive. Occurred around 14:00 (some reports say 14:00–14:30) at Bal Kardeşler coal mine in Karakaya village, Bayat, Çorum."
    },
    {
        "date": "2004-09-08",
        "eventName": "Küre mine disaster",
        "incidentTime": "11:00",
        "namesSource": "https://www.hurriyet.com.tr/gundem/tunel-yangini-faciasi-19-olu-255930",
        "timeSource": "https://www.hurriyet.com.tr/gundem/tunel-yangini-faciasi-19-olu-255930",
        "names": [
            "Murat Karaçam",
            "Mehmet Kalay",
            "Nevzat Tor",
            "Akif Güneş",
            "Yaşar Eskicioğlu",
            "Abdullah Kıdı",
            "Ercan Yıldırım",
            "Mehmet Özkan",
            "Mehmet Sadi Dolaşan",
            "Süleyman Çevik",
            "Murat Bilici",
            "Lütfü Kalafat",
            "Abdulkadir Sarıöz",
            "Ramazan Özdemir",
            "Ali Köse",
            "Ramiz Akgün",
            "Özkan Uzun",
            "Kadir Çakır",
            "Satılmış Gıcık"
        ],
        "unrecordedCount": 0,
        "notes": "Complete 19/19 list from the official statement of Başbakanlık Türkiye Acil Durum Yönetimi Genel Müdürlüğü as published verbatim by Hürriyet (8 Sep 2004) and corroborated by Bianet (https://bianet.org/haber/maden-yangininda-19-isci-oldu-42732). Fire broke out at ~11:00 ('saat 11.00 sıralarında') during welding in the STFA tunnel at Eti Bakır (Etibank) underground copper mine in Küre, Kastamonu. Minor spelling variants in some secondary news reports: Yaşar Eskicioğlu (Yaşar Esecioğlu), Mehmet Sadi Dolaşan (Cemal Sadi Dolaşan), Abdulkadir Sarıöz (Abdullah Sarıöz)."
    },
    {
        "date": "2005-04-21",
        "eventName": "Gediz mine disaster",
        "incidentTime": "12:00",
        "namesSource": "https://www.hurriyet.com.tr/gundem/kutahyada-buyuk-aci-313733",
        "timeSource": "https://www.milliyet.com.tr/gundem/komur-ocagindan-sag-cikan-olmadi-252127",
        "names": [
            "Türker Öztürk",
            "İbrahim Atmaca",
            "Lokman Özten",
            "Ahmet Ertürk",
            "Yüksel Dağcı",
            "İbrahim Kılıç",
            "Ethem Eroğlu",
            "Rüştü Söyler",
            "Mehmet Özdemir",
            "Fatih Gümüş",
            "Ahmet Asal",
            "Ramazan Atak",
            "Nazım Özdoğan",
            "Mustafa Akdemir",
            "İsmail Üner",
            "Kadir Erdoğan",
            "Mehmet Çelen",
            "Musa Kartal"
        ],
        "unrecordedCount": 0,
        "notes": "Complete 18/18 list from Hürriyet (22 Apr 2005 funeral report), corroborated by Milliyet (22 Apr 2005, which listed the initial 17 recovered bodies before the 18th victim Musa Kartal). IMPORTANT DATE/LOCATION CORRECTION: The catalogue listed '22 November 2005 / Kapıkaya', but primary sources — TMMOB Maden Mühendisleri Odası (https://www.maden.org.tr/calismalar/basin-aciklamalari/detay/kutahya-gediz-de-grizu-faciasi-86), Hürriyet, and Milliyet — confirm the 18-fatality Gediz (KİAŞ) coal mine firedamp explosion occurred on 21 April 2005 around 12:00 ('saat 12.00 sıralarında') in Gökler beldesi, Gediz, Kütahya ('22 November' appears to be a mix-up with the 22 Nov 2003 Ermenek disaster). Minor spelling variants in Milliyet: Lokman Öztan (for Lokman Özten) and Etem Eroğlu (for Ethem Eroğlu). Türker Öztürk was a mining engineer."
    },
    {
        "date": "2006-06-01",
        "eventName": "Dursunbey mine disaster",
        "incidentTime": "18:40",
        "namesSource": "https://www.maden.org.tr/icerik/balikesir-dursunbey-de-komur-ocaginda-grizu-faciasi-17-olu-445",
        "timeSource": "https://www.milliyet.com.tr/gundem/balikesirde-komur-ocaginda-grizu-faciasi-1203033",
        "names": [
            "Adil Kuyucu",
            "Fehmi Karaca",
            "Muzaffer Aydın",
            "Ahmet Güneş",
            "Timuçin Kaya",
            "Halil Erdem",
            "Ramazan Tarhan",
            "Ahmet Avcı",
            "Saadettin Eryılmaz",
            "İdris Gülenç",
            "Özcan Bayram",
            "Osman Afacan",
            "İsmail Aslantaş",
            "Nuri Akcan",
            "Salih Evcimen",
            "Ramazan İnci",
            "Ali İnce"
        ],
        "unrecordedCount": 0,
        "notes": "Complete 17/17 list from TMMOB Maden Mühendisleri Odası (maden.org.tr), cross-verified with Hürriyet (2 Jun 2006, https://www.hurriyet.com.tr/gundem/madende-gocuk-17-olu-4514440). Firedamp explosion occurred at 18:40 on 1 June 2006 at Şentaş Madencilik coal mine in Odaköy, Dursunbey, Balıkesir. Minor spelling variants in press archives: İsmail Aslantaş (İsmail Arslantaş in Hürriyet; İsmail Altıntaş in Evrensel), Saadettin Eryılmaz (Sadettin Eryılmaz), Ramazan Tarhan (Ramazan Turhan)."
    },
    {
        "date": "2009-12-10",
        "eventName": "Mustafakemalpaşa mine disaster",
        "incidentTime": "19:30",
        "namesSource": "https://www.bursadabugun.com/haber/bursa-mustafakemalpasa-da-olen-19-maden-iscisi-anildi-1466140.html",
        "timeSource": "https://www.hurriyet.com.tr/gundem/19-kisinin-oldugu-madenin-sahibi-serbest-13244908",
        "names": [
            "Ahmet Çetin",
            "Ali Kazan",
            "Emir Ali Turhan",
            "Erol Boran",
            "Erol İkiz",
            "Ertuğrul Demiray",
            "İzzet Kuşoğlu",
            "Mehmet Banbal",
            "Mehmet Çetin",
            "Mehmet Kuşoğlu",
            "Muammer Aktaş",
            "Murat Aydın",
            "Murat Hanay",
            "Ramazan Baştepe",
            "Seyit Ali Akduman",
            "Şenol Kurt",
            "Yahya Arabozan",
            "Yunis Arıçiçek",
            "Yusuf Karaca"
        ],
        "unrecordedCount": 0,
        "notes": "Complete list of all 19 workers who died in the 10 December 2009 firedamp explosion at Bükköy Madencilik coal mine in Devecikonağı / Alpagut, Mustafakemalpaşa, Bursa (cross-checked with Bianet https://bianet.org/haber/19-isciyi-madene-gomdu-serbest-kaldi-118979 and Haber7). Minor press spelling variants exist for Yunis Arıçiçek (Yonis/Yunus Arıçiçek), Ali Kazan (Ali Kozan), and Yusuf Karaca (Yusuf Karacan). Time ~19:30 is from the company chair's written statement reported by AA/Hürriyet."
    },
    {
        "date": "2010-02-23",
        "eventName": "Dursunbey Odaköy mine disaster (2010)",
        "incidentTime": "18:00",
        "namesSource": "https://www.hurriyet.com.tr/gundem/yine-ayni-maden-yine-facia-13889841",
        "timeSource": "https://www.hurriyet.com.tr/gundem/yine-ayni-maden-yine-facia-13889841",
        "names": [
            "Özgür Seçkin",
            "Engin Tanrıkulu",
            "İbrahim Saygılı",
            "Muammer Karaca",
            "Mustafa Demirel",
            "Ali Yaran",
            "Önder Kartefe",
            "Celal Karakafa",
            "Serkan Aydın",
            "İsmail Görlen",
            "Bünyamin Tuncay",
            "Süleyman Duman",
            "Mehmet Özel",
            "Ramazan Can",
            "İsmail Yaren",
            "Mehmet Davran"
        ],
        "unrecordedCount": 0,
        "ages": {
            "Özgür Seçkin": 33,
            "Engin Tanrıkulu": 26,
            "İbrahim Saygılı": 25,
            "Muammer Karaca": 40,
            "Mustafa Demirel": 25,
            "Ali Yaran": 32,
            "Önder Kartefe": 27,
            "Celal Karakafa": 30,
            "Serkan Aydın": 21,
            "İsmail Görlen": 38,
            "Bünyamin Tuncay": 35,
            "Süleyman Duman": 30,
            "Mehmet Özel": 23,
            "Ramazan Can": 30,
            "İsmail Yaren": 34,
            "Mehmet Davran": 32
        },
        "notes": "Complete 13/13 initial victims from 23 Feb 2010 (Hürriyet) plus 3 severely injured workers who later died in Istanbul hospitals (Ramazan Can on 27 Feb 2010; İsmail Yaren on 8 Mar 2010; Mehmet Davran on 9 Mar 2010 — bringing total toll to 16, per Memurlar.net https://www.memurlar.net/haber/161936/grizu-faciasinda-yaralanan-2-madenci-oldu.html and Wikipedia TR https://tr.wikipedia.org/wiki/Odak%C3%B6y_maden_kazas%C4%B1). All 16 ages verified. Minor variants: Ali Yaran (Hürriyet) / Ali Yaren (Wikipedia TR), Celal Karakafa (Hürriyet) / Celal Karakafan (Wikipedia TR), Serkan Aydın (21 in Hürriyet, 23 in Beyaz Gazete). Explosion occurred around 18:00 during the 16:00–24:00 shift."
    },
    {
        "date": "2010-05-17",
        "eventName": "Karadon mine disaster",
        "incidentTime": "13:28",
        "namesSource": "https://www.pusulagazetesi.com.tr/sehitler-aniti-na-30-madencinin-ismi-eklenecek",
        "timeSource": "https://tr.wikipedia.org/wiki/Karadon_maden_kazas%C4%B1",
        "names": [
            "Adem Çengel",
            "Ahmet Karabektaşoğlu",
            "Dursun Kartal",
            "Ekrem Akkaya",
            "Engin Düzcük",
            "Erdem Alkin",
            "Erkan Taşdemir",
            "Erman Çaylıoğlu",
            "Hasan Akbaba",
            "Hasan Ersin",
            "Hüseyin Arslan",
            "İlker Bebek",
            "İsmail Fidan",
            "Kadir Ötgüç",
            "Koray Kebapçı",
            "Murat Özbay",
            "Mustafa Zoroğlu",
            "Ramazan Bakıroğlu",
            "Ramazan Yavuz",
            "Sabri Özdal",
            "Sadık Kocakaya",
            "Samet Aydın",
            "Serkan Yılman",
            "Şahin Ataman",
            "Şahin Tavukçu",
            "Şeref Akdoğan",
            "Tarık Candemir",
            "Veli Akyüz",
            "Volkan Candemir",
            "Yunus Emekçi"
        ],
        "unrecordedCount": 0,
        "notes": "Complete list of all 30 subcontracted (Yapı-Tek) workers who died in the 17 May 2010 firedamp explosion at -540m in TTK Karadon Müessesesi (Kilimli, Zonguldak), cross-checked across Pusula Gazetesi (reporting the list for the Zonguldak Maden Şehitleri Anıtı) and İnternethaber (https://www.internethaber.com/karadon-muessesi-kac-can-aldi-258117h.htm). Minor press spelling variants exist for Koray Kebapçı (Kebabcı), Yunus Emekçi (Ekmekçi), Erdem Alkin (Alkın), Hasan Akbaba (Aktaba), Serkan Yılman (Yılmaz), and Dursun Kartal (Kertel)."
    },
    {
        "date": "2011-02-06",
        "eventName": "Afşin-Elbistan Çöllolar mine disaster (2011)",
        "incidentTime": "16:00",
        "namesSource": "https://www.evrensel.net/haber/511083/collolarda-9-madenciye-13-yildir-ulasilamadi-elbistanda-madenci-yakini-ilicte-ayni-acilari-tekrar-yasadik",
        "timeSource": "https://www5.tbmm.gov.tr/develop/owa/genel_kurul.cl_getir?pEid=16255",
        "names": [
            "Yaşar Alkaya",
            "Ruşen Demir",
            "Halil Tatlı",
            "Nail Yılmaz",
            "Hacı Mehmet İpek",
            "Muhsin Koşan",
            "Kemal Elmas",
            "Cuma Yıldırım",
            "Adnan Demir",
            "Tuğran Gökhan",
            "Aydoğan Polat"
        ],
        "unrecordedCount": 0,
        "ages": {
            "Yaşar Alkaya": 51
        },
        "notes": "Complete 11/11 names verified via Evrensel and Wikipedia TR (https://tr.wikipedia.org/wiki/%C3%87%C3%B6llolar_maden_facias%C4%B1_davas%C4%B1). Two separate slope failures/landslides occurred: 6 Feb 2011 at ~16:00 (1 dead: truck driver Yaşar Alkaya, age 51, body recovered) and 10 Feb 2011 at ~10:00 (10 dead: dozer operator Ruşen Demir, whose body was recovered, plus 9 workers/engineers whose bodies were never recovered under ~50 million m³ of earth, known as 'mezarsız işçiler'). Ages for the remaining 10 victims were not published in accessible press archives."
    },
    {
        "date": "2013-01-07",
        "eventName": "Kozlu mine disaster (2013)",
        "incidentTime": "13:00",
        "namesSource": "https://www.evrensel.net/haber/377607/8-iscinin-oldugu-maden-kazasinda-ttk-yetkililerine-para-cezasi-verildi",
        "timeSource": "https://bianet.org/haber/madende-metan-patlamasi-8-olu-143352",
        "names": [
            "Ahmet Şekerci",
            "Hasan Bozacıoğlu",
            "Hüseyin Kürekçi",
            "Köksal Kadıoğlu",
            "Muharrem Yapıcı",
            "Muhsin Akyüz",
            "Satılmış Arslan",
            "Yüksel Koca"
        ],
        "unrecordedCount": 0,
        "ages": {
            "Ahmet Şekerci": 31,
            "Hasan Bozacıoğlu": 44,
            "Hüseyin Kürekçi": 56,
            "Köksal Kadıoğlu": 48,
            "Muharrem Yapıcı": 32,
            "Muhsin Akyüz": 31,
            "Satılmış Arslan": 36,
            "Yüksel Koca": 42
        },
        "notes": "Complete 8/8 names and all 8 ages verified via Evrensel (court verdict coverage) and cross-checked with Bianet (https://bianet.org/haber/kozludaki-metan-gazi-patlamasinda-olen-madenciler-anildi-303404 and https://bianet.org/haber/madende-metan-patlamasi-8-olu-143352). Minor variants in some reports: Ahmet Şekerci / Ahmet Şeker (age 31 in Evrensel, 30 in Sendika.org), Hasan Bozacıoğlu / Hasan Bozacı. Sudden methane outburst (degaj) at -630m level, TTK Kozlu (subcontractor Star İnşaat), around 13:00."
    },
    {
        "date": "2013-08-25",
        "eventName": "Yahyalı mine accident, Kayseri",
        "namesSource": "https://isigmeclisi.org/21580-olenler-icin-yas-tut-kalanlar-icin-mucadele-et-2013-2025-yillari-ara",
        "ages": {
            "Ferhat İridağ": 16
        },
        "names": [
            "Ferhat İridağ"
        ],
        "unrecordedCount": 0
    },
    {
        "date": "2014-05-13",
        "eventName": "Soma mine disaster",
        "personSources": {
            "İbrahim Çırak": "https://www.diken.com.tr/?p=46398"
        },
        "incidentTime": "15:10",
        "namesSource": "https://bianet.org/haber/21-durusmada-301-somali-madenciyi-isimleriyle-aniyoruz-195528",
        "timeSource": "https://www.barobirlik.org.tr/dosyalar/duyurular/20141112_somamadenfaciasipdf.pdf",
        "ages": {
            "İbrahim Sungur": 34,
            "Mehmet Azman": 27,
            "Uğur Çolak": 26,
            "Ali Şahin": 23,
            "İbrahim Duman": 26,
            "Sadettin Yılmaz": 41,
            "Zühtü Yıldırım": 28
        },
        "ageSources": {
            "İbrahim Sungur": "https://www.aa.com.tr/tr/turkiye/turkiye-maden-faciasinda-hayatini-kaybeden-evlatlarini-ugurluyor/159370",
            "Mehmet Azman": "https://www.aa.com.tr/tr/turkiye/o-gun-maden-degil-bizim-icimiz-goctu/1475763",
            "Uğur Çolak": "https://www.aa.com.tr/tr/turkiye/o-gun-maden-degil-bizim-icimiz-goctu/1475763",
            "Ali Şahin": "https://www.aa.com.tr/tr/yasam/somada-acilar-ilk-gunku-gibi/816057",
            "İbrahim Duman": "https://h.aa.com.tr/tr/turkiye/soma-sehitleri-aniliyor/571523",
            "Sadettin Yılmaz": "https://www.aa.com.tr/tr/yasam/somali-kadinlarin-acisi-ilk-gunku-gibi/814390",
            "Zühtü Yıldırım": "https://www.aa.com.tr/tr/yasam/somada-acilar-ilk-gunku-gibi/816057"
        },
        "names": [
            "Abdullah İnal",
            "Abdullah Özdemir",
            "Abdullah Sivri",
            "Abdülmüttalip Akay",
            "Adem Abokan",
            "Adem Çetiner",
            "Adem Varol",
            "Ahmet Akbulut",
            "Ahmet Akdemir",
            "Ahmet Ali Aslan",
            "Ahmet Avcu",
            "Ahmet Bal",
            "Ahmet Çelik",
            "Ahmet Ergün",
            "Ahmet Erol",
            "Ahmet Gülcü",
            "Ahmet Güven",
            "Ahmet Kaya",
            "Ahmet Soluk",
            "Ahmet Şen",
            "Ahmet Varal",
            "Akif Doruk",
            "Ali Biçak",
            "Ali Çiftçi",
            "Ali Gül",
            "Ali Kavas",
            "Ali Kilit",
            "Ali Şahin",
            "Ali Şentürk",
            "Ali Yanar",
            "Ali Yüksel",
            "Arif Demir",
            "Aşkın Koyun",
            "Aydın Özgün",
            "Ayhan Avcı",
            "Bayram Ali Dağlı",
            "Bayram Bayındır",
            "Bayram Erol",
            "Bayram İndirik",
            "Bayram Parça",
            "Beytullah Çakır",
            "Bilal Ay",
            "Bilal Bilgi",
            "Bilal Malkoç",
            "Burak Karayel",
            "Celal Sevinç",
            "Cemal Kaya",
            "Cemal Yıldız",
            "Cemil Taşdemir",
            "Cengiz Çantal",
            "Cengiz Kargı",
            "Cengiz Şimşek",
            "Davut Ağız",
            "Davut Çeçen",
            "Davut Duran",
            "Davut Köse",
            "Doğan Yıldırım",
            "Dursun Demircan",
            "Emin Esen",
            "Emin Kurt",
            "Emin Mazı",
            "Emrah Çakır",
            "Emrullah Armut",
            "Engin Yıldırım",
            "Ercan Cezeli",
            "Erdal Demirel",
            "Erdoğan Köse",
            "Erdoğan Merdim",
            "Erdoğan Sevben",
            "Ergun Koyakkaya",
            "Ergün Akkuş",
            "Ergün Sidal",
            "Erkan Altuntaş",
            "Erkan Doğdu",
            "Erol Işık",
            "Erol Uysal",
            "Ersin Çetin",
            "Ersin Keçeli",
            "Evren Sarı",
            "Faruk Karahan",
            "Fatih Köse",
            "Fedai Bozdağ",
            "Ferhat Avkaş",
            "Ferhat Canbaz",
            "Ferhat İren",
            "Ferhat Tokgöz",
            "Feridun Çelik",
            "Gafur Şen",
            "Gazi Osman Sümer",
            "Gökhan Yılmaz",
            "Göknur Kocagedik",
            "Güngör Kayrak",
            "Hakan Taşdemir",
            "Hakan Uçkun",
            "Hakkı Doğan Sal",
            "Halil Ergöz",
            "Halil İbrahim Doğan",
            "Halil İbrahim Hamurcu",
            "Halil Koca",
            "Halil Şevik",
            "Harun Keskin",
            "Hasan Akkaş",
            "Hayri Türker",
            "Hayrullah Baygül",
            "Himmet Anaçlı",
            "Hüseyin Avkaş",
            "Hüseyin Dalbudak",
            "Hüseyin Demir",
            "Hüseyin Kılıç",
            "Hüseyin Kılıç",
            "Hüseyin Top",
            "İbrahim Biçer",
            "İbrahim Çelik",
            "İbrahim Çırak",
            "İbrahim Duman",
            "İbrahim Gezer",
            "İbrahim Gökçe",
            "İbrahim Kutbey",
            "İbrahim Salgın",
            "İbrahim Sungur",
            "İdris Arslan",
            "İdris Duran",
            "İlkay Yıldırım",
            "İlyas Özkan",
            "İlyas Yıldırım",
            "İsa Aldemir",
            "İsa Çalış",
            "İsa Sadan",
            "İsa Sevben",
            "İsmail Aslan",
            "İsmail Aslan",
            "İsmail Canbal",
            "İsmail Çata",
            "İsmail Çoşkun",
            "İsmail Değirmen",
            "İsmail Gezer",
            "İsmail Gürpınar",
            "İsmail Kalkan",
            "İsmail Kutlu",
            "İsmail Öztürk",
            "İsmail Şengür",
            "İsmail Tulum",
            "İsmail Yıldırım",
            "İsmet Yılmaz",
            "Kader Yıldırım",
            "Kadir Özel",
            "Kamber Çağlar",
            "Kamil Çal",
            "Kasım Softa",
            "Kazım Karaçoban",
            "Kemal Çoban",
            "Kenan Akdeniz",
            "Kenan Aksoy",
            "Kenan Avcı",
            "Koray Karadağ",
            "Mahmut Akbulut",
            "Mehmet Akif Günaydın",
            "Mehmet Ali Özcan",
            "Mehmet Ateş",
            "Mehmet Azman",
            "Mehmet Çelik",
            "Mehmet Efe",
            "Mehmet Emin Çardak",
            "Mehmet Eser",
            "Mehmet Gülşen",
            "Mehmet Şentürk",
            "Mehmet Yavaş",
            "Mehmet Yetim",
            "Mesut Memiş",
            "Mesut Özkoç",
            "Metin Burmalı",
            "Metin Uslu",
            "Mithat Özdirik",
            "Muhammed Arslancan",
            "Muhammed Çağan",
            "Muhammed Girgin",
            "Muharrem Çiçek",
            "Muharrem Şen",
            "Muhsin Taş",
            "Murat Avcı",
            "Murat Gezgin",
            "Murat Gümüş",
            "Murat Kandemir",
            "Musa Kara",
            "Musa Karaçoban",
            "Mustafa Çalı",
            "Mustafa Dağlı",
            "Mustafa Fenerli",
            "Mustafa Kaya",
            "Mustafa Kocabaş",
            "Mustafa Korkmaz",
            "Mustafa Sedat Toprak",
            "Mustafa Türkhan",
            "Muzaffer Eren",
            "Mücahit Yardımcı",
            "Nihat Kayrak",
            "Niyazi Bayram",
            "Niyazi İzmir",
            "Niyazi Kurban",
            "Numan Kandemir",
            "Nurhan Yankın",
            "Nurettin Kara",
            "Nurettin Yıldız",
            "Nurullah Köse",
            "Okan Merdim",
            "Orhan Öksüz",
            "Osman Fındık",
            "Osman Özgün",
            "Osman Şam",
            "Ömer Afacan",
            "Ömer Elibol",
            "Ömer Özcan",
            "Özay Eren",
            "Özcan Bozdağ",
            "Özcan Öncü",
            "Özcan Sarı",
            "Özgül Çiftçi",
            "Özgür Çevirgen",
            "Özgür Şen",
            "Ramazan Aldemir",
            "Ramazan Çakır",
            "Ramazan Çatar",
            "Ramazan Doğan",
            "Ramazan Kökçü",
            "Ramazan Mercan",
            "Ramazan Savaşan",
            "Ramazan Sökmen",
            "Ramazan Şahin",
            "Ramazan Uçkun",
            "Ramazan Ünal",
            "Ramazan Yavaş",
            "Recep Aldemir",
            "Recep Gümcür",
            "Recep Terzi",
            "Recep Türk",
            "Remzi Artar",
            "Rıdvan Kazancı",
            "Rıdvan Koçhan",
            "Ruhi Dağlı",
            "Sadettin Yılmaz",
            "Sadık Akdağ",
            "Sadık Çakır",
            "Sadi Almaz",
            "Sadrettin Güngör",
            "Saffet Şahin",
            "Saim Özcan",
            "Sait Karaca",
            "Sami Yıldırım",
            "Sebahattin Aydın",
            "Sefer Hazar",
            "Sefer Yayla",
            "Selahattin Kayrak",
            "Selami Tizel",
            "Semai Aktaş",
            "Serkan Buran",
            "Serkan Güneş",
            "Seyit Ali Çetin",
            "Sezai Kılıç",
            "Sinan Yılmaz",
            "Suat Esen",
            "Süleyman Akcan",
            "Süleyman Aldemir",
            "Süleyman Çata",
            "Süleyman Kandemir",
            "Süleyman Tunahan Ulusoy",
            "Şaban İlçi",
            "Şahin Aydın",
            "Şavki Değirmen",
            "Şenay Baygül",
            "Şerafettin Girgin",
            "Şerif Genç",
            "Şerif Gezgin",
            "Şevket Saban",
            "Şinasi Tokmak",
            "Tebib Kaska",
            "Talip Özten",
            "Tayyip Şenlik",
            "Tezcan Şentürk",
            "Tolga Özcan",
            "Tuncay Sidal",
            "Tuncay Şahin",
            "Tuncer Ülhan",
            "Turgay Yağcı",
            "Turgut Yılmaz",
            "Uğur Canbey",
            "Uğur Çolak",
            "Veysel Arkan",
            "Yahya Aybak",
            "Yıldırım Güney",
            "Yılmaz Çiftçi",
            "Yılmaz Erol",
            "Yunus Yılancı",
            "Yüksel Akcan",
            "Yüksel Cangül",
            "Yüksel Yaşar",
            "Zabit Ataş",
            "Zekeriya Kuzu",
            "Zeki Coşkun",
            "Zeki Gezer",
            "Zeynel Uzar",
            "Zühtü Yıldırım"
        ],
        "unrecordedCount": 0
    },
    {
        "date": "2014-10-28",
        "eventName": "Ermenek mine flooding",
        "incidentTime": "12:15",
        "namesSource": "https://bianet.org/haber/ermenek-davasinda-saniklara-ceza-degil-odul-verildi-176950",
        "timeSource": "https://www.karaman.gov.tr/ermenek-te-maden-kazasi",
        "ages": {
            "Ömer Cansu": 22
        },
        "ageSources": {
            "Ömer Cansu": "https://www.haberturk.com/gundem/haber/1015364-o-madencinin-kimligi-belirlendi"
        },
        "names": [
            "Tezcan Gökçe",
            "Hasan Tuncer",
            "Ali Haznedar",
            "Mehmet Özcan",
            "Kamil Yaman",
            "Mehmet Baha",
            "Ömer Cansu",
            "İsmail Gürses",
            "Uğur İlhan",
            "Hüseyin Çolak",
            "Osman Çoksöyler",
            "Mehmet Tokat",
            "Hüsnü Çolak",
            "Hüseyin Gültekin",
            "Recep Çillioğlu",
            "İsa Gözbaşı",
            "Kerim Haznedar",
            "Bahir Üzer"
        ],
        "unrecordedCount": 0
    },
    {
        "date": "2016-11-17",
        "eventName": "Şirvan mine disaster",
        "incidentTime": "20:30",
        "namesSource": "https://www.evrensel.net/haber/296193/gocuk-altindaki-iscilerin-kimlikleri-aciklandi",
        "timeSource": "https://tr.wikipedia.org/wiki/%C5%9Eirvan_maden_kazas%C4%B1",
        "names": [
            "Abdulbaki Aydın",
            "Abdurrahman Sönmezsoy",
            "Bedrettin Çaylı",
            "Halil Başer",
            "İbrahim Kılınç",
            "İsmail Tekin",
            "Kasım Tari",
            "Kerem Arat",
            "Mahmut Batumak",
            "Murat Ant",
            "Nusret Beyazalma",
            "Reşit Can",
            "Savaş Kızılkan",
            "Sedat Bulut",
            "Şefik Tuncer",
            "Yavuz Yıldız"
        ],
        "unrecordedCount": 0,
        "notes": "Complete list of all 16 workers who died in the 17 November 2016 (~20:30) landslide at the Park Elektrik / Antlar İnşaat open-pit copper mine in Madenköy, Şirvan, Siirt, cross-checked across Evrensel (DHA) and Yeni Şafak (https://www.yenisafak.com/gundem/sirvanda-gocuk-altinda-kalan-iscilerin-kimlikleri-aciklandi-2566379). Minor diacritic/name variants in press: Kasım Tari (also reported as Kasim Tari or Mehmet Kasım Tari) and Bedrettin Çaylı (also reported as Bedrettin Caylı)."
    },
    {
        "date": "2017-10-17",
        "eventName": "Şırnak mine collapse (October 2017)",
        "incidentTime": "15:00",
        "namesSource": "https://www.memurlar.net/haber/701080/sirnak-ta-gocuk-7-isci-hayatini-kaybetti.html",
        "timeSource": "https://bianet.org/haber/sirnak-ta-komur-ocaginda-gocuk-8-madenci-oldu-190674",
        "names": [
            "Sıddık Kabak",
            "Sekvan Üstün",
            "Yılmaz Mağrur",
            "Mesut Mağrur",
            "Yüksel Uğur",
            "Mehmet İzer",
            "Vedat Özden",
            "Abdullah Kayaş"
        ],
        "unrecordedCount": 0,
        "notes": "Complete (8 of 8). Seven died that day; Sıddık Kabak was badly injured and died later. The same eight names are in the İSİG list for 2013-2025."
    },
    {
        "date": "2017-12-04",
        "eventName": "Şırnak mine shaft accident (December 2017)",
        "incidentTime": "12:00",
        "namesSource": "https://www.haberler.com/madenden-yine-dram-cikti-10312215-haberi/",
        "timeSource": "https://bianet.org/haber/3-more-miners-die-on-miners-day-192143",
        "ages": {
            "Abdurrahman Tunç": 43,
            "Ömer Tunç": 37,
            "İdris İnal": 38
        },
        "names": [
            "Abdurrahman Tunç",
            "Ömer Tunç",
            "İdris İnal"
        ],
        "unrecordedCount": 0,
        "notes": "Complete (3 of 3). The same three names are in the İSİG list for 2013-2025."
    },
    {
        "date": "2019-12-01",
        "eventName": "Şırnak mine accident (2019)",
        "namesSource": "https://bianet.org/1/13/217688-sirnak-ta-gocuk-altinda-kalan-iscinin-cansiz-bedenine-ulasildi",
        "ages": {
            "Hasan İnal": 30
        },
        "names": [
            "Hasan İnal"
        ],
        "unrecordedCount": 0,
        "dateLabel": "December 2019"
    },
    {
        "date": "2022-10-14",
        "eventName": "Amasra mine explosion",
        "incidentTime": "18:15",
        "namesSource": "https://bartinstar.com/bartinda-selalar-pes-pese-iste-maden-sehitlerimizin-isimleri/",
        "timeSource": "https://www.aa.com.tr/tr/gundem/bartinda-maden-ocaginda-patlama/2712051",
        "deathDates": {
            "Taner Şen": "2022-11-04",
            "Ayhan Akgül": "2023-04-05"
        },
        "personSources": {
            "Taner Şen": "https://genelmadenis.org.tr/sehidimiz-taner-seni-ugurladik/",
            "Ayhan Akgül": "https://www5.tbmm.gov.tr/tutanaklar/TUTANAK/TBMM/d27/c129/tbmm27129086.pdf"
        },
        "ages": {
            "Taner Şen": 30,
            "Ayhan Akgül": 38,
            "Murat Ergin": 37,
            "Deniz Baykal": 38,
            "Soner Ak": 32,
            "Serhat Kahraman": 34,
            "Öner Yıldız": 38,
            "Şuayip Okul": 28,
            "Rahman Özçelik": 22,
            "Gürdal Serenli": 24,
            "Aziz Köse": 28
        },
        "ageSources": {
            "Taner Şen": "https://genelmadenis.org.tr/sehidimiz-taner-seni-ugurladik/",
            "Ayhan Akgül": "https://www5.tbmm.gov.tr/tutanaklar/TUTANAK/TBMM/d27/c129/tbmm27129086.pdf",
            "Murat Ergin": "https://www.trthaber.com/foto-galeri/bir-madencinin-sehitlik-mertebesinde-biten-hikayesi-matematigin-tuttugu-murat/51137.html",
            "Deniz Baykal": "https://www.karar.com/guncel-haberler/maden-faciasinda-hayatini-kaybedenler-ugurlaniyor-ayni-koyde-iki-cenaze-1696697",
            "Soner Ak": "https://www.haberturk.com/tarifsiz-aci-her-bir-madencinin-hikayesi-yuregimizi-dagladi-3530701",
            "Serhat Kahraman": "https://www.haberturk.com/tarifsiz-aci-her-bir-madencinin-hikayesi-yuregimizi-dagladi-3530701",
            "Öner Yıldız": "https://www.haberturk.com/30-yil-once-grizu-patlamasindan-kurtulan-emekli-madenci-oglunun-acisini-yasadi-3530344",
            "Şuayip Okul": "https://artigercek.com/emek/faciada-olen-madencinin-akrabasi-1-hafta-once-bakim-zamani-geldigini-soylemisti-226945h",
            "Rahman Özçelik": "https://www.trthaber.com/foto-galeri/maden-iscilerine-veda/51070.html",
            "Gürdal Serenli": "https://www.trthaber.com/foto-galeri/maden-iscilerine-veda/51070.html",
            "Aziz Köse": "https://openaccess.firat.edu.tr/xmlui/bitstream/handle/11508/21025/TAM%20MET%C4%B0N-AMASRADA%20MEYDANA%20GELEN%20MADEN%20OCA%C4%9EI%20PATLAMASININ%20T%C3%9CRK%20YAZILI%20BASININDA%20YANSIMALARI.pdf?isAllowed=y&sequence=1"
        },
        "names": [
            "Murat Ergin",
            "Enes Aydın",
            "Orhan Altun",
            "Mehmet Kara",
            "Emrah Kaya",
            "Deniz Baykal",
            "Şuayip Okul",
            "Ali Doğru",
            "Aziz Köse",
            "Berkay Pınaroğlu",
            "Emrah Kaval",
            "Ercan Akdeniz",
            "Fikret Kansız",
            "Gökhan Mercan",
            "Ramazan Özer",
            "Selçuk Ayvaz",
            "Serkan Nakaş",
            "Yener Saygın",
            "Rasim Bulut",
            "Serhat Kahraman",
            "Suat Demirkıran",
            "Yasin Çelik",
            "Mehmet Bulut",
            "Gürdal Serenli",
            "Rıdvan Acet",
            "Sabri Akdere",
            "Ferhat Poyraz",
            "Remzi Özçelik",
            "Burçin Saban",
            "Mustafa Can Yıldırım",
            "İbrahim Köse",
            "Yusuf Özerkan",
            "Öner Yıldız",
            "Şaban Yıldırım",
            "Ercan Saraç",
            "Mustafa Çelik",
            "Soner Ak",
            "Rahman Özçelik",
            "Okan Akgül",
            "Berkay Kesim",
            "Murat Öztan",
            "Taner Şen",
            "Ayhan Akgül"
        ],
        "unrecordedCount": 0
    },
    {
        "date": "2023-08-08",
        "eventName": "Karadon mine accident (2023)",
        "namesSource": "https://haber.sol.org.tr/haber/turkiyenin-karasi-madenciye-hep-olmek-mi-duser-384173",
        "ages": {
            "Erdal Karaçam": 38
        },
        "names": [
            "Erdal Karaçam"
        ],
        "unrecordedCount": 0
    },
    {
        "date": "2023-09-13",
        "eventName": "Armutçuk mine collapse (2023)",
        "incidentTime": "13:45",
        "namesSource": "https://www.haberturk.com/sizin-caniniz-bizim-icin-cok-kiymetli-3623157-ekonomi",
        "timeSource": "https://medyascope.tv/2023/09/13/zonguldakta-maden-ocaginda-gocuk-1-isci-hayatini-kaybetti-6-kisi-yarali/",
        "names": [
            "Ramazan Yıldırım"
        ],
        "unrecordedCount": 0,
        "notes": "1 worker died, 6 were injured."
    },
    {
        "date": "2024-02-13",
        "eventName": "İliç Çöpler gold mine landslide",
        "incidentTime": "14:28",
        "namesSource": "https://www.turkiyegazetesi.com.tr/gundem/erzincandaki-maden-faciasinda-toprak-altinda-kalan-iscilerin-kimlikleri-belli-1021884",
        "timeSource": "https://medyascope.tv/2026/04/13/ilic-maden-faciasinda-mutalaa-savci-13-sanigin-cezalandirilmasini-istedi/",
        "names": [
            "Şaban Yılmaz",
            "Abdurrahman Şahin",
            "Hüseyin Kara",
            "Mehmet Kazar",
            "Fahrettin Keklik",
            "Adnan Keklik",
            "Uğur Yıldız",
            "Kenan Öz",
            "Ramazan Çimen"
        ],
        "unrecordedCount": 0,
        "notes": "Complete (9 of 9). The same nine names are in the İSİG list for 2013-2025."
    },
    {
        "date": "2025-04-07",
        "eventName": "Sarıoğlan mine accident, Kayseri",
        "namesSource": "https://isigmeclisi.org/21580-olenler-icin-yas-tut-kalanlar-icin-mucadele-et-2013-2025-yillari-ara",
        "ages": {
            "Mehmet Özarslan": 17
        },
        "names": [
            "Mehmet Özarslan"
        ],
        "unrecordedCount": 0
    },
    {
        "date": "2025-12-31",
        "eventName": "Other mining deaths, 2013–2025",
        "namesSource": "https://isigmeclisi.org/21580-olenler-icin-yas-tut-kalanlar-icin-mucadele-et-2013-2025-yillari-ara",
        "names": [
            "Şaban Saha",
            "Arafa Kayabaşı",
            "Nihat Yıldıztaş",
            "Şahin Bozkurt",
            "Sabri Yıldırım",
            "Sıtkı Dayan",
            "Macit Dayan",
            "İbrahim Kart",
            "İsmail Kara",
            "Burak Kilci",
            "Ahmet Şahin",
            "Bebil Oğuz",
            "Ramazan Dönmez",
            "Yılmaz Topal",
            "Mehmet Geyik",
            "Orhan Maskar",
            "Aziz Arslan",
            "Hüseyin Turan",
            "Servet Arslan",
            "Süleyman Atalay",
            "Yasin Bedevi Mafeş",
            "Bilal Keskin",
            "Mehmet Yeşil",
            "Sinan Balık",
            "Selman İlkel",
            "Hasan Coşkun",
            "Eyüp Filiz",
            "Mansur Ajatov",
            "Furkan Avcu",
            "Sinan Kılıç",
            "Seyit Ahmet Ersöz",
            "Temel Korkmaz",
            "Ömer Narşap",
            "Tayfun Narşap",
            "Recep Pidikçi",
            "Hüseyin Yılmaztürk",
            "Necmettin Önder",
            "Mahmut Şihan",
            "Cevdet Çakmakoğlu",
            "Ali Rıza Nesirzade",
            "Ahmet Toygar",
            "Abidin Gelen",
            "Üzeyir Kılıç",
            "Talip Bulut",
            "Güner Yılmaz",
            "Asim Karaöz",
            "Serhat Olcay",
            "Mahmut Bulut",
            "Agit Ayaş",
            "Çağrı Baş",
            "Yetkin Taş",
            "Gökhan Dağlı",
            "Ahmet Yüksel",
            "Yasin Tekin",
            "Ali Genç",
            "Oruç Savaş",
            "Mustafa Büyükbektaş",
            "Halil Yiğit",
            "Murat Özdoğan",
            "Mücahit Duranoğlu",
            "Yüksel Koç",
            "Ceyhun Avcı",
            "Mustafa Dak",
            "Ahmet Özmen",
            "Tayfun Akman",
            "Mustafa Çakan",
            "Ferdi Tayyar",
            "Adem Balta",
            "Halil İbrahim Yolcu",
            "Galip Uçar",
            "E.K.",
            "İsa Ceylan",
            "Erol Durmuş",
            "Mustafa Okur",
            "Mehmet Çetin",
            "Muhammed Emin Şen",
            "Hasan Yılmaz",
            "Bilal Delebe",
            "Ömer Arslan",
            "Abit Çevik",
            "Ali Saral",
            "Ayhan Yılmaz",
            "Erkan Dibekli",
            "Bedirhan Karaş",
            "Mehmet Ovalı",
            "Ufuk Büyüktürkeli",
            "Mehmet Fatih Ertekin",
            "Hüseyin Mert Kök",
            "Satılmış Gedik",
            "Mustafa Kuru",
            "Ayşe Uygun",
            "Hasan Mavi",
            "Şafak Kılınç",
            "Kadir Seçgin",
            "Ömer Selendili",
            "Murat Gürses",
            "Volkan Duman",
            "Tevfik Soy",
            "Hasan Acar",
            "Mustafa Basak",
            "Şenol Zurnalı",
            "Arif Koç",
            "Hüseyin Kılınç",
            "Halil Yavşalak",
            "Remzi Taş",
            "Abdülkadir Çelik",
            "Halit Gürpınar",
            "Fevzi Yıldız",
            "Soner Korkut",
            "Muhammet Korkut",
            "Orhan Şahmeran Karaca",
            "Veli Aydın",
            "Birol Erdoğan",
            "Mehmet Saray",
            "Muhammed Süngü",
            "Baykul Sağlam",
            "Beytullah Çohadar",
            "Murat Çetinkaya",
            "Serkan Akgün",
            "Sancak Alemdar",
            "Erdem Cebhe",
            "Durmuş Koyuncu",
            "Veli Altınsoy",
            "Ferdi Özgün",
            "Ahmet Coşar",
            "Kadir Özer",
            "Mustafa Karahan",
            "Nail Özcan",
            "Tayfur Karadeniz",
            "Zekayi Can Çalık",
            "Emre Gökduman",
            "Orhan Gültekin",
            "Vedat Tasmacı",
            "Ozan Durmuş",
            "Vezir Mohammad Nourtani",
            "Mustafa Duran",
            "İsneyn Delikanlı",
            "Rahim Tandır",
            "Avni Baki",
            "Murat Yıldız",
            "Ömer Sayın",
            "Mehmet Tatar",
            "Ümit Dilmen",
            "Mehmet Isparta",
            "Süleyman Oruç",
            "A.I.",
            "Uğur Bıyıklı",
            "Hüseyin Eroğlu",
            "Mehmet Ali Daday",
            "Remzi Tahtacı",
            "Ali Gökmen",
            "Hüseyin Soylu",
            "İsmail Taran",
            "Veli Keskin",
            "Fesih Acar",
            "Tevfik Pazarcık",
            "Ali Çelik",
            "Harun Keş",
            "Üzeyir Ceylan",
            "Mevlüt Güven",
            "Mustafa Güler",
            "İsmet Başkut",
            "Şahin Yenigün",
            "Arif Karayavuz",
            "Tanju Eş",
            "Ramazan Şenoğul",
            "Yılmaz Adsay",
            "Cumhur Arıbeyi",
            "Yunus Emre Sönmez",
            "Halil İbelek",
            "Yusuf Günbay",
            "Abdullah Şahin",
            "İhsan Ergünbaş",
            "Hakkı Tosun",
            "Sebahattin Duman",
            "Hilmi Turan",
            "Samet Can Çakır",
            "Yaşar Ağar",
            "Raşit Aydemir",
            "İbrahim Ayan",
            "Mesut Kabaklı",
            "Melik Süt",
            "Sıddık Taysi",
            "Kani Enön",
            "Ömer Kalem",
            "Yusuf Hazar",
            "Faruk Halis Demir",
            "Bekir Pişkin",
            "Vedat Öz",
            "Yalçın Yeşilyurt",
            "Muzaffer Bilgili",
            "B.S.",
            "İbrahim Demir",
            "Yahya Ahmet",
            "Mehmet Tataroğlu",
            "Satılmış Çamlı",
            "Aziz Kemal Altunbay",
            "Ali Gürel (Güler)",
            "Tufan Öztürk",
            "Hekim Ercan",
            "Ali Aladağ",
            "Volkan Yaren",
            "Recep Süzen",
            "Mehmet Ancil",
            "Mustafa Erten",
            "Serdar Çevik",
            "Sayar Ok",
            "Ali Rıza Kut",
            "Soner Erduran",
            "Dursun Ali Yılmaz",
            "Zafer Kocabaş",
            "Enver Demirci",
            "Adem Esen",
            "Murat Can",
            "Abdullah A.",
            "Nebi Cengiz",
            "Ercan Kabuk",
            "Halil Külter",
            "Mustafa Bozkurt",
            "Fevzi Yaman",
            "Nihat Yılmaz",
            "Mehmet Küçükbaş",
            "Mustafa Kayadelen",
            "İsa Erdem",
            "Ümit Kurt",
            "Kadir Ulama",
            "Murat Bakan",
            "Adil Dinler",
            "Hanifi Öztürk",
            "Mehmet Kızıltaş",
            "Halim Kılınç",
            "Yakup Yaşar",
            "Ferdi Yılmaz",
            "Abdullah Kiraz",
            "Ümit Erdoğan",
            "Yusuf Arslan",
            "Abdullah Utku",
            "Recep Uysal",
            "Yaşar Kansızoğlu",
            "Abdullah Sayan",
            "Kadir Kurak",
            "Ömer Erkaya",
            "Ramazan Akkoyun",
            "Zülküf Akarsu",
            "İlyas Köken",
            "Yakup Dursun",
            "Erdal Aşkar",
            "Zekeriya Yıldız",
            "Fedai Büyüköztürk",
            "Cemal Yücel",
            "Alper Güler",
            "Mesut Tetik",
            "Nazif Çukur",
            "Muharrem Şentürk",
            "Abuzer Çelik",
            "Ahmet Koçer",
            "Ersen Dağlı",
            "Süleyman Sakin",
            "Necdet Arslan",
            "Yücel Küçükçepiş",
            "Leyla Aksakal",
            "Tahir Çetin",
            "Ali Faik İnter",
            "Süleyman Bayrak",
            "İsmail Öztürk",
            "Muzaffer Aypar",
            "Abuzer Parlak",
            "Özkan Cinkavuk",
            "Hasan Demir",
            "Sadık Kültür",
            "Doğan Zincirkıran",
            "Fuat Güle",
            "Sezai Ünlü",
            "Mehmet Kahraman",
            "Müşfik Veysel Erdoğan",
            "Yusuf Babaç",
            "Ahmet Çelik",
            "Halil Bakar",
            "Salif Zıvalı",
            "Bayram Gökgöz",
            "Cebrail Uçar",
            "Naci Şekerci",
            "Polat Avcı",
            "Ömer Canpas",
            "Eren Sırkıntı",
            "Emir Menteş",
            "Hüseyin Yıldırım",
            "Mustafa Özdemir",
            "Yunus Özdemir",
            "Ali Çakıcı",
            "Gazi Baytimur",
            "İsmail Tekin",
            "Hakan Altekin",
            "Salih Yıldırım",
            "Adem Yıldız",
            "Taner Çulhaoğlu",
            "Murat Arı",
            "Veli Yener",
            "Gökhan Yıldırım",
            "Selahattin Tosuncu",
            "Ramazan Toprak",
            "Mehmet Ali Aşkın",
            "Soner Dağlıoğlu",
            "Osman Zeki Çam",
            "Atilla Değirmenci",
            "Ali Kayalı",
            "G.R.H.",
            "Nuri Deniz",
            "Sabit Deniz",
            "Abdurrahman Atalay",
            "Kadri Kurt",
            "Adem Kocabıyık",
            "İsmail Karakan",
            "Ferdi Cöddel",
            "Veli Karaduman",
            "Mustafa Bulut",
            "Nesim Urat",
            "Erol Temel",
            "Murat Yüce",
            "Yusuf Sorhan",
            "Halil Özen",
            "Nurettin Alkaya",
            "Kenan Lakerta",
            "Mehmet Kaynar",
            "Nihat Birol",
            "Kenan Çetin",
            "Turgut Çetin",
            "Bekir Kütük",
            "Özgür Gezer",
            "Mustafa Aljayy",
            "Fatih Kafkas",
            "Eray Güneşdoğdu",
            "Yunus Oku",
            "Yaşar Güleryüz",
            "Ercan Canlar",
            "Serdar Can",
            "Hüseyin Ali Ökten",
            "Hüseyin İdin",
            "Süleyman Yılmaz",
            "Duran Akman",
            "Bilal Pesin",
            "Ali Yazıcıoğlu",
            "Musa Oğuz",
            "Ersin Özdoğan",
            "Erdinç Karaveli",
            "Salih Ayber",
            "Kemal Soytürk",
            "Hüseyin Çankal",
            "İbrahim Ağman",
            "Uğur Çınaroğlu",
            "İbrahim Ateş",
            "Doğan Önge",
            "Ali Akkaya",
            "Recep Bilgin",
            "Ramazan Kömürcü",
            "Mehmet Ali Çakmak",
            "Arslan Emre Parmaksız",
            "Hurşit Kurşun",
            "Mehmet Çakır",
            "Sebahattin Kalaycıoğlu",
            "Murat Ovaz",
            "Yasin Kılıç",
            "Veli Bektaş",
            "Uğur Korkmaz",
            "Erdem Korkmaz",
            "Abbas",
            "Seydi Coşkunca",
            "Yaşar Çeker",
            "Davut S.",
            "Osman Aydın",
            "Kadir Taş",
            "Hasan Akgönül",
            "Servet Gökay",
            "Muhammed Elali",
            "Ertuğrul Yıldız",
            "Erol Akçaoğlu",
            "Ramazan Parlakdağ",
            "Erdal Durdu",
            "Mehmet Topal",
            "Mustafa Şen",
            "Mehmet Çimen",
            "Taner Ünlü",
            "Adem Alibaş",
            "Ramazan Katırcı",
            "Selahattin Göktepe",
            "Hamza Atak",
            "Cengiz Baysu",
            "Mustafa Yıldırım",
            "Alper Kıransoy",
            "İsa Dikme",
            "Serkan Can",
            "Bülent Bayramin",
            "Selahattin Gökbel",
            "Lokman Kahya",
            "Erol Özdemir",
            "Fahrettin Gegekli",
            "Mustafa Eser",
            "Hasan Karpuz",
            "Rafet Özışık",
            "Erol Maraz",
            "Taner Sarıvaz",
            "Murat Çetin",
            "Selçuk Yazgan",
            "Taner Nasuhoğlu",
            "Reşit Özcan",
            "Barış Aygün",
            "Kemal Aysan",
            "Recep Kayan",
            "Musa Şahinoğlu",
            "Adem Yılmaz",
            "Mehmet Emin Köse",
            "Mahsun Kabak",
            "Hikmet Şahin",
            "Sedat Kara",
            "Yousefi Kamal Aziz",
            "Soner Tarhan",
            "Ali Rıza Yumrukaya",
            "Barış Akış",
            "Mahmut Durmaz",
            "Şükrü Otlak",
            "Engin Tutuk",
            "Servet Çapacıoğlu",
            "Ali Erdinç",
            "Bayram Acar",
            "Erdal Akbaş",
            "Emin Karaçam",
            "Mehmet Kalyoncu",
            "Ramazan Taşan",
            "Satılmış Gücük",
            "Mehmet Yıldız",
            "Güral Karadoğan",
            "Osman Demirkol",
            "Kenan Çavuş",
            "Hasan Gençtürk",
            "Uğur Göktaş",
            "Metin Çelik",
            "Ayhan Bolat",
            "Mustafa Aslan",
            "Rashit Khalaf",
            "Erol Bektaşoğlu",
            "İzzet Çal",
            "Yusuf Sancar",
            "Rahmi Kocabacak",
            "Fatma Çoban",
            "Adem Gökçe",
            "Şaban Sezgin",
            "Erol Sabah",
            "Akif Ertürk",
            "Aydın Gider",
            "Halim Jander",
            "Durmuş Şan",
            "Ali Kılcı",
            "Hüseyin Karabıyık",
            "Yusuf Yıldız",
            "Durmuş Ali Çelik",
            "Abdullah Eyüp Arslan",
            "Bülent Kılıç",
            "Yasin Yılmaz",
            "Muzaffer Bilgili",
            "Muammer Bayat",
            "Memduh Manisalı",
            "Bayram Ali Özel",
            "Harun Demirci",
            "Erkan Cankurt",
            "Hasan Yıldız",
            "Mustafa İ.",
            "Özcan Kuzu",
            "Uğur Uyar",
            "Ömer Aktan",
            "Nuri Işık Çolak",
            "Ömer Karaaslan",
            "Mehmet Özgen",
            "Ayhan Orta",
            "Erol Akbaba",
            "İbrahim Kenar",
            "Umut İrişik",
            "Mustafa Kaya",
            "Kheırollah N.",
            "Osman Saraç",
            "İbrahim Değirmenci",
            "Hüseyin Zoroğlu",
            "Veli Durgut",
            "Hayrettin Akdemiroğlu",
            "Hasan Okumuş",
            "Abdulaziz Kokur",
            "Murat Durmaz",
            "Oktay Karaoğlu",
            "Ersan Gülten",
            "Ahmet Tayyar Balkaya",
            "Emrah Tutumlu",
            "Muammer Kılınç",
            "Kadir Zeytin",
            "Ayab Khan",
            "Mevlüt Şahin",
            "Muslatin Dereli",
            "Fevzi Dereli",
            "Saim Erdem",
            "Savaş Tüzün",
            "Mustafa Koçtar",
            "Cafer Tepebaşı",
            "İsa Çeltik",
            "Aydın Demirbaş",
            "Ferhat Kayaalp",
            "Hasan Sanma",
            "Mustafa Aydoğdu",
            "Hacı Samet Koyuncu",
            "Sedat Boz",
            "Nurettin Kutlu",
            "Sedat Erem",
            "Ferhat Demir",
            "Yusuf Koçak",
            "Ömer Yeşilyurt",
            "Kubilay Ak",
            "Hasan Keteş",
            "Ramazan Yalçın",
            "Mehmet Yılmaz",
            "Hayrettin Carık",
            "Hüseyin Yoldaş",
            "Nihat Ersöz",
            "Kaan Urfan",
            "Reşat Doğantürk",
            "Veysel Giray",
            "Ramazan Zurnacı",
            "Ramazan Aksöz",
            "Ramazan Bulut",
            "Şükrü Arslan",
            "Saniye Demir",
            "Enver Erdenk",
            "Kenan Kulakçı",
            "Oğuz Demir",
            "Bahattin Camgöz",
            "Serkan Cansızoğlu",
            "Erol Bayraktar",
            "Eşref Gevşek",
            "Yüksel Demir",
            "Mustafa Akgündüz",
            "Tayfun Keskin",
            "Volkan Köroğlu",
            "Atilla Kara",
            "Gürol Gürsoy",
            "Levent Korkmaz",
            "Esen Çavuş",
            "Serkan Kaya",
            "Fazıl Arslandağ",
            "Mustafa Baş",
            "İbrahim Acar",
            "Özcan Dağdelen",
            "Fatih Demir",
            "Sinan Almacı",
            "Sefail Çukur",
            "Sadullah Duman",
            "Musa Çetin",
            "Ufuk Özden",
            "Murat Deniz",
            "Ali Demirci",
            "Hasan Karakaş",
            "Tuncay Yalçınyiğit",
            "Nurettin Aksöz",
            "Turan Tolgun",
            "Sezgin Altın",
            "Mustafa Ünyer",
            "Ekrem Aksu",
            "Mehmet Küçük",
            "Mehmet Ali Bulut",
            "Serdar Dede",
            "Muhammet Akkaya",
            "Erkan Yeşildağ",
            "Niyazi Akçay",
            "Ferac Hurşid Onbaşı",
            "İsmail Kahraman",
            "Ayhan Kuruok",
            "Ayhan Badurlu",
            "Osman Kuş",
            "Cevdet Can",
            "Sakin Döner",
            "Bekir Murat",
            "Mustafa Sarı",
            "Ercan Açar",
            "Hakan Erturgut",
            "Gökşen Bütüner",
            "Fatih Durak",
            "Osman Ocak",
            "İsmail İpkin",
            "Mutlu Bali",
            "İbrahim Çingilt",
            "Erol Kaçar",
            "Ali Çakar",
            "Cemal Şahin",
            "Ramazan Aydın",
            "Halit Kılıç",
            "İdris Furkan Yenigün",
            "Mehmet Yaşar Coşkuner",
            "Ahmet Yolmaz",
            "Ferdi Yılmazer",
            "Özcan Cura",
            "Harun Şahin",
            "Ramazan Yıldız",
            "Alaattin Bayrak",
            "Kadir Yayla",
            "Ali Kaya",
            "Mustafa Caymaz",
            "Alpay Ünal",
            "Niyazi Gülerce",
            "İbrahim Aslantaş",
            "Sait Coşkun",
            "Şadıman Yıldırım",
            "Recep Tekin",
            "Serkan Yorulmaz",
            "Hacı Aydın",
            "Murtaza Yılmaz",
            "Hakan Kurtulmuş",
            "İbrahim Biliç",
            "Hasan Özyer",
            "Bülent Yılmaz",
            "Yusuf Uysal",
            "Umut Alagöz",
            "Hacı Demirel",
            "Cenk Namık",
            "Kudret Gökçe",
            "Burhanettin Korkmaz",
            "Nejat Davut Kaya",
            "Tahir Akkuş",
            "Hasan Ay",
            "Salim Kalkan",
            "Bahri Karatepe",
            "Alpay Demirer",
            "Abdülsamet Düken",
            "Süleyman Kışla",
            "Nusret Gündoğdu",
            "Hasan Hüseyin Erken",
            "Ali Dökmeci",
            "Yalçın Coşkun",
            "Tuncay Karakan",
            "Soner Mutlu",
            "Üzeyir Öztekin",
            "Yusuf Köroğlu",
            "Naci Çiftçi",
            "Abdullah Kudak",
            "Gazi Dertli",
            "Mustafa Bilmez",
            "Ahmet Hamdi Özmercan",
            "Sefa Borulday",
            "Halil İbrahim Sarı",
            "Halil Atak",
            "Hasan Gencimek",
            "Hasan Sefa",
            "Deniz Yaman",
            "Erkan Seyhan",
            "Murat Kaya",
            "Evren Kızılırmak",
            "Yusuf Kaygısız",
            "Alpay Çaylı",
            "Yunus Güçlü",
            "Fatih Erkul",
            "Tuncay Bilgin",
            "Selçuk Ateş",
            "Fikret Kaya",
            "Mustafa Orhan",
            "Erol Gün",
            "Ahmet Şen",
            "Mustafa Özünlü",
            "Ahmet Karadeniz",
            "Mustafa Evren",
            "Hasan A.",
            "Sezai Aslanbaş",
            "Aytaç Çapri",
            "Macit Yüksel",
            "Ali İhsan Çiloğlu",
            "Ethem Bursa",
            "Ersöz Eroğlu",
            "İbrahim Şahan",
            "Yılmaz Şebek",
            "Mevlüt Küçükavcı",
            "Hüseyin Ünsal",
            "Sefa Gök",
            "Turgut Yılmaz",
            "Deniz Üzel",
            "Ekrem Önal",
            "Durmuş Cengiz",
            "Zeki Ese",
            "Ergin Ceylan",
            "Ömer Özcan",
            "Engin Özcan",
            "Hakkı Duran",
            "Mahmut Meydan",
            "Mustafa Yaylı",
            "Erol Uğur",
            "Cengiz Çelik",
            "Nevzat Candan",
            "Yusuf Çakıroğlu",
            "Mehmet Ali Taşkın",
            "Seyhan Dal",
            "Nuri Ayyıldız",
            "Ümit Cezm",
            "Sinan Cin",
            "Ahmet Arslan",
            "Hasan Hüseyin Geleş",
            "Fahrettin Karamusaoğlu",
            "Selami Yalçın",
            "Volkan Kurtoğlu",
            "Cumali Kodaş",
            "Cemal Demir",
            "Ahmet İnan",
            "Osman Aypar",
            "Hacı Aygül",
            "Nasuh Ordu",
            "Shoujle Sun",
            "Maoshun Yang",
            "Mustafa Turan",
            "Mustafa Bektaş",
            "Dursun Ozan",
            "Mehmet Özalp",
            "Ziya Yılmaz",
            "Musa Olgun",
            "Muammer Keskin",
            "Şahap Kaplan",
            "Talip Yuğnük",
            "Mehmet Ata Kutlu",
            "Wenliang Zhang",
            "Sabri Akyüz",
            "İbrahim Ertürk",
            "Mustafa Akay",
            "Ağa Aydemir",
            "Sabri Mağrur",
            "Metin Keskin",
            "Muammer Çetin",
            "Erdal Kaşıkçıoğlu",
            "Uğur Beyhan",
            "Erhan Bozkır",
            "Burak Kökez",
            "Fahri Aşkın",
            "Halil Kara",
            "Durmuş Kaya",
            "Mehmet Tunç",
            "Ramazan Baraç",
            "Muhittin Tak",
            "Erdem Çelikmen",
            "Süleyman Akay",
            "Mustafa Yirik",
            "Musa Seven",
            "A.A.",
            "Ahmet Baysal",
            "Emin Baysal",
            "Selahattin Uçar",
            "İbrahim Sağnak",
            "Ali Çankay",
            "Tunahan Gürocak",
            "Mehmet Aygün",
            "Mustafa Ok",
            "Ferdi Gürlek",
            "İbrahim Akar",
            "Ekrem Alma",
            "Mehmet Yolcu",
            "Naim Caner",
            "Erman Çetin",
            "Ersin Erdoğan",
            "Recai Akol",
            "Şaban Adıgüzel",
            "Mehmet Aslan",
            "Cömert Yeşilırmak",
            "Yüksel Yüksel",
            "Özcan Ç.",
            "Nafiz Faruk Yener",
            "Ahmet Ovacık",
            "Yaşar Özerdoğan",
            "Mustafa Özalpuğan",
            "İsmail Altun",
            "Azmi Kara",
            "Hasan Hüseyin Deniz",
            "Naci Güledağı",
            "Mustafa Asal",
            "Ali Gümüştaş",
            "Mehmet Siraç Bilge",
            "Ali Abay",
            "Qighu Li",
            "Ramazan Kaya",
            "Murat Aydın",
            "Hasan Kar",
            "Ali Tuncer",
            "İ.Ö.",
            "Yunus Güçlü",
            "Ali Çetinkaya",
            "Vedat Gücer",
            "Ümit Eroğlu",
            "Hüsnü Yurttaşseven",
            "Cuma Koçak",
            "Mahmut İçkale",
            "Süleyman Gökalp",
            "Hüseyin Bekçi",
            "Ömer Kabul",
            "Mustafa Arslan",
            "Hasan Ünlü",
            "Gaffari Çil",
            "İsmail Fethi Tandoğan",
            "Mehmet Çetin",
            "Ahmet Türk",
            "M.Y.",
            "Hasan Kuluçlu",
            "Süleyman Gülşen",
            "Telat Öney",
            "Nuri Ildırar",
            "Resül Özden",
            "Nazım Cengiz",
            "Aziz Dumanlı",
            "Nihat Çelik",
            "Halil Cangür",
            "Uğur Çintimar",
            "Salih Gürler",
            "Tang Xiao Dong",
            "Mehmet Gündoğan",
            "Hayrettin Sarıkaya",
            "Bilal Çınar",
            "Ragıp Çankaya",
            "İsmet Gemici",
            "Gürgin Özen",
            "Yusuf F.",
            "Ümmet Eren",
            "Kamil Ayvacık",
            "Muhsin Anılır",
            "Ahmet Taşkum",
            "Şefik Süleyman",
            "Mustafa Deveci",
            "Bekir Erağca",
            "Ayhan Aydoğdu",
            "Muhammet Aydoğan",
            "Taner Kaleli",
            "Fahri Çalışkan",
            "Kader Özcan",
            "Hıdır Aydın",
            "Harun Tufan",
            "Eniz Filiz Fidan",
            "Efrail Şafak",
            "Şakir Sayrım",
            "İsmail Karnak",
            "Demsur Karadeniz",
            "Davut Şahin",
            "Fahrettin Başkan",
            "Kenan Karaman",
            "Mustafa Beyaz",
            "Mehmet Kara",
            "Yunus Aktaş",
            "Kadir Çelep",
            "Sedat Hamarat",
            "Mehmet Işık"
        ],
        "unrecordedCount": 12,
        "dateLabel": "Between 2013 and 2025",
        "notes": "Workers named in the İSİG report of 3 March 2026 who are not in one of the events above. The report covers all mining work (coal, metal, marble, quarries) and gives names without dates or places. It counts 1,267 deaths. It prints 1,255 names and mentions 14 unnamed workers (1,269 together), and three names appear twice, so 12 spaces are held here to keep its published total of 1,267."
    },
    {
        "date": "2026-02-16",
        "eventName": "Gelik mine collapse (February 2026)",
        "incidentTime": "14:00",
        "namesSource": "https://www.aa.com.tr/tr/gundem/zonguldakta-ozel-maden-ocagindaki-gocukte-2-iscinin-cansiz-bedenlerine-ulasildi/3831536",
        "timeSource": "https://www.hurriyet.com.tr/gundem/zonguldakta-maden-ocaginda-gocuk-4-isciyi-kurtarma-calismalari-basladi-43109539",
        "ages": {
            "Veysel Oruçoğlu": 46,
            "Ziya Kiret": 60
        },
        "names": [
            "Veysel Oruçoğlu",
            "Ziya Kiret"
        ],
        "unrecordedCount": 0
    },
    {
        "date": "2026-10-01",
        "eventName": "Soma İmbat mine collapse",
        "incidentTime": "13:15",
        "namesSource": "https://www.haberturk.com/gundem/somadaki-maden-gocugunde-9-kisi-tutuklandi-3917467",
        "timeSource": "https://www.haberturk.com/gundem/somadaki-maden-gocugunde-9-kisi-tutuklandi-3917467",
        "ages": {
            "Ramazan İnce": 26,
            "Halit Ersay": 37,
            "Kerim Ören": 37,
            "Ömer Karakaya": 34,
            "İsa Olcay": 49
        },
        "names": [
            "Ramazan İnce",
            "Halit Ersay",
            "Kerim Ören",
            "Ömer Karakaya",
            "İsa Olcay"
        ],
        "unrecordedCount": 0,
        "notes": "Complete (5 of 5). One source gives 39 for Kerim Ören and 48 for İsa Olcay."
    },
    {
        "date": "2026-10-02",
        "eventName": "Gelik mine collapse (October 2026)",
        "namesSource": "https://www.hurriyet.com.tr/gundem/kacak-maden-ocaginda-gocuk-1-olu-43327570",
        "ages": {
            "Muhammet Çelik": 51
        },
        "names": [
            "Muhammet Çelik"
        ],
        "unrecordedCount": 0
    },
    {
        "date": "2026-10-23",
        "eventName": "Gelik mine explosion",
        "incidentTime": "10:00",
        "namesSource": "https://www.aa.com.tr/tr/gundem/zonguldakta-maden-ocagindaki-grizu-patlamasinda-olen-3-isci-defnedildi/4099439",
        "timeSource": "https://www.aa.com.tr/tr/gundem/zonguldakta-maden-ocagindaki-grizu-patlamasinda-3-kisi-oldu-5-kisi-yaralandi/4098203",
        "ages": {
            "Cengizhan Bükrübaş": 25,
            "Murat Kaya": 38,
            "Recep Çolakoğlu": 45
        },
        "ageSources": {
            "Cengizhan Bükrübaş": "https://www.haberturk.com/gundem/maden-sehitlerine-veda-10-yasindaki-elif-defalarca-tabutu-optu-zonguldak-haberleri-3922251",
            "Murat Kaya": "https://www.haberturk.com/gundem/maden-sehitlerine-veda-10-yasindaki-elif-defalarca-tabutu-optu-zonguldak-haberleri-3922251",
            "Recep Çolakoğlu": "https://www.haberturk.com/gundem/maden-sehitlerine-veda-10-yasindaki-elif-defalarca-tabutu-optu-zonguldak-haberleri-3922251"
        },
        "names": [
            "Cengizhan Bükrübaş",
            "Murat Kaya",
            "Recep Çolakoğlu"
        ],
        "unrecordedCount": 0
    },
    {
        "date": "2026-11-30",
        "eventName": "Other mining deaths, January–November 2026",
        "namesSource": "https://uidder.org/madenlerde_cinayet_somuru_talan.htm; https://tr.euronews.com/2026/12/04/dunya-madenciler-gunu-sgkya-gore-turkiyede-bes-yilda-403-madenci-oldu",
        "names": [],
        "unrecordedCount": 63,
        "dateLabel": "Between January and November 2026",
        "notes": "İSİG counted at least 74 mining deaths in January-November 2026 (68 of them by the end of October). 11 are in the events of February and October 2026 here; the other 63 are held as spaces until their names are added."
    },
    {
        "date": "2026-12-07",
        "eventName": "Amasra HEMA mine explosion",
        "incidentTime": "19:00",
        "namesSource": "https://www.evrensel.net/haber/6014997/hema-maden-ocagindaki-parlamada-yasamini-yitiren-isci-sayisi-4-e-yukseldi",
        "timeSource": "https://www.sabah.com.tr/yasam/maden-ocaginda-gocuk-60-isci-kurtarildi-7717507",
        "ages": {
            "Emre Doğan": 27,
            "Ferdi Karga": 31,
            "Muhittin Ergin": 41,
            "Rıza Silahtar": 53
        },
        "names": [
            "Emre Doğan",
            "Ferdi Karga",
            "Muhittin Ergin",
            "Rıza Silahtar"
        ],
        "unrecordedCount": 0,
        "deathDates": {
            "Emre Doğan": "2026-12-08",
            "Ferdi Karga": "2026-12-09",
            "Muhittin Ergin": "2026-12-11",
            "Rıza Silahtar": "2026-12-21"
        },
        "notes": "16 workers were injured on 7 December; four of them died later in hospital (as of 23 December 2026)."
    }
];

    // Kimsenin ölmediği kazalar. Yaralıların isimlerini yazmıyorum, sadece sayıları var.
    // Bu liste daha yeni başladı, buldukça ekliyorum.
    const ACCIDENTS_WITHOUT_DEATHS = [
    {
        "date": "2025-07-22",
        "eventName": "Kozlu gas release",
        "incidentTime": "11:00",
        "injured": 5,
        "source": "https://www.sozcu.com.tr/maden-ocaginda-metan-puskurmesi-5-isci-hastanede-p197476"
    },
    {
        "date": "2026-03-26",
        "eventName": "Üzülmez collapse",
        "injured": 2,
        "source": "https://ankahaber.net/haber/detay/zonguldakta_ttk_uzulmezde_gocuk_2_madenci_yaralandi_301068"
    },
    {
        "date": "2026-05-14",
        "dateLabel": "May 2026",
        "eventName": "Üzülmez rock fall",
        "injured": 2,
        "source": "https://cinarmedya67.com/haber/ttkda-kaza-iki-madenci-yaralandi--75947"
    },
    {
        "date": "2026-11-26",
        "eventName": "Gelik collapse",
        "injured": 2,
        "source": "https://www.safakgazete.com/zonguldakta-maden-ocaginda-gocuk-2-maden-iscisi-yaralandi"
    }
];

    const ARCHIVE_RECORDS = ARCHIVE_GROUPS.flatMap((group) => {
        const namedRecords = group.records
            ? group.records.map((item) => ({
                name: item.name,
                unrecorded: false,
                eventName: group.eventName,
                eventDate: group.date,
                dateLabel: group.dateLabel || null,
                deathDate: item.deathDate || group.date,
                incidentTime: group.incidentTime || null,
                age: item.age ?? null,
                birthYear: item.birthYear ?? null,
                ageSource: item.ageSource || group.ageSources?.[item.name] || null,
                ageContext: group.ageContext || null,
                ageContextSource: group.ageContextSource || null,
                namesSource: item.namesSource || group.namesSource,
                timeSource: group.timeSource,
            }))
            : (group.names || []).map((name) => ({
                name,
                unrecorded: false,
                eventName: group.eventName,
                eventDate: group.date,
                dateLabel: group.dateLabel || null,
                deathDate: group.deathDates?.[name] || group.date,
                incidentTime: group.incidentTime || null,
                age: group.ages?.[name] ?? null,
                birthYear: group.birthYears?.[name] ?? null,
                ageSource: group.ageSources?.[name] || group.personSources?.[name] || null,
                ageContext: group.ageContext || null,
                ageContextSource: group.ageContextSource || null,
                namesSource: group.personSources?.[name] || group.namesSource,
                timeSource: group.timeSource,
            }));

        const unrecordedCount = group.unrecordedCount || 0;
        const unrecordedRecords = [];
        for (let i = 0; i < unrecordedCount; i += 1) {
            unrecordedRecords.push({
                name: null,
                unrecorded: true,
                unrecordedIndex: i + 1,
                unrecordedTotal: unrecordedCount,
                eventTotal: namedRecords.length + unrecordedCount,
                eventName: group.eventName,
                eventDate: group.date,
                dateLabel: group.dateLabel || null,
                deathDate: group.date,
                incidentTime: group.incidentTime || null,
                age: null,
                birthYear: null,
                ageSource: null,
                ageContext: null,
                ageContextSource: null,
                namesSource: group.namesSource,
                timeSource: group.timeSource,
            });
        }

        return namedRecords.concat(unrecordedRecords);
    });

    // Ölümsüz kazaları duvarın en sonuna koyuyorum, can sayısına katılmıyorlar.
    const WALL_RECORDS = ARCHIVE_RECORDS.concat(ACCIDENTS_WITHOUT_DEATHS.map((item) => ({ ...item, noDeaths: true })));

    const namedCount = ARCHIVE_RECORDS.filter((r) => !r.unrecorded).length;
    const unrecordedCount = ARCHIVE_RECORDS.length - namedCount;

    const mosaic = document.getElementById('name-mosaic');
    const mosaicStage = document.getElementById('archive-mosaic-stage');
    const wallDetail = document.getElementById('wall-detail');
    const wallDetailClose = wallDetail?.querySelector('.wall-detail-close');
    const summaryEl = document.getElementById('archive-summary');
    if (!mosaic || !mosaicStage) return;

    if (summaryEl) {
        summaryEl.innerHTML =
            `<span class="summary-title">The Never-Finished Archive</span>` +
            `<span class="summary-meta">${ARCHIVE_RECORDS.length.toLocaleString('en')} lives &middot; ${namedCount.toLocaleString('en')} named &middot; ${unrecordedCount.toLocaleString('en')} unrecorded</span>` +
            `<span class="summary-legend"><span class="legend-mark" aria-hidden="true"></span>space held for an unrecorded name</span>` +
            `<span class="summary-legend"><span class="legend-ring" aria-hidden="true"></span>accident without deaths (${ACCIDENTS_WITHOUT_DEATHS.length})</span>`;
    }

    function displayName(name) {
        return name.toLocaleLowerCase('tr-TR').replace(/(^|[\s.(-])(\p{L})/gu, (_, separator, letter) => (
            separator + letter.toLocaleUpperCase('tr-TR')
        ));
    }

    // Subtle organic widths for held spaces so each unrecorded worker has a human-scaled place
    const HELD_WIDTHS = [4.8, 5.6, 6.2, 5.1, 6.5, 5.3, 5.9, 4.6, 6.0, 5.4];

    mosaic.innerHTML = WALL_RECORDS.map((record, index) => {
        const delay = Math.min(2600, Math.round(index * 1.3));
        if (record.noDeaths) {
            const label = `${record.eventName}, ${record.date.slice(0, 4)}; ${record.injured} injured, no deaths`;
            return `<li class="is-no-death" tabindex="-1" data-record-index="${index}" style="--name-delay:${delay}ms" aria-label="${label}"><span class="no-death-ring" aria-hidden="true"></span></li>`;
        }
        if (record.unrecorded) {
            const w = HELD_WIDTHS[index % HELD_WIDTHS.length];
            const label = `Unrecorded worker, ${record.eventName} (${record.eventDate.slice(0, 4)}); space held`;
            return `<li class="is-unrecorded" tabindex="${index === 0 ? '0' : '-1'}" data-record-index="${index}" style="--name-delay:${delay}ms;--held-w:${w}em" aria-label="${label}"><span class="held-space" aria-hidden="true"></span></li>`;
        }
        const name = displayName(record.name);
        const label = record.age != null
            ? `${name}, age ${record.age}; memorial record`
            : `${name}; memorial record`;
        return `<li tabindex="${index === 0 ? '0' : '-1'}" data-record-index="${index}" style="--name-delay:${delay}ms" aria-label="${label}">${name}</li>`;
    }).join(' ');

    let wallDetailPinned = false;

    function showRecord(index, panel) {
        const record = WALL_RECORDS[index];
        if (!record || !panel) return;

        const deathDate = new Date(`${record.deathDate || record.date}T12:00:00`);
        const kicker = panel.querySelector('.detail-kicker');
        const nameHeader = panel.querySelector('[data-detail-field="name"]');
        const noteEl = panel.querySelector('[data-detail-field="note"]');

        if (kicker) {
            kicker.textContent = record.noDeaths ? 'ACCIDENT WITHOUT DEATHS' : record.unrecorded ? 'SPACE HELD · UNRECORDED NAME' : 'MEMORIAL RECORD';
        }
        if (nameHeader) {
            nameHeader.textContent = record.noDeaths ? `${record.injured} injured, no deaths` : record.unrecorded ? 'Name not yet recorded' : displayName(record.name);
            nameHeader.classList.toggle('is-unrecorded-title', Boolean(record.unrecorded));
        }

        panel.querySelector('[data-detail-field="event"]').textContent = record.eventName;
        panel.querySelector('[data-detail-field="date"]').textContent = record.dateLabel || new Intl.DateTimeFormat('en', {
            day: 'numeric', month: 'long', year: 'numeric',
        }).format(deathDate);

        // Kimse ölmediyse "ölüm tarihi" ve "yaş" satırlarının anlamı yok.
        panel.querySelector('[data-detail-label="date"]').textContent = record.noDeaths ? 'DATE' : 'DATE OF DEATH';
        panel.querySelector('[data-detail-row="age"]').hidden = Boolean(record.noDeaths);

        const ageField = panel.querySelector('[data-detail-field="age"]');
        if (ageField) {
            ageField.textContent = record.age != null
                ? `${record.age} years${record.birthYear ? ` (born ${record.birthYear})` : ''}`
                : record.unrecorded
                    ? 'Unrecorded'
                    : (record.ageContext || 'Not verified in this archive');
        }

        panel.querySelector('[data-detail-field="time"]').textContent = record.incidentTime || 'Not recorded';

        if (noteEl) {
            if (record.unrecorded && record.dateLabel) {
                noteEl.textContent = 'This worker is counted in the yearly mining reports of İSİG Meclisi, but the name has not been found yet. The place stays held here.';
                noteEl.hidden = false;
            } else if (record.unrecorded) {
                noteEl.textContent = `One of ${record.eventTotal} workers lost in ${record.eventName}. Their name has not been published in open digital archives, yet their place remains held here.`;
                noteEl.hidden = false;
            } else if (record.eventName.startsWith('Other mining deaths')) {
                noteEl.textContent = 'Named in the İSİG Meclisi report without a date or place.';
                noteEl.hidden = false;
            } else {
                noteEl.textContent = '';
                noteEl.hidden = true;
            }
        }

        panel.setAttribute('aria-hidden', 'false');
        mosaicStage.classList.add('has-selection');
    }

    function positionWallDetail(item) {
        if (!item || !wallDetail || !mosaicStage) return;
        const itemBounds = item.getBoundingClientRect();
        const panelWidth = wallDetail.offsetWidth;
        const panelHeight = wallDetail.offsetHeight;
        const vw = window.innerWidth;
        const vh = window.innerHeight;

        const itemCenterX = itemBounds.left + itemBounds.width / 2;
        const minX = panelWidth / 2 + 14;
        const maxX = vw - panelWidth / 2 - 14;
        const centerX = Math.max(minX, Math.min(maxX, itemCenterX));
        wallDetail.style.setProperty('--wall-detail-left', `${centerX}px`);

        const gap = 14;
        const aboveSpace = itemBounds.top - 14;
        const belowSpace = vh - itemBounds.bottom - 14;
        const placeAbove = aboveSpace >= panelHeight + gap || aboveSpace >= belowSpace;
        const top = placeAbove
            ? Math.max(14, itemBounds.top - panelHeight - gap)
            : Math.min(vh - panelHeight - 14, itemBounds.bottom + gap);
        wallDetail.style.setProperty('--wall-detail-top', `${top}px`);
    }

    function closeWallDetail() {
        wallDetailPinned = false;
        mosaicStage.classList.remove('has-selection', 'wall-detail-pinned');
        wallDetail?.setAttribute('aria-hidden', 'true');
    }

    function recordFromEvent(event) {
        if (wallDetailPinned) return;
        const item = event.target.closest('[data-record-index]');
        if (item) {
            showRecord(Number(item.dataset.recordIndex), wallDetail);
            positionWallDetail(item);
        }
    }

    mosaic.addEventListener('pointerover', recordFromEvent);
    mosaic.addEventListener('pointerout', (event) => {
        const leavingName = event.target.closest('[data-record-index]');
        const enteringName = event.relatedTarget?.closest?.('[data-record-index]');
        const enteringPanel = event.relatedTarget?.closest?.('#wall-detail');
        if (leavingName && !enteringName && !enteringPanel && !wallDetailPinned) {
            closeWallDetail();
        }
    });
    mosaic.addEventListener('focusin', recordFromEvent);
    mosaic.addEventListener('focusout', (event) => {
        if (!event.relatedTarget?.closest?.('[data-record-index]') && !wallDetailPinned) {
            closeWallDetail();
        }
    });
    mosaic.addEventListener('click', (event) => {
        const item = event.target.closest('[data-record-index]');
        if (!item) return;
        showRecord(Number(item.dataset.recordIndex), wallDetail);
        positionWallDetail(item);
        wallDetailPinned = true;
        mosaicStage.classList.add('wall-detail-pinned');
    });
    wallDetailClose?.addEventListener('click', closeWallDetail);
    wallDetail?.addEventListener('pointerleave', () => {
        if (!wallDetailPinned) closeWallDetail();
    });
    document.addEventListener('click', (event) => {
        if (!wallDetailPinned) return;
        if (!event.target.closest('#wall-detail') && !event.target.closest('[data-record-index]')) {
            closeWallDetail();
        }
    });
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && wallDetailPinned) closeWallDetail();
    });
    mosaic.addEventListener('keydown', (event) => {
        const current = event.target.closest('[data-record-index]');
        if (!current) return;
        const currentIndex = Number(current.dataset.recordIndex);
        let nextIndex = currentIndex;
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') nextIndex = Math.min(WALL_RECORDS.length - 1, currentIndex + 1);
        else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') nextIndex = Math.max(0, currentIndex - 1);
        else if (event.key === 'Home') nextIndex = 0;
        else if (event.key === 'End') nextIndex = WALL_RECORDS.length - 1;
        else return;

        event.preventDefault();
        current.tabIndex = -1;
        const next = mosaic.querySelector(`[data-record-index="${nextIndex}"]`);
        if (next) {
            next.tabIndex = 0;
            next.focus();
            showRecord(nextIndex, wallDetail);
            positionWallDetail(next);
        }
    });

    function fitMosaicToViewport() {
        const stageStyle = getComputedStyle(mosaicStage);
        const availableHeight = window.innerHeight
            - parseFloat(stageStyle.paddingTop)
            - parseFloat(stageStyle.paddingBottom);
        const isMobile = window.innerWidth <= 760;
        if (isMobile) {
            mosaic.style.fontSize = '10px';
            return;
        }
        const baseSize = Math.min(18, Math.max(7, mosaic.clientWidth * 0.013));
        const minimumSize = 6.2;
        let low = minimumSize;
        let high = baseSize;

        for (let attempt = 0; attempt < 15; attempt += 1) {
            const size = (low + high) / 2;
            mosaic.style.fontSize = `${size}px`;
            if (mosaic.scrollHeight <= availableHeight) low = size;
            else high = size;
        }

        mosaic.style.fontSize = `${low.toFixed(2)}px`;
    }

    fitMosaicToViewport();
    requestAnimationFrame(() => {
        mosaicStage.classList.add('has-streamed', 'is-interactive');
    });

    window.addEventListener('resize', () => {
        fitMosaicToViewport();
        if (wallDetailPinned) closeWallDetail();
    }, { passive: true });
})();

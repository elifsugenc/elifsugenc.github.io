# Internal Monologue Archivve


## 1.
Dosya: **`archive-data.js`**  
*(Projenin ana klasöründe yer alır).*

---

## 2.
`archive-data.js` --- `window.ARCHIVE_QUESTIONS = [ ... ]` 

```javascript
    {
        id: "q-2026-10-20-01",
        date: "20 October 2026",
        time: "15:30",
        question: "Buraya aklına gelen soruyu veya düşünceyi yaz...",
        reflection: "İsteğe bağlı: Bu soruyla ilgili aklına gelen kısa bir gözlem, detay veya henüz bitmemiş bir düşünce.",
        tags: ["daily-life", "memory", "space"],
        relatedProject: null // İlgili bir proje yoksa null bırak!
    },
```

---

## 3. Alanların Anlamları

| Alan | Zorunlu mu? | Açıklama | Örnek |
| :--- | :--- | :--- | :--- |
| `id` | Evet | Her soru için benzersiz bir kod | `"q-2026-10-20-01"` |
| `date` | Evet | Sorunun sorulduğu gün | `"20 October 2026"` |
| `time` | Evet | Saat (İstanbul yerel saati, 24 saat formatında) | `"15:30"` |
| `question` | Evet | Sorun veya kısa düşüncen | `"When does something become a memory?"` |
| `reflection` | Hayır | Varsa kısa gözlem veya düşüncen (yoksa `null` yapabilirsin) | `"Maybe an action does not need to be intentional..."` |
| `tags` | Hayır | Etiketler (filtreleme butonları için) | `["daily-life", "memory", "traces"]` |
| `relatedProject` | Hayır | Bir projeyle tesadüfen bağı varsa proje bilgisi. **Genel günlük hayat soruları için `null` bırakılır!** | `{ title: "STRAY", url: "./projects/stray/" }` veya `null` |

---

## 4. proje bağlama
`relatedProject: null`


```javascript
relatedProject: { title: "STRAY", url: "./projects/stray/" }
```


---


```bash
git add archive-data.js
git commit -m "content: add new question to archive"
git push
```

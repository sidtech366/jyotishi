# सिद्धांत (Gemini) — केवल प्रीमियम/सुप्रीम + मॉडल का नाम छिपाना

Code.gs में **3 छोटे बदलाव** (खोजें ➜ बदलें), फिर Deploy ➜ Manage deployments ➜ New version।

## 1) doPost — खुला (बिना लॉगिन) रास्ता बंद
खोजें:
```
if (b.act === 'ask') out = { ok: true, data: aiAsk(b) };
```
बदलें:
```
if (b.act === 'ask') out = { ok: false, error: 'NOLOGIN' };   // सिद्धांत केवल लॉगिन प्रीमियम/सुप्रीम के लिए
```

## 2) ACT.aiAsk — सदस्यता जाँच
खोजें:
```
  aiAsk(p, u) {             // 🙏 सिद्धांत — लॉगिन यूज़र
```
उसके ठीक नीचे वाली लाइन `return aiAsk({ q: p.q, ...` से **पहले** यह लाइन जोड़ें:
```
    if (u.Role !== 'Admin' && subInfo(u).tier === 'free') throw new Error('PLAN');
```
(सीमा वही रहेगी: Settings की AiDaily प्रति दिन; किसी क्लाइंट को असीमित देना हो तो पहले वाला ♾️ बटन।)

## 3) aiAsk() — Gemini/मॉडल का नाम यूज़र को न दिखे
खोजें:
```
throw new Error('AI से उत्तर नहीं मिला (' + model + ', ' + code + (gm ? ': ' + gm : '') + ')');
```
बदलें:
```
throw new Error('सिद्धांत अभी उत्तर नहीं दे पा रहा — थोड़ी देर बाद पूछें 🙏' + (opt && opt.dbg ? ' (' + model + ', ' + code + (gm ? ': ' + gm : '') + ')' : ''));
```

## पहले जैसा करना हो
तीनों बदलाव उलट दें (या Apps Script का पुराना version चुनें) — पेज (tools/puchhe.html) पहले जैसा ही चलेगा।

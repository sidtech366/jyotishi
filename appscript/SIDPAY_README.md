# ⚡ SidPay — ऑटो UPI भुगतान (ऐप में जोड़ने की विधि)

ग्राहक UPI से पे करे ➜ आपका SidPay सर्वर (Render + SidPay Verifier ऐप) भुगतान पहचानता है ➜ ऐप में प्लान अपने-आप चालू।
शुल्क 0%। पुराना "UPI + UTR + एडमिन अप्रूवल" तरीका सहारे (fallback) के रूप में बना रहता है।

## एक बार की तैयारी (फ़ोन से)
1. **Apps Script** खोलें ➜ **＋ ➜ Script** ➜ नाम `SidPay` ➜ `appscript/SidPay.gs.txt` का पूरा कोड पेस्ट करें।
2. `Code.gs` में सिर्फ़ **2 छोटे बदलाव**:
   - `apiRaw` में यह लाइन खोजें
     `const fn = Object.prototype.hasOwnProperty.call(ACT, action) ? ACT[action] : null;`
     और इससे बदलें
     `const fn = (typeof spFn_ === 'function' && spFn_(action)) || (Object.prototype.hasOwnProperty.call(ACT, action) ? ACT[action] : null);`
   - `const READONLY = { quote: 1,` को बदलें
     `const READONLY = { spState: 1, spCreate: 1, spCheck: 1, quote: 1,`
3. `appscript/Index.html.txt` पूरा पेस्ट करें (Index.html) ➜ **Deploy ➜ Manage deployments ➜ Edit ➜ New version ➜ Deploy**।
4. ऐप में एडमिन ➜ ⚙️ सेटिंग ➜ **⚡ SidPay** कार्ड:
   - **सर्वर का पता**: आपके SidPay का Render पता (https://… से शुरू)
   - **API Key**: Render ➜ Environment ➜ `DEFAULT_API_KEY` (या SidPay डैशबोर्ड ➜ Regenerate API key)। key सिर्फ़ Script Properties (`SIDPAY_KEY`) में रखी जाती है।
   - स्विच चालू ➜ **💾 सेव** ➜ **🧪 टेस्ट** (₹1 का टेस्ट ऑर्डर बनता है — इसे पे न करें) ➜ **⏱ ऑटो-जाँच चालू करें**।
5. SidPay Verifier ऐप चालू रहे (PhonePe Business की नोटिफ़िकेशन/SMS पढ़ने के लिए) — वही Render सर्वर को जगाए भी रखता है।

## यह कैसे चलता है
- ग्राहक प्लान ➜ भुगतान ➜ ऐप में **ठीक-ठीक रकम (पैसों सहित, जैसे ₹99.03)** और QR/Pay Now। यही अलग रकम हर ग्राहक की पहचान है।
- ऐप हर ~3.5 सेकंड जाँचता है; भुगतान मिलते ही प्लान चालू। ऐप बंद कर दे तो हर 10 मिनट वाला ट्रिगर (`spSweep`) चालू कर देता है।
- ऑर्डर 30 मिनट मान्य; उसके बाद भी 6 घंटे तक देर से आया भुगतान ट्रिगर पहचान लेता है।
- Payments शीट में Method = `SidPay`; Status = `SPPending` ➜ `Paid` (या `SPExpired` / `SPCancel`)। रकम कम हो तो प्लान नहीं खुलता (अंतिम त्रुटि एडमिन कार्ड में दिखती है)।
- सर्वर बंद/सोया हो तो ग्राहक को सिर्फ़ "ऑटो-भुगतान अभी उपलब्ध नहीं" दिखता है और (UPI चालू हो तो) पुराना तरीका खुलता है — सर्वर का पता कभी नहीं दिखता।

## ध्यान
- Render का free सर्वर सो जाता है — पहली कॉल 30–60 सेकंड ले सकती है (टेस्ट में भी)।
- ट्रिगर एडमिन कार्ड के बटन से या Apps Script एडिटर में `spInstallTrigger` को एक बार Run करके लगता है।
- बंद करने के लिए एडमिन कार्ड का स्विच बंद करें।

# Quick Start - PackageScanner

## ⚡ Get Started in 30 Seconds

### 1. Install & Run
```bash
cd /home/skies/Coding/PaperRex/rider-app
npm install                    # Already done ✓
npm start                      # Start Expo server
```

### 2. Open in Expo Go
- Scan QR code with Expo Go app
- Or press `s` for web preview

### 3. Test Immediately
1. **Tap pink "Scan Package" button** at bottom
2. **Tap "📋 Test Scan" button**
3. **See new package appear in queue** ✓

Done! 🎉

---

## 📋 Test Data (Copy-Paste)

Paste these in "Manual Entry" to test:

```
ORD-2025-0999|Test Customer|999 Test St, Manila|450
```

```
ORD-2025-0888|Maria Garcia|888 Rizal Ave, QC|650
```

```
ORD-2025-0777|Juan Santos|777 EDSA, Makati|0
```

---

## 🎯 Features Included

✅ **Scan real QR codes** with device camera  
✅ **Manual entry** for testing (no camera needed)  
✅ **Test button** adds mock data instantly  
✅ **Real-time queue** updates automatically  
✅ **Keeps existing packages** for reference  
✅ **One-hand UI** - large buttons, readable text  
✅ **Success alerts** - confirms each scan  
✅ **Dark theme** scanner modal  

---

## 🔍 Where Things Are

| File | Purpose |
|------|---------|
| `App.js` | Main component (Dashboard + PackageScanner) |
| `QR_CODES_EXAMPLES.md` | QR format & test examples |
| `PACKAGE_SCANNER_GUIDE.md` | Complete documentation |
| `package.json` | Dependencies (expo-barcode-scanner added) |

---

## 📱 User Flow

```
Dashboard Screen
      ↓
[Scan Package] Button (pink, bottom)
      ↓
Scanner Modal Opens
      ↓
Choose One:
├─ Tap Camera → Scan real QR
├─ Tap "Manual Entry" → Paste data
└─ Tap "📋 Test Scan" → Add mock
      ↓
Package Added to Queue
      ↓
Success Alert + New Card Appears
```

---

## 🧪 Test Scenarios

### Scenario 1: Test Without QR (Fastest)
1. Tap "Scan Package"
2. Tap "Test Scan"
3. ✓ Package added

### Scenario 2: Manual Entry
1. Tap "Scan Package"
2. Tap "Manual Entry"
3. Paste: `ORD-2025-0999|Test Customer|999 Test St, Manila|450`
4. Tap "Submit"
5. ✓ Package added

### Scenario 3: Real QR (If you have one)
1. Generate QR with: `ORD-XXXX|Name|Address|Amount`
2. Tap "Scan Package"
3. Point at QR
4. ✓ Auto-scanned

---

## 🛠️ Customization

### Change Test Data
Edit in `App.js`, function `handleTestScan()`:
```javascript
const mockQRData = "ORD-2025-0999|Test Customer|999 Test St, Manila|450";
// ↑ Change this string
```

### Change Button Color
Edit styles at bottom of `App.js`:
```javascript
scanButton: {
  backgroundColor: "#EC4899",  // ← Change this color
  // ...
},
```

### Change QR Format
Edit `parseQRData()` function in `App.js` to accept different formats.

---

## ❓ FAQ

**Q: Do I need a real QR code to test?**  
A: No! Use the Test Scan button or Manual Entry.

**Q: Will my original packages disappear?**  
A: No! The 6 hardcoded packages stay, new scans are appended.

**Q: How many packages can I scan?**  
A: Unlimited! Queue is scrollable.

**Q: Does it need internet?**  
A: No! Everything is local. (Ready for backend integration later.)

**Q: Can I scan multiple packages at once?**  
A: Yes! Scan, close, scan again. Each adds to queue.

**Q: What if I deny camera permission?**  
A: No problem - use Test Scan or Manual Entry buttons.

---

## 🚀 Next Steps

1. **Test the app** - follow Quick Start above
2. **Try all three input methods** - camera, manual, test button
3. **Experiment with test data** - modify formats
4. **Read PACKAGE_SCANNER_GUIDE.md** - full documentation
5. **Generate real QR codes** - use online tools
6. **Customize for production** - change colors, test data, etc.

---

## 📞 Support

All features work in Expo Go. No native build needed.

If you encounter issues:
1. Check `App.js` has no syntax errors: `npm start` shows errors
2. Ensure packages installed: `npm install expo-barcode-scanner expo-permissions` ✓
3. Reload Expo: `npm start` then press `r` in terminal
4. Clear cache: `npm start --clear`


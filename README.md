<p align="center">
  <img src="assets/logo.svg" width="110" alt="MathVerse logo" />
</p>

<h1 align="center">MathVerse · গণিতবিশ্ব</h1>
<p align="center"><b>গণিত শুধু অঙ্ক নয় — এটা পৃথিবী চালানোর ভাষা।</b><br/>
ইন্টারঅ্যাক্টিভ, রঙিন, ধাপে ধাপে — দেখুন গণিত কোথায়, কীভাবে কাজ করে।</p>

<p align="center">
  <a href="https://tariqulislam4015.github.io/mathverse/" target="_blank">
    <img src="https://img.shields.io/badge/%F0%9F%9F%A2%20LIVE%20DEMO-%E0%A6%8F%E0%A6%96%E0%A6%A8%E0%A6%87%20%E0%A6%A6%E0%A7%87%E0%A6%96%E0%A7%81%E0%A6%A8-ec4899?style=for-the-badge&labelColor=8b5cf6" alt="LIVE DEMO" height="42" />
  </a>
</p>
<p align="center">👉 <a href="https://tariqulislam4015.github.io/mathverse/"><b>tariqulislam4015.github.io/mathverse</b></a></p>

---

## ✨ এতে যা আছে

১৫টি জীবন্ত ল্যাব, প্রতিটিতে আছে অ্যানিমেশন, স্লাইডার, ধাপে ধাপে ব্যাখ্যা, মূল সূত্র, বাস্তব ব্যবহার আর একটি মজার তথ্য।

| ক্ষেত্র | ল্যাব |
|---|---|
| 🌊 তরঙ্গ ও সংকেত | ফুরিয়ার সিরিজ (বৃত্ত দিয়ে তরঙ্গ) · ফুরিয়ার দিয়ে ছবি আঁকা (নিজে আঁকুন!) · শব্দ ও সংগীতের গণিত (বাজানো যায়) |
| ⚛️ পদার্থবিজ্ঞান | প্রক্ষেপক গতি · দোলক ও ঘড়ি |
| ⚙️ যন্ত্র ও প্রকৌশল | ইঞ্জিনের ক্র্যাঙ্ক-পিস্টন · GPS ত্রিপার্শ্বিকতা |
| 🏦 ব্যাংকিং ও নিরাপত্তা | সরল বনাম চক্রবৃদ্ধি সুদ + EMI · RSA এনক্রিপশন |
| 💻 কম্পিউটার ও AI | অপারেটিং সিস্টেম CPU শিডিউলিং · মেশিন লার্নিং (গ্রেডিয়েন্ট ডিসেন্ট) · ম্যাট্রিক্স ও গেম গ্রাফিক্স · সবচেয়ে ছোট পথ (Dijkstra) |
| 🌻 প্রকৃতি ও সম্ভাবনা | সূর্যমুখীর সোনালি কোণ · মন্টে কার্লো দিয়ে π |

- 📱 মোবাইল, ট্যাবলেট ও কম্পিউটারে চলে
- 🔗 প্রতিটি ল্যাবের নিজস্ব লিংক আছে, যেমন `.../#/fourier`, তাই সরাসরি শেয়ার করা যায়
- ⌨️ কীবোর্ড: `→` পরের ধাপ, `←` আগের ধাপ, `Esc` বন্ধ
- 💸 সম্পূর্ণ ফ্রি: কোনো সার্ভার, ডাটাবেস বা বিল্ড টুল লাগে না, শুধু HTML + CSS + JavaScript

## 🚀 GitHub Pages-এ ফ্রি প্রকাশ করবেন যেভাবে

1. GitHub-এ একটি নতুন রিপোজিটরি খুলুন (যেমন `mathverse`)।
2. এই ফোল্ডারের **সব ফাইল** (`index.html`, `css/`, `js/`, `assets/`, `README.md`, `.nojekyll`) আপলোড করুন।
   *Add file → Upload files → ফাইলগুলো টেনে এনে ছাড়ুন → Commit changes*
3. রিপোজিটরির **Settings → Pages**-এ যান।
4. **Source**: `Deploy from a branch`, **Branch**: `main` / `(root)` বেছে নিয়ে **Save** চাপুন।
5. ১-২ মিনিট পর আপনার সাইট চালু হবে এই ঠিকানায়:
   `https://tariqulislam4015.github.io/mathverse/`

> কম্পিউটারে দেখতে চাইলে শুধু `index.html` ফাইলে ডাবল-ক্লিক করলেই হবে।

## 🧩 নতুন ল্যাব যোগ করবেন যেভাবে

`js/modules.js` ফাইলে `MODULES.push({...})` দিয়ে একটি অবজেক্ট যোগ করুন:

```js
MODULES.push({
  id: 'myLab', cat: 'physics', icon: '🔭',
  title: 'শিরোনাম', tagline: 'এক লাইনের বর্ণনা',
  uses: [['🚀', 'ব্যবহার ১'], ['📱', 'ব্যবহার ২']],
  formula: 'y = mx + c', fact: 'মজার তথ্য',
  steps: [{ title: 'ধাপ', text: 'ব্যাখ্যা', apply: (S) => { S.k = 1; } }],
  controls: [{ type: 'range', key: 'k', label: 'মান', min: 0, max: 10, step: 1 }],
  init: () => ({ k: 5 }),
  draw(ctx, W, H, S, dt) { /* canvas-এ আঁকুন */ },
  info: (S) => `মান: <b>${S.k}</b>`
});
```

কার্ড, ফিল্টার, ধাপ আর কন্ট্রোল স্বয়ংক্রিয়ভাবে তৈরি হয়ে যাবে।

## 📁 ফোল্ডার কাঠামো

```
mathverse/
├── index.html        ← মূল পেজ
├── css/style.css     ← ডিজাইন ও অ্যানিমেশন
├── js/modules.js     ← ১৫টি গণিত-ল্যাব
├── js/app.js         ← কার্ড, ল্যাব, রাউটিং
└── assets/
    ├── logo.svg      ← MathVerse লোগো
    └── profile.jpg   ← নির্মাতার ছবি
```

## 👨‍🏫 নির্মাতা

**তারিকুল ইসলাম (সুমন)**, MSc Mathematics

- ▶️ YouTube (TIS Academy): https://www.youtube.com/@tis.academy24
- 📘 Facebook: https://www.facebook.com/tariqul.islam.422531/
- 💬 WhatsApp: https://wa.me/8801755489719
- 🐙 GitHub: https://github.com/tariqulislam4015

## 📜 লাইসেন্স

MIT: শিক্ষার কাজে স্বাধীনভাবে ব্যবহার, পরিবর্তন ও শেয়ার করুন।

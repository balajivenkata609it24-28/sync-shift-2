# Fixing Firebase Storage CORS Errors 🛠️

If you see a **"Storage Upload Timeout"** or **"CORS Blocked"** error when publishing a product, it means your Firebase Storage bucket needs permission to accept uploads from your local browser.

### 🚀 Immediate Solution (Automatic)
I have added a **Smart Fallback** to your application. If the image upload takes more than 15 seconds:
1. The app will notify you.
2. It will automatically use a **High-Quality Placeholder Image**.
3. It will still save your product details (Price, Name, Category) to Firestore.
4. **This allows you to see your product in the Dashboard and Gallery immediately!**

---

### 🛠️ Permanent Fix (Configuring Firebase)
To allow real image uploads from your computer, follow these 3 steps:

#### 1. Open the Google Cloud Shell
Go to your [Firebase Storage Console](https://console.firebase.google.com/project/rural-entrepreneur-marke-93f38/storage/buckets) and click the **Google Cloud Console** link (or just go to [console.cloud.google.com](https://console.cloud.google.com)).

In the top right, click the **Activate Cloud Shell** icon (looks like `>_`).

#### 2. Create the CORS File
Copy and paste this command into the Cloud Shell terminal and press Enter:
```bash
echo '[{"origin": ["*"],"method": ["GET", "PUT", "POST", "DELETE", "HEAD"],"responseHeader": ["Content-Type", "x-goog-resumable"],"maxAgeSeconds": 3600}]' > cors.json
```

#### 3. Apply the Settings
Copy and paste this command (replace `YOUR_BUCKET_NAME` with `rural-entrepreneur-marke-93f38.firebasestorage.app`):
```bash
gsutil cors set cors.json gs://rural-entrepreneur-marke-93f38.firebasestorage.app
```

---

### ✅ Once complete:
Refresh your browser! You will now be able to upload real images directly from your computer to your artisan marketplace. 🧺🌾✨
